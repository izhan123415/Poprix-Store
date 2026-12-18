import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import {
  deleteUploadedAssetAsync,
  getStoragePaths,
  hasCloudKvConfigured,
  MAX_UPLOAD_BYTES,
  readStoreDataAsync,
  readUploadedAssetAsync,
  saveUploadedAssetAsync,
  writeStoreDataAsync,
} from './storeData';
import type {
  DropshipperCatalogItem,
  Order,
  Product,
  ProductColor,
  ProductSizeChartRow,
  StoreSettings,
} from '../src/types/store';
import {
  applyMarkupRule,
  calculateCartTotals,
  validateCheckoutForm,
  validateNewsletterEmail,
} from '../src/utils/commerce';
import { buildLlmsTxt, buildRobotsTxt, buildSitemapXml } from '../src/utils/seo';
import {
  buildContactInquiryCustomerEmail,
  buildContactInquiryOwnerEmail,
  buildCustomerOrderEmail,
  buildNewsletterWelcomeEmail,
  buildOwnerOrderEmail,
  buildTestEmail,
  deliverEmail,
  deliverEmailBatch,
  getEmailTransportStatus,
  resolveStoreOwnerEmail,
  resolveStoreSupportEmail,
  sendOrderEmails,
  STORE_DEFAULT_EMAIL,
} from './mailer';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = (process.env.OWNER_SESSION_SECRET || '').trim();
  if (configured) return configured;
  const envPass = (process.env.OWNER_PASSCODE || '').trim();
  if (envPass) {
    return crypto
      .createHmac('sha256', 'avor-session-key-derivation-v1')
      .update(envPass)
      .digest('hex');
  }
  return FALLBACK_SESSION_SECRET;
}

export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const WEAK_PASSCODES = new Set([
  '123456',
  '12345678',
  '1234567890',
  'password',
  'password123',
  'admin123',
  'qwerty123',
  'poprix123',
  'avor123456',
]);

export function validatePasscodeStrength(passcode: string): string | null {
  if (typeof passcode !== 'string') {
    return 'Passcode must be a valid string.';
  }
  const trimmed = passcode.trim();
  if (trimmed.length < 10) {
    return 'Owner Passcode must be at least 10 characters long.';
  }
  if (trimmed.length > 128) {
    return 'Owner Passcode must be 128 characters or fewer.';
  }
  if (WEAK_PASSCODES.has(trimmed.toLowerCase())) {
    return 'That passcode is too common. Choose a unique passcode.';
  }
  const hasUpper = /[A-Z]/.test(trimmed);
  const hasLower = /[a-z]/.test(trimmed);
  const hasDigit = /\d/.test(trimmed);
  const hasSymbol = /[^A-Za-z0-9]/.test(trimmed);
  const categories = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;
  if (categories < 3) {
    return 'Include at least 3 of: uppercase, lowercase, number, and symbol (e.g. !@#%).';
  }
  return null;
}

export function signOwnerToken(ownerEmail: string, sessionVersion = 1): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'owner',
      email: ownerEmail,
      ver: sessionVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + 1000 * 60 * 60 * 8,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyOwnerToken(token?: string, expectedSessionVersion?: number): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  if (!safeEqualStrings(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
      ver?: number;
    };
    if (parsed.role !== 'owner' || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return false;
    }
    if (expectedSessionVersion !== undefined && (parsed.ver ?? 1) !== expectedSessionVersion) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const IMAGE_EXT_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  pjpeg: 'image/jpeg',
  pjp: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  cur: 'image/x-icon',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  heic: 'image/heic',
  heif: 'image/heif',
  apng: 'image/apng',
};

const MIME_TO_IMAGE_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/x-icon': 'ico',
  'image/vnd.microsoft.icon': 'ico',
  'image/tiff': 'tiff',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/apng': 'apng',
};

const VIDEO_EXT_TO_MIME: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  ogg: 'video/ogg',
  ogv: 'video/ogg',
};

const MIME_TO_VIDEO_EXT: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/ogg': 'ogv',
};

export function resolveVideoMeta(
  filename?: string,
  mimeType?: string
): { ext: string; contentType: string; isVideo: true } | null {
  const cleanMime = String(mimeType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  const extMatch = /\.([a-z0-9]{2,6})$/i.exec(String(filename || '').trim());
  const rawExt = extMatch ? extMatch[1].toLowerCase() : '';

  if (rawExt && VIDEO_EXT_TO_MIME[rawExt]) {
    if (!cleanMime || cleanMime === 'application/octet-stream' || cleanMime.startsWith('video/')) {
      return {
        ext: rawExt,
        contentType: cleanMime.startsWith('video/') ? cleanMime : VIDEO_EXT_TO_MIME[rawExt],
        isVideo: true,
      };
    }
    return null;
  }

  if (cleanMime && MIME_TO_VIDEO_EXT[cleanMime]) {
    return {
      ext: MIME_TO_VIDEO_EXT[cleanMime],
      contentType: cleanMime,
      isVideo: true,
    };
  }

  return null;
}

export function resolveImageMeta(
  filename?: string,
  mimeType?: string
): { ext: string; contentType: string } | null {
  const cleanMime = String(mimeType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  const extMatch = /\.([a-z0-9]{2,6})$/i.exec(String(filename || '').trim());
  const rawExt = extMatch ? extMatch[1].toLowerCase() : '';

  if (rawExt && IMAGE_EXT_TO_MIME[rawExt]) {
    if (!cleanMime || cleanMime === 'application/octet-stream' || cleanMime.startsWith('image/')) {
      const normalizedExt = rawExt === 'jpeg' ? 'jpg' : rawExt;
      return {
        ext: normalizedExt,
        contentType: cleanMime.startsWith('image/') ? cleanMime : IMAGE_EXT_TO_MIME[rawExt],
      };
    }
    return null;
  }

  if (cleanMime && MIME_TO_IMAGE_EXT[cleanMime]) {
    return {
      ext: MIME_TO_IMAGE_EXT[cleanMime],
      contentType: cleanMime,
    };
  }

  if (cleanMime.startsWith('image/')) {
    const sub = cleanMime
      .slice(6)
      .replace(/\+xml$/, '')
      .replace(/[^a-z0-9]/g, '');
    const safeExt = sub && IMAGE_EXT_TO_MIME[sub] ? sub : 'png';
    return { ext: safeExt, contentType: cleanMime };
  }

  return null;
}

export function resolveMediaMeta(
  filename?: string,
  mimeType?: string
): { ext: string; contentType: string; isVideo?: boolean } | null {
  return resolveVideoMeta(filename, mimeType) || resolveImageMeta(filename, mimeType);
}

export function sanitizeVideoUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^uploads\/[a-zA-Z0-9._-]+$/i.test(trimmed)) return `/${trimmed}`;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function sanitizeImageUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^uploads\/[a-zA-Z0-9._-]+$/i.test(trimmed)) return `/${trimmed}`;
  if (/^svg:[a-z0-9-]+$/i.test(trimmed)) return trimmed;
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|x-icon|vnd\.microsoft\.icon|heic|heif|apng|tiff?);base64,[A-Za-z0-9+/=\s]+$/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function extractUploadFilename(url?: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim().split('?')[0];
  const match = trimmed.match(/^(?:\/api)?\/?uploads\/([a-zA-Z0-9._-]+)$/i);
  if (!match) return null;
  const filename = match[1];
  if (!filename || filename.includes('..')) return null;
  return filename;
}

export function collectReferencedUploadFilenames(
  settings: StoreSettings,
  products: Product[]
): Set<string> {
  const used = new Set<string>();
  const add = (url?: string) => {
    const name = extractUploadFilename(url);
    if (name) used.add(name);
  };
  for (const slide of settings.heroSlides || []) {
    add(slide.image);
    add(slide.videoUrl);
  }
  for (const cat of settings.categoryStripItems || []) {
    add(cat.image);
  }
  for (const val of Object.values(settings.sectionImages || {})) {
    add(val);
  }
  for (const prod of products || []) {
    add(prod.image);
    for (const g of prod.galleryImages || []) {
      add(g);
    }
  }
  return used;
}

function sanitizeHttpUrl(url?: string, fallback = 'https://api.supplier-bridge.io/v1/sync'): string {
  if (!url || typeof url !== 'string') return fallback;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function sanitizeSizeChart(raw: unknown): ProductSizeChartRow[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: ProductSizeChartRow[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const size = typeof obj.size === 'string' ? obj.size.trim().slice(0, 24) : '';
    if (!size) continue;
    const cleanField = (val: unknown): string | undefined => {
      if (typeof val !== 'string') return undefined;
      const trimmed = val.trim().slice(0, 32);
      return trimmed ? trimmed : undefined;
    };
    cleaned.push({
      size,
      chest: cleanField(obj.chest),
      length: cleanField(obj.length),
      shoulder: cleanField(obj.shoulder),
      waist: cleanField(obj.waist),
      hip: cleanField(obj.hip),
      sleeve: cleanField(obj.sleeve),
      footLength: cleanField(obj.footLength),
      shirtCut: cleanField(obj.shirtCut),
      trouserCut: cleanField(obj.trouserCut),
      dupattaCut: cleanField(obj.dupattaCut),
    });
  }
  return cleaned;
}

export function sanitizeColors(raw: unknown): ProductColor[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned: ProductColor[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 48) : '';
    const hexRaw = typeof obj.hex === 'string' ? obj.hex.trim() : '#000000';
    const hex = /^#[0-9a-fA-F]{3,8}$/.test(hexRaw) ? hexRaw : '#000000';
    const stock = Math.max(0, Math.floor(Number(obj.stock ?? 0) || 0));
    if (name) {
      cleaned.push({ name, hex, stock });
    }
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

export function sanitizeCareInstructions(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = raw
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 120) : ''))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeSizesAndStock(
  rawSizes: unknown,
  rawStockBySize: unknown,
  fallbackSizes: string[],
  fallbackStock: Record<string, number>
): { sizes: string[]; stockBySize: Record<string, number> } {
  const sizesSource = Array.isArray(rawSizes)
    ? rawSizes
        .map((s) => (typeof s === 'string' ? s.trim().toUpperCase().slice(0, 16) : ''))
        .filter(Boolean)
    : [];
  const uniqueSizes = Array.from(new Set(sizesSource.length > 0 ? sizesSource : fallbackSizes));
  const incomingStock =
    rawStockBySize && typeof rawStockBySize === 'object'
      ? (rawStockBySize as Record<string, unknown>)
      : {};
  const stockBySize: Record<string, number> = {};
  for (const size of uniqueSizes) {
    const rawVal = incomingStock[size] ?? fallbackStock[size] ?? 15;
    stockBySize[size] = Math.max(0, Math.floor(Number(rawVal) || 0));
  }
  return { sizes: uniqueSizes, stockBySize };
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction) => {
    void fn(req, res, next).catch(next);
  };
}

function requireOwnerAuth(req: Request, res: Response, next: NextFunction): void {
  void (async () => {
    const token = extractBearer(req);
    const data = await readStoreDataAsync();
    const sessionVer = data.ownerSessionVersion ?? 1;
    if (!verifyOwnerToken(token, sessionVer)) {
      res.status(401).json({ error: 'Owner authentication required.' });
      return;
    }
    next();
  })().catch(next);
}

type RequestWithBody = Request & {
  _body?: boolean;
  __normalizedBody?: unknown;
};

function readBodyObject<T extends object>(req: Request): Partial<T> {
  const withBody = req as RequestWithBody;
  let raw: unknown = withBody.__normalizedBody;
  if (raw === undefined) {
    try {
      raw = req.body;
    } catch {
      return {};
    }
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? (parsed as Partial<T>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(raw)) {
    const trimmed = raw.toString('utf8').trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? (parsed as Partial<T>) : {};
    } catch {
      return {};
    }
  }
  return raw && typeof raw === 'object' ? (raw as Partial<T>) : {};
}

export function createApiApp(): Express {
  const app = express();
  const jsonParser = express.json({ limit: '140mb' });
  const urlencodedParser = express.urlencoded({ extended: true, limit: '140mb' });
  const rawBinaryParser = express.raw({
    type: ['application/octet-stream', 'image/*', 'video/*'],
    limit: '105mb',
  });

  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
  const loginAttempts = new Map<string, { failures: number; lockedUntil: number; lastSeen: number }>();
  const contactAttempts = new Map<string, { count: number; windowStart: number }>();
  const uploadSessions = new Map<
    string,
    {
      stagingPath: string;
      outName: string;
      contentType: string;
      totalSize: number;
      receivedBytes: number;
      createdAt: number;
    }
  >();

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.path.startsWith('/api/') && !req.path.startsWith('/api/uploads/')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  // Safely read pre-parsed Vercel req.body (getter-only on @vercel/node) without mutating req.body directly
  app.use((req: RequestWithBody, res: Response, next: NextFunction) => {
    const descriptor = Object.getOwnPropertyDescriptor(req, 'body');
    const hasReadOnlyBodyGetter = Boolean(descriptor && descriptor.get && !descriptor.set);
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    const isBinaryUpload =
      contentType.startsWith('application/octet-stream') ||
      contentType.startsWith('image/') ||
      contentType.startsWith('video/');

    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      req._body = true;
      next();
      return;
    }

    if (isBinaryUpload) {
      next();
      return;
    }

    let existingBody: unknown;
    let bodyGetterThrew = false;
    try {
      if (descriptor !== undefined || req.body !== undefined) {
        existingBody = req.body;
      }
    } catch {
      bodyGetterThrew = true;
    }

    if (bodyGetterThrew) {
      res.status(400).json({ error: 'Malformed JSON request payload.' });
      return;
    }

    if (hasReadOnlyBodyGetter) {
      req._body = true;
    }

    if (existingBody !== undefined && existingBody !== null) {
      if (Buffer.isBuffer(existingBody)) {
        const raw = existingBody.toString('utf8').trim();
        if (!raw) {
          req.__normalizedBody = {};
        } else {
          try {
            req.__normalizedBody = JSON.parse(raw);
          } catch {
            res.status(400).json({ error: 'Malformed JSON request payload.' });
            return;
          }
        }
      } else if (typeof existingBody === 'string') {
        const raw = existingBody.trim();
        if (!raw) {
          req.__normalizedBody = {};
        } else if (raw.startsWith('{') || raw.startsWith('[')) {
          try {
            req.__normalizedBody = JSON.parse(raw);
          } catch {
            res.status(400).json({ error: 'Malformed JSON request payload.' });
            return;
          }
        } else {
          req.__normalizedBody = existingBody;
        }
      } else {
        req.__normalizedBody = existingBody;
      }
      req._body = true;
    }
    next();
  });

  app.use((req: RequestWithBody, res: Response, next: NextFunction) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (
      req._body ||
      contentType.startsWith('application/octet-stream') ||
      contentType.startsWith('image/') ||
      contentType.startsWith('video/')
    ) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });

  app.use((req: RequestWithBody, res: Response, next: NextFunction) => {
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    if (
      req._body ||
      contentType.startsWith('application/octet-stream') ||
      contentType.startsWith('image/') ||
      contentType.startsWith('video/')
    ) {
      next();
      return;
    }
    urlencodedParser(req, res, next);
  });

  const { uploadDir, isEphemeral } = getStoragePaths();

  const serveUploadedFile = asyncHandler(async (req, res) => {
    const rawName = String(req.params.filename || '').trim();
    if (!rawName || !/^[a-zA-Z0-9._-]+$/.test(rawName) || rawName.includes('..')) {
      res.status(400).json({ error: 'Invalid image filename.' });
      return;
    }
    const activeUploadDir = getStoragePaths().uploadDir;
    const resolved = path.resolve(activeUploadDir, rawName);
    if (!resolved.startsWith(activeUploadDir + path.sep)) {
      res.status(400).json({ error: 'Invalid image path.' });
      return;
    }

    const meta = resolveMediaMeta(rawName);
    const contentType = meta?.contentType || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    if (meta?.ext === 'svg') {
      res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
    }

    if (fs.existsSync(resolved)) {
      res.sendFile(resolved, async (err) => {
        if (!err || res.headersSent) return;
        const kvAsset = await readUploadedAssetAsync(rawName);
        if (kvAsset) {
          res.setHeader('Content-Type', kvAsset.contentType || contentType);
          res.send(kvAsset.data);
          return;
        }
        res.status(404).json({ error: 'Image not found.' });
      });
      return;
    }

    const kvAsset = await readUploadedAssetAsync(rawName);
    if (kvAsset) {
      res.setHeader('Content-Type', kvAsset.contentType || contentType);
      res.send(kvAsset.data);
      return;
    }

    res.status(404).json({ error: 'Image not found.' });
  });

  app.get('/uploads/:filename', serveUploadedFile);
  app.get('/api/uploads/:filename', serveUploadedFile);
  app.use('/uploads', express.static(uploadDir));

  const resolveStorageMode = (): 'cloud_kv' | 'persistent' | 'ephemeral' =>
    hasCloudKvConfigured() ? 'cloud_kv' : isEphemeral ? 'ephemeral' : 'persistent';

  const resolveUploadedAssetUrl = (
    outName: string,
    contentType: string,
    buf: Buffer,
    ext: string
  ): string => {
    // Embed compact raster uploads (<= 520 KB) directly as durable base64 data URIs so banners
    // and product photos survive container restarts or ephemeral filesystems without 404 reverts.
    // Videos always stream from /uploads/:filename so browsers can buffer and seek properly.
    if (!contentType.startsWith('video/') && buf.byteLength <= 520 * 1024 && ext !== 'svg') {
      return `data:${contentType};base64,${buf.toString('base64')}`;
    }
    return `/uploads/${outName}`;
  };

  const cleanupReplacedUploadsAsync = async (
    previousUrls: Array<string | undefined>,
    settings: StoreSettings,
    products: Product[]
  ): Promise<void> => {
    const stillUsed = collectReferencedUploadFilenames(settings, products);
    const candidates = new Set<string>();
    for (const url of previousUrls) {
      const name = extractUploadFilename(url);
      if (name && !stillUsed.has(name)) {
        candidates.add(name);
      }
    }
    if (candidates.size === 0) return;
    await Promise.all(Array.from(candidates).map((name) => deleteUploadedAssetAsync(name)));
  };

  const resolveRequestOrigin = (req: Request): string => {
    const envOrigin = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (envOrigin) return envOrigin;
    const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
      .split(',')[0]
      .trim();
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || 'avor.pk')
      .split(',')[0]
      .trim();
    const safeProto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
    const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : 'avor.pk';
    return `${safeProto}://${safeHost}`;
  };

  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buildRobotsTxt(origin));
  });

  app.get(
    '/sitemap.xml',
    asyncHandler(async (req, res) => {
      const origin = resolveRequestOrigin(req);
      const data = await readStoreDataAsync();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.send(buildSitemapXml(origin, data.products));
    })
  );

  app.get(
    '/llms.txt',
    asyncHandler(async (req, res) => {
      const origin = resolveRequestOrigin(req);
      const data = await readStoreDataAsync();
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.send(buildLlmsTxt(origin, data.settings, data.products));
    })
  );

  // Public Storefront payload (strips sensitive owner data, ownerEmail & supplier costs)
  app.get(
    '/api/store',
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      res.json({
        products: data.products.map((p) => ({
          ...p,
          costPrice: 0,
        })),
        dropshippers: [],
        orders: [],
        settings: {
          ...data.settings,
          ownerEmail: '',
        },
        storageMode: resolveStorageMode(),
      });
    })
  );

  const isHostedProduction = (): boolean =>
    isEphemeral ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV !== undefined ||
    process.env.NODE_ENV === 'production';

  const getExpectedOwnerEmail = (settingsOwnerEmail: string): string => {
    const envEmail = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
    if (envEmail && validateNewsletterEmail(envEmail)) {
      return envEmail;
    }
    return (settingsOwnerEmail || STORE_DEFAULT_EMAIL).trim().toLowerCase();
  };

  // Owner Auth Status (never exposes ownerEmail unauthenticated)
  app.get(
    '/api/owner/status',
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || '').trim();
      const hostedProd = isHostedProduction();
      const setupAllowed = !hostedProd && !envPasscode && !data.ownerAuthHash;
      const source = envPasscode
        ? 'env'
        : data.ownerAuthHash
        ? 'claimed'
        : setupAllowed
        ? 'unclaimed'
        : 'locked';
      const authenticated = verifyOwnerToken(extractBearer(req), data.ownerSessionVersion ?? 1);
      res.json({
        source,
        authenticated,
        setupAllowed,
        storageMode: resolveStorageMode(),
      });
    })
  );

  // Local-Only First-Run Passcode Setup (blocked in production/ephemeral deployments; requires verified Owner Email)
  app.post(
    '/api/owner/setup',
    asyncHandler(async (req, res) => {
      if (isHostedProduction()) {
        res.status(403).json({
          error:
            'Public owner setup is disabled in production. Configure OWNER_PASSCODE and OWNER_SESSION_SECRET in your server environment variables.',
        });
        return;
      }

      const now = Date.now();
      const clientKey = getClientKey(req);
      const attemptState = loginAttempts.get(clientKey);
      if (attemptState && attemptState.lockedUntil > now) {
        const waitSeconds = Math.max(1, Math.ceil((attemptState.lockedUntil - now) / 1000));
        res.setHeader('Retry-After', String(waitSeconds));
        res.status(429).json({
          error: `Too many failed verification attempts. Locked for ${waitSeconds}s.`,
          retryAfterSeconds: waitSeconds,
        });
        return;
      }

      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || '').trim();
      if (envPasscode || data.ownerAuthHash) {
        res.status(409).json({ error: 'Owner passcode is already configured. Please sign in.' });
        return;
      }

      const rawBody = readBodyObject<{ email?: unknown; passcode?: unknown }>(req);
      const candidateEmail = typeof rawBody.email === 'string' ? rawBody.email.trim().toLowerCase() : '';
      const expectedEmail = getExpectedOwnerEmail(data.settings.ownerEmail);
      if (!candidateEmail || !expectedEmail || !safeEqualStrings(candidateEmail, expectedEmail)) {
        const nextFailures =
          attemptState && now - attemptState.lastSeen <= LOCKOUT_WINDOW_MS
            ? attemptState.failures + 1
            : 1;
        const lockedUntil = nextFailures >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
        loginAttempts.set(clientKey, { failures: nextFailures, lockedUntil, lastSeen: now });
        res.status(401).json({ error: 'Invalid registered owner email.' });
        return;
      }

      const passcode = typeof rawBody.passcode === 'string' ? rawBody.passcode.trim() : '';
      const strengthError = validatePasscodeStrength(passcode);
      if (strengthError) {
        res.status(400).json({ error: strengthError });
        return;
      }

      loginAttempts.delete(clientKey);
      data.ownerAuthHash = hashPasscode(passcode);
      data.ownerSessionVersion = (data.ownerSessionVersion ?? 1) + 1;
      await writeStoreDataAsync(data);
      const token = signOwnerToken(expectedEmail, data.ownerSessionVersion);
      res.status(201).json({ token });
    })
  );

  // Owner Sign-In with Dual Email + Passcode Verification & Brute-Force Lockout
  app.post(
    '/api/owner/login',
    asyncHandler(async (req, res) => {
      const now = Date.now();
      const clientKey = getClientKey(req);
      if (loginAttempts.size > 500) {
        for (const [key, entry] of loginAttempts.entries()) {
          if (now - entry.lastSeen > LOCKOUT_WINDOW_MS) {
            loginAttempts.delete(key);
          }
        }
      }
      const attemptState = loginAttempts.get(clientKey);
      if (attemptState && attemptState.lockedUntil > now) {
        const waitSeconds = Math.max(1, Math.ceil((attemptState.lockedUntil - now) / 1000));
        const waitMinutes = Math.ceil(waitSeconds / 60);
        res.setHeader('Retry-After', String(waitSeconds));
        res.status(429).json({
          error: `Too many failed sign-in attempts. Locked for ${waitMinutes} min (${waitSeconds}s) for security.`,
          retryAfterSeconds: waitSeconds,
        });
        return;
      }

      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || '').trim();
      if (!envPasscode && !data.ownerAuthHash) {
        res.status(503).json({
          error:
            'Owner Studio is locked until OWNER_PASSCODE is configured in server environment variables.',
        });
        return;
      }

      const rawBody = readBodyObject<{ email?: unknown; passcode?: unknown }>(req);
      const candidateEmail = typeof rawBody.email === 'string' ? rawBody.email.trim().toLowerCase() : '';
      const candidate = typeof rawBody.passcode === 'string' ? rawBody.passcode.trim() : '';
      if (!candidateEmail || !candidate) {
        res.status(400).json({ error: 'Registered owner email and passcode are required.' });
        return;
      }

      const expectedEmail = getExpectedOwnerEmail(data.settings.ownerEmail);
      const emailValid = Boolean(expectedEmail) && safeEqualStrings(candidateEmail, expectedEmail);
      const passValid = envPasscode
        ? safeEqualStrings(candidate, envPasscode)
        : data.ownerAuthHash
        ? verifyPasscodeHash(candidate, data.ownerAuthHash)
        : false;

      if (!emailValid || !passValid) {
        const nextFailures =
          attemptState && now - attemptState.lastSeen <= LOCKOUT_WINDOW_MS
            ? attemptState.failures + 1
            : 1;
        const lockedUntil = nextFailures >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
        loginAttempts.set(clientKey, {
          failures: nextFailures,
          lockedUntil,
          lastSeen: now,
        });
        if (lockedUntil > now) {
          const waitSeconds = Math.ceil(LOCKOUT_WINDOW_MS / 1000);
          res.setHeader('Retry-After', String(waitSeconds));
          res.status(429).json({
            error: 'Maximum failed attempts reached. Owner Gate temporarily locked for 15 minutes.',
            retryAfterSeconds: waitSeconds,
          });
          return;
        }
        const remaining = MAX_LOGIN_ATTEMPTS - nextFailures;
        res.status(401).json({
          error: `Invalid owner credentials. ${remaining} ${remaining === 1 ? 'attempt' : 'attempts'} remaining before temporary lockout.`,
        });
        return;
      }

      loginAttempts.delete(clientKey);
      const token = signOwnerToken(expectedEmail, data.ownerSessionVersion ?? 1);
      res.json({ token });
    })
  );

  // Owner Sign-Out (server-side token revocation across all open sessions)
  app.post(
    '/api/owner/logout',
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      data.ownerSessionVersion = (data.ownerSessionVersion ?? 1) + 1;
      await writeStoreDataAsync(data);
      res.json({ loggedOut: true });
    })
  );

  // Full Owner Studio Payload (requires valid Bearer token)
  app.get(
    '/api/owner/store',
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      const sortedOrders = [...data.orders].sort(
        (a, b) => (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0)
      );
      res.json({
        products: data.products,
        dropshippers: data.dropshippers,
        orders: sortedOrders,
        settings: data.settings,
        newsletterSubscribers: data.newsletterSubscribers || [],
        storageMode: resolveStorageMode(),
      });
    })
  );

  const buildSafeUploadName = (filename: string | undefined, ext: string): string => {
    const safeStem = (filename || 'avor-asset')
      .toLowerCase()
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    return `${safeStem || 'asset'}-${Date.now()}-${crypto.randomInt(100, 999)}.${ext}`;
  };

  // Chunked upload initialization (supports up to 100 MB across any proxy/serverless body cap)
  app.post(
    '/api/owner/upload/init',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const { filename, mimeType, totalSize } = readBodyObject<{
        filename?: string;
        mimeType?: string;
        totalSize?: number;
      }>(req);

      const sizeNum = Number(totalSize ?? 0);
      if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
        res.status(400).json({ error: 'Image file appears empty.' });
        return;
      }
      if (sizeNum > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: 'Image must be 100 MB or smaller.' });
        return;
      }

      const meta = resolveMediaMeta(filename, mimeType);
      if (!meta) {
        res.status(400).json({
          error:
            'Unsupported file type. Please choose an image (PNG, JPG, WEBP, AVIF, GIF, SVG) or video (MP4, WEBM, MOV, M4V, OGG).',
        });
        return;
      }

      const activeUploadDir = getStoragePaths().uploadDir;
      const stagingDir = path.join(activeUploadDir, '.staging');
      if (!fs.existsSync(stagingDir)) {
        fs.mkdirSync(stagingDir, { recursive: true });
      }

      // Prune stale upload sessions older than 30 minutes
      const cutoff = Date.now() - 30 * 60 * 1000;
      for (const [sid, session] of uploadSessions.entries()) {
        if (session.createdAt < cutoff) {
          try {
            if (fs.existsSync(session.stagingPath)) fs.unlinkSync(session.stagingPath);
          } catch {
            // Ignore cleanup failure
          }
          uploadSessions.delete(sid);
        }
      }

      const uploadId = crypto.randomUUID();
      const outName = buildSafeUploadName(filename, meta.ext);
      const stagingPath = path.resolve(stagingDir, `${uploadId}.part`);
      fs.writeFileSync(stagingPath, Buffer.alloc(0));

      uploadSessions.set(uploadId, {
        stagingPath,
        outName,
        contentType: meta.contentType,
        totalSize: sizeNum,
        receivedBytes: 0,
        createdAt: Date.now(),
      });

      res.status(201).json({
        uploadId,
        outName,
        chunkSize: 2 * 1024 * 1024,
      });
    })
  );

  // Chunked binary upload receiver (2 MB binary chunks)
  app.post(
    '/api/owner/upload/chunk',
    requireOwnerAuth,
    rawBinaryParser,
    asyncHandler(async (req, res) => {
      const uploadId = String(req.headers['x-upload-id'] || req.query.uploadId || '').trim();
      const session = uploadSessions.get(uploadId);
      if (!session) {
        res.status(404).json({ error: 'Upload session expired or not found.' });
        return;
      }

      const chunk = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (chunk.byteLength === 0) {
        res.status(400).json({ error: 'Empty upload chunk.' });
        return;
      }
      if (session.receivedBytes + chunk.byteLength > MAX_UPLOAD_BYTES) {
        uploadSessions.delete(uploadId);
        try {
          if (fs.existsSync(session.stagingPath)) fs.unlinkSync(session.stagingPath);
        } catch {
          // Ignore cleanup failure
        }
        res.status(413).json({ error: 'Image must be 100 MB or smaller.' });
        return;
      }

      fs.appendFileSync(session.stagingPath, chunk);
      session.receivedBytes += chunk.byteLength;
      res.json({ uploadId, receivedBytes: session.receivedBytes });
    })
  );

  // Finalize chunked upload into /uploads/:filename (+ Cloud KV mirror when configured)
  app.post(
    '/api/owner/upload/complete',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const { uploadId } = readBodyObject<{ uploadId?: string }>(req);
      const cleanId = String(uploadId || req.query.uploadId || '').trim();
      const session = uploadSessions.get(cleanId);
      if (!session) {
        res.status(404).json({ error: 'Upload session expired or not found.' });
        return;
      }

      uploadSessions.delete(cleanId);
      const activeUploadDir = getStoragePaths().uploadDir;
      if (!fs.existsSync(activeUploadDir)) {
        fs.mkdirSync(activeUploadDir, { recursive: true });
      }
      const resolved = path.resolve(activeUploadDir, session.outName);
      if (!resolved.startsWith(activeUploadDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }

      fs.renameSync(session.stagingPath, resolved);
      const completedBuf = fs.readFileSync(resolved);
      const completedMeta = resolveMediaMeta(session.outName, session.contentType);
      await saveUploadedAssetAsync(
        session.outName,
        resolved,
        session.contentType,
        session.receivedBytes
      );

      res.status(201).json({
        url: resolveUploadedAssetUrl(
          session.outName,
          session.contentType,
          completedBuf,
          completedMeta?.ext || 'png'
        ),
        size: session.receivedBytes,
        mimeType: session.contentType,
      });
    })
  );

  // Direct single-request Owner Image Upload (supports BOTH raw binary stream & base64 JSON, up to 100 MB, all image formats)
  app.post(
    '/api/owner/upload',
    requireOwnerAuth,
    rawBinaryParser,
    asyncHandler(async (req, res) => {
      const activeUploadDir = getStoragePaths().uploadDir;
      if (!fs.existsSync(activeUploadDir)) {
        fs.mkdirSync(activeUploadDir, { recursive: true });
      }

      // Path A: Raw binary upload (zero base64 overhead)
      if (Buffer.isBuffer(req.body)) {
        const buf = req.body;
        if (buf.byteLength === 0) {
          res.status(400).json({ error: 'Image file data is required.' });
          return;
        }
        if (buf.byteLength > MAX_UPLOAD_BYTES) {
          res.status(413).json({ error: 'Image must be 100 MB or smaller.' });
          return;
        }
        const rawHeaderName = String(req.headers['x-file-name'] || 'avor-asset');
        let headerFilename = rawHeaderName;
        try {
          headerFilename = decodeURIComponent(rawHeaderName);
        } catch {
          headerFilename = rawHeaderName;
        }
        const headerMime = String(req.headers['x-mime-type'] || req.headers['content-type'] || '');
        const meta = resolveMediaMeta(headerFilename, headerMime);
        if (!meta) {
          res.status(400).json({
            error:
              'Unsupported file type. Please choose an image (PNG, JPG, WEBP, AVIF, GIF, SVG) or video (MP4, WEBM, MOV, M4V, OGG).',
          });
          return;
        }
        const outName = buildSafeUploadName(headerFilename, meta.ext);
        const resolved = path.resolve(activeUploadDir, outName);
        if (!resolved.startsWith(activeUploadDir + path.sep)) {
          res.status(400).json({ error: 'Invalid upload path.' });
          return;
        }
        fs.writeFileSync(resolved, buf);
        await saveUploadedAssetAsync(outName, resolved, meta.contentType, buf.byteLength);
        res.status(201).json({
          url: resolveUploadedAssetUrl(outName, meta.contentType, buf, meta.ext),
          size: buf.byteLength,
          mimeType: meta.contentType,
        });
        return;
      }

      // Path B: Base64 dataUrl JSON upload (supports any image/* subtype up to 100 MB decoded)
      const { filename, dataUrl } = readBodyObject<{ filename?: string; dataUrl?: string }>(req);
      if (!dataUrl || typeof dataUrl !== 'string') {
        res.status(400).json({ error: 'Image file data is required.' });
        return;
      }
      const match = /^data:(image\/[a-zA-Z0-9.+_-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({
          error:
            'Unsupported file type. Please choose an image file (PNG, JPG, WEBP, AVIF, GIF, SVG, BMP, ICO, TIFF, or HEIC).',
        });
        return;
      }
      const meta = resolveImageMeta(filename, match[1]);
      if (!meta) {
        res.status(400).json({ error: 'Unsupported image format.' });
        return;
      }
      const buf = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
      if (buf.byteLength === 0) {
        res.status(400).json({ error: 'Image file appears empty.' });
        return;
      }
      if (buf.byteLength > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: 'Image must be 100 MB or smaller.' });
        return;
      }
      const outName = buildSafeUploadName(filename, meta.ext);
      const resolved = path.resolve(activeUploadDir, outName);
      if (!resolved.startsWith(activeUploadDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      fs.writeFileSync(resolved, buf);
      await saveUploadedAssetAsync(outName, resolved, meta.contentType, buf.byteLength);
      res.status(201).json({
        url: resolveUploadedAssetUrl(outName, meta.contentType, buf, meta.ext),
        size: buf.byteLength,
        mimeType: meta.contentType,
      });
    })
  );

  // Update Store Settings & Website Customizer (owner only)
  app.patch(
    '/api/settings',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const incoming = readBodyObject<StoreSettings>(req);
      const previousSettingsMediaUrls: Array<string | undefined> = [
        ...data.settings.heroSlides.flatMap((s) => [s.image, s.videoUrl]),
        ...data.settings.categoryStripItems.map((c) => c.image),
        ...Object.values(data.settings.sectionImages || {}),
      ];

      let sanitizedSlides = data.settings.heroSlides;
      if (Array.isArray(incoming.heroSlides) && incoming.heroSlides.length > 0) {
        const nextSlides = [];
        for (let i = 0; i < incoming.heroSlides.length; i++) {
          const slide = incoming.heroSlides[i];
          const rawImg = typeof slide.image === 'string' ? slide.image.trim() : '';
          const cleanImg = rawImg ? sanitizeImageUrl(rawImg) : undefined;
          if (rawImg && !cleanImg) {
            res.status(400).json({
              error: `Invalid image URL for Hero Slide #${i + 1}. Please upload an image or paste a valid https:// URL.`,
            });
            return;
          }
          const rawVideo = typeof slide.videoUrl === 'string' ? slide.videoUrl.trim() : '';
          const cleanVideo = rawVideo ? sanitizeVideoUrl(rawVideo) : undefined;
          if (rawVideo && !cleanVideo) {
            res.status(400).json({
              error: `Invalid video URL for Hero Slide #${i + 1}. Please upload an MP4/WEBM/MOV video or paste a valid https:// URL.`,
            });
            return;
          }
          nextSlides.push({
            ...slide,
            image:
              cleanImg ||
              data.settings.heroSlides[i]?.image ||
              '/src/assets/images/hero_womens_couture_1797526561879.jpg',
            videoUrl: cleanVideo || undefined,
          });
        }
        sanitizedSlides = nextSlides;
      }

      let sanitizedCategories = data.settings.categoryStripItems;
      if (Array.isArray(incoming.categoryStripItems) && incoming.categoryStripItems.length > 0) {
        const nextCats = [];
        for (let i = 0; i < incoming.categoryStripItems.length; i++) {
          const cat = incoming.categoryStripItems[i];
          const rawImg = typeof cat.image === 'string' ? cat.image.trim() : '';
          const cleanImg = rawImg ? sanitizeImageUrl(rawImg) : undefined;
          if (rawImg && !cleanImg) {
            res.status(400).json({
              error: `Invalid image URL for category "${cat.label || i + 1}". Please upload an image or paste a valid https:// URL.`,
            });
            return;
          }
          nextCats.push({
            ...cat,
            image:
              cleanImg ||
              data.settings.categoryStripItems[i]?.image ||
              '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
          });
        }
        sanitizedCategories = nextCats;
      }

      const mergedSectionImages = { ...data.settings.sectionImages };
      if (incoming.sectionImages) {
        for (const key of Object.keys(mergedSectionImages) as (keyof StoreSettings['sectionImages'])[]) {
          const rawImg = incoming.sectionImages[key];
          if (typeof rawImg === 'string' && rawImg.trim()) {
            const clean = sanitizeImageUrl(rawImg);
            if (!clean) {
              res.status(400).json({
                error: `Invalid image URL for section "${key}". Please upload an image or paste a valid https:// URL.`,
              });
              return;
            }
            mergedSectionImages[key] = clean;
          }
        }
      }

      const existingBank = data.settings.bankAccount || {
        enabled: true,
        bankName: '',
        accountTitle: "AVOR Women's Fashion",
        accountNumber: '',
        iban: '',
        instructions: '',
      };
      const incomingBank = incoming.bankAccount;
      const mergedBankAccount =
        incomingBank && typeof incomingBank === 'object'
          ? {
              enabled:
                typeof incomingBank.enabled === 'boolean'
                  ? incomingBank.enabled
                  : existingBank.enabled,
              bankName:
                typeof incomingBank.bankName === 'string'
                  ? incomingBank.bankName.trim().slice(0, 80)
                  : existingBank.bankName,
              accountTitle:
                typeof incomingBank.accountTitle === 'string'
                  ? incomingBank.accountTitle.trim().slice(0, 100)
                  : existingBank.accountTitle,
              accountNumber:
                typeof incomingBank.accountNumber === 'string'
                  ? incomingBank.accountNumber.trim().slice(0, 60)
                  : existingBank.accountNumber,
              iban:
                typeof incomingBank.iban === 'string'
                  ? incomingBank.iban.trim().toUpperCase().slice(0, 64)
                  : existingBank.iban,
              instructions:
                typeof incomingBank.instructions === 'string'
                  ? incomingBank.instructions.trim().slice(0, 320)
                  : existingBank.instructions,
            }
          : existingBank;

      data.settings = {
        ...data.settings,
        ...incoming,
        bankAccount: mergedBankAccount,
        sectionImages: mergedSectionImages,
        categoryStripItems: sanitizedCategories,
        promoBanner: incoming.promoBanner
          ? { ...data.settings.promoBanner, ...incoming.promoBanner }
          : data.settings.promoBanner,
        sectionTitles: incoming.sectionTitles
          ? { ...data.settings.sectionTitles, ...incoming.sectionTitles }
          : data.settings.sectionTitles,
        sectionVisibility: incoming.sectionVisibility
          ? { ...data.settings.sectionVisibility, ...incoming.sectionVisibility }
          : data.settings.sectionVisibility,
        heroSlides: sanitizedSlides,
        settingsUpdatedAt: new Date().toISOString(),
      };
      await writeStoreDataAsync(data);
      await cleanupReplacedUploadsAsync(previousSettingsMediaUrls, data.settings, data.products);
      res.json(data.settings);
    })
  );

  // Owner Email Delivery Diagnostics, Live Preview & Test Send (owner only)
  app.get(
    '/api/owner/email-status',
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      const transport = getEmailTransportStatus();
      res.json({
        ...transport,
        ownerEmail: resolveStoreOwnerEmail(data.settings),
        supportEmail: resolveStoreSupportEmail(data.settings),
        orderAlertsEnabled: data.settings.orderAlertsEnabled,
        newsletterWelcomeEnabled: data.settings.newsletterWelcomeEnabled,
      });
    })
  );

  app.get(
    '/api/owner/email-preview',
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
    const sampleOrder: Order = data.orders[0] || {
      id: 'ord_preview',
      orderNumber: 'AVR-1045',
      createdAt: new Date().toISOString(),
      customer: {
        fullName: 'Hira Mansoor',
        email: 'client@example.com',
        phone: '',
        address: 'House 14, Street 6, Sector F-7/2',
        city: 'Islamabad',
        postalCode: '44000',
        country: 'Pakistan',
      },
      items: [
        {
          productId: data.products[0]?.id || 'prod_st_noor_01',
          sku: data.products[0]?.sku || 'AVR-ST-101',
          title: data.products[0]?.title || 'NOOR IVORY 3-PC RAW SILK PRET',
          price: data.products[0]?.price || 14990,
          costPrice: data.products[0]?.costPrice || 6400,
          image: data.products[0]?.image || '',
          size: data.products[0]?.sizes?.[0] || 'M',
          colorName: data.products[0]?.colors?.[0]?.name || 'Ivory Cream',
          colorHex: data.products[0]?.colors?.[0]?.hex || '#F9F7F3',
          quantity: 1,
        },
      ],
      subtotal: 5490,
      shippingFee: 0,
      discountAmount: 0,
      total: 5490,
      totalCost: 2150,
      grossProfit: 3340,
      paymentMethod: 'cod',
      paymentStatus: 'pending_cod',
      fulfillmentStatus: 'processing',
    };

    const customerPreview = buildCustomerOrderEmail(sampleOrder, data.settings);
    const ownerPreview = buildOwnerOrderEmail(sampleOrder, data.settings);
    const newsletterPreview = buildNewsletterWelcomeEmail('client@example.com', data.settings);

    res.json({
      orderNumber: sampleOrder.orderNumber,
      customerSubject: customerPreview.subject,
      customerHtml: customerPreview.html,
      ownerSubject: ownerPreview.subject,
      ownerHtml: ownerPreview.html,
      newsletterSubject: newsletterPreview.subject,
      newsletterHtml: newsletterPreview.html,
    });
  }));

  app.post(
    '/api/owner/test-email',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const { recipient, mode } = readBodyObject<{ recipient?: string; mode?: 'test' | 'sample_order' }>(req);
    const ownerEmail = resolveStoreOwnerEmail(data.settings);
    const target =
      recipient && validateNewsletterEmail(recipient)
        ? recipient.trim().toLowerCase()
        : ownerEmail;

    if (mode === 'sample_order') {
      const firstProd = data.products[0];
      const sampleOrder: Order = {
        id: `ord_test_${Date.now()}`,
        orderNumber: 'AVR-TEST-1045',
        createdAt: new Date().toISOString(),
        customer: {
          fullName: 'Hira Mansoor (Test)',
          email: target,
          phone: '',
          address: 'House 14, Street 6, Sector F-7/2',
          city: 'Islamabad',
          postalCode: '44000',
          country: 'Pakistan',
        },
        items: [
          {
            productId: firstProd?.id || 'prod_st_noor_01',
            sku: firstProd?.sku || 'AVR-ST-101',
            title: firstProd?.title || 'NOOR IVORY 3-PC RAW SILK PRET',
            price: firstProd?.price || 14990,
            costPrice: firstProd?.costPrice || 6400,
            image: firstProd?.image || '',
            size: firstProd?.sizes?.[0] || 'M',
            colorName: firstProd?.colors?.[0]?.name || 'Taupe Brown',
            colorHex: firstProd?.colors?.[0]?.hex || '#8B6F63',
            quantity: 1,
          },
        ],
        subtotal: firstProd?.price || 14990,
        shippingFee: 0,
        discountAmount: 0,
        total: firstProd?.price || 14990,
        totalCost: firstProd?.costPrice || 6400,
        grossProfit: (firstProd?.price || 14990) - (firstProd?.costPrice || 6400),
        paymentMethod: 'cod',
        paymentStatus: 'pending_cod',
        fulfillmentStatus: 'processing',
      };
      const summary = await sendOrderEmails(sampleOrder, data.settings);
      res.json({
        ok: summary.customerEmailSent || summary.ownerEmailSent,
        recipient: target,
        ownerEmail: summary.ownerEmail,
        provider: summary.provider,
        error: summary.error,
        summary,
      });
      return;
    }

    const payload = buildTestEmail(target, data.settings);
    const result = await deliverEmail({
      to: target,
      replyTo: target,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });
    res.json({
      ok: result.sent,
      recipient: target,
      provider: result.provider,
      error: result.error,
    });
  }));

  // Public Concierge Inquiry Route (routes to avorclo252@gmail.com + sends Thank-You confirmation to customer)
  app.post(
    '/api/contact',
    asyncHandler(async (req, res) => {
    const now = Date.now();
    const clientKey = getClientKey(req);
    const existing = contactAttempts.get(clientKey);
    if (existing && now - existing.windowStart < LOCKOUT_WINDOW_MS && existing.count >= 10) {
      res.status(429).json({
        error: 'Too many inquiries submitted recently. Please wait a few minutes or email us directly.',
      });
      return;
    }

    const body = readBodyObject<{
      name?: string;
      email?: string;
      subject?: string;
      orderNumber?: string;
      message?: string;
    }>(req);

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 120) : '';
    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim().slice(0, 32) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!validateNewsletterEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address so we can reply.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please enter your message or question.' });
      return;
    }

    if (!existing || now - existing.windowStart >= LOCKOUT_WINDOW_MS) {
      contactAttempts.set(clientKey, { count: 1, windowStart: now });
    } else {
      existing.count += 1;
    }

    const data = await readStoreDataAsync();
    const supportEmail = resolveStoreSupportEmail(data.settings);
    const ownerEmail = resolveStoreOwnerEmail(data.settings);
    const inboxTarget = supportEmail || ownerEmail;
    const payload = { name, email, subject, orderNumber, message };

    const ownerMail = buildContactInquiryOwnerEmail(payload, data.settings);
    const customerMail = buildContactInquiryCustomerEmail(payload, data.settings);

    const [ownerRes, customerRes] = await deliverEmailBatch([
      {
        to: inboxTarget,
        replyTo: email,
        subject: ownerMail.subject,
        html: ownerMail.html,
        text: ownerMail.text,
      },
      {
        to: email,
        replyTo: inboxTarget,
        subject: customerMail.subject,
        html: customerMail.html,
        text: customerMail.text,
      },
    ]);

    res.status(201).json({
      received: true,
      routedTo: inboxTarget,
      ownerEmailSent: ownerRes.sent,
      customerAckSent: customerRes.sent,
    });
  }));

  // Public Newsletter signup persistence + designed welcome email
  app.post(
    '/api/newsletter',
    asyncHandler(async (req, res) => {
      const { email } = readBodyObject<{ email?: string }>(req);
      if (!email || !validateNewsletterEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      const cleanEmail = email.trim().toLowerCase();
      const data = await readStoreDataAsync();
      const subs = Array.isArray(data.newsletterSubscribers) ? data.newsletterSubscribers : [];
      if (!subs.includes(cleanEmail)) {
        subs.push(cleanEmail);
      }
      data.newsletterSubscribers = subs;
      await writeStoreDataAsync(data);

      let welcomeSent = false;
      if (data.settings.newsletterWelcomeEnabled !== false) {
        const welcomeMail = buildNewsletterWelcomeEmail(cleanEmail, data.settings);
        const delivery = await deliverEmail({
          to: cleanEmail,
          replyTo: resolveStoreSupportEmail(data.settings),
          subject: welcomeMail.subject,
          html: welcomeMail.html,
          text: welcomeMail.text,
        });
        welcomeSent = delivery.sent;
      }

      res.status(201).json({ subscribed: true, email: cleanEmail, welcomeSent });
    })
  );

  // Create new product (owner only)
  app.post(
    '/api/products',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const body = readBodyObject<Product>(req);
    if (!body.title || !body.title.trim()) {
      res.status(400).json({ error: 'Product title is required.' });
      return;
    }
    const price = Number(body.price);
    const costPrice = Number(body.costPrice ?? 0);
    if (!Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Valid retail price is required.' });
      return;
    }

    const id = `prod_${Date.now()}`;
    const slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const { sizes, stockBySize } = sanitizeSizesAndStock(
      body.sizes,
      body.stockBySize,
      ['XS', 'S', 'M', 'L', 'XL'],
      {}
    );

    const rawImage = typeof body.image === 'string' ? body.image.trim() : '';
    const parsedImage = rawImage ? sanitizeImageUrl(rawImage) : undefined;
    if (rawImage && !parsedImage) {
      res.status(400).json({
        error: 'Invalid product image URL. Please upload an image file or enter a valid https:// URL.',
      });
      return;
    }
    const safeMainImage =
      parsedImage || '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
    const safeGallery = Array.isArray(body.galleryImages)
      ? body.galleryImages
          .map((u) => sanitizeImageUrl(u))
          .filter((u): u is string => Boolean(u))
      : undefined;
    const safeColors = sanitizeColors(body.colors) || [
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 25 },
      { name: 'Taupe Brown', hex: '#8B6F63', stock: 20 },
    ];
    const safeCare = sanitizeCareInstructions(body.careInstructions) || [
      'Dry clean recommended for silk & zari',
      'Dry flat in shade away from direct sunlight',
    ];
    const safeSizeChart = sanitizeSizeChart(body.sizeChart);

    const newProduct: Product = {
      id,
      slug: `${slug}-${id.slice(-4)}`,
      sku: body.sku?.trim() || `AVR-${Math.floor(1000 + Math.random() * 9000)}`,
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || `WOMEN'S EDITION | WOMEN`,
      category: body.category || 'Stitched',
      subCategory: body.subCategory || '3-Piece Stitched',
      gender: 'WOMEN',
      collection: body.collection?.trim() || "AVOR Women's Studio",
      price,
      compareAtPrice:
        body.compareAtPrice && Number(body.compareAtPrice) > price
          ? Number(body.compareAtPrice)
          : undefined,
      costPrice: Number.isFinite(costPrice) && costPrice >= 0 ? costPrice : 0,
      description:
        body.description?.trim() ||
        "Crafted in fine natural silk, Swiss lawn, and breathable chiffon for women's contemporary couture.",
      fabric: body.fabric?.trim() || '100% Pure Raw Silk',
      fit: body.fit?.trim() || 'Tailored Contemporary Fit',
      modelInfo: body.modelInfo?.trim() || 'Model is 5\'7" wearing size S',
      careInstructions: safeCare,
      sizes,
      colors: safeColors,
      stockBySize,
      sizeChart: safeSizeChart && safeSizeChart.length > 0 ? safeSizeChart : undefined,
      sizeChartNote: body.sizeChartNote?.trim() || undefined,
      image: safeMainImage,
      galleryImages: safeGallery && safeGallery.length > 0 ? safeGallery : undefined,
      badgeText: body.badgeText?.trim() || undefined,
      featured: body.featured ?? true,
      active: body.active ?? true,
      dropshipperId: body.dropshipperId,
      supplierName: body.supplierName?.trim() || 'AVOR Atelier Direct',
      supplierSku: body.supplierSku?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    data.products.unshift(newProduct);
    await writeStoreDataAsync(data);
    res.status(201).json(newProduct);
  }));

  // Update existing product (owner only)
  app.patch(
    '/api/products/:id',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const index = data.products.findIndex((p) => p.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const patch = readBodyObject<Product>(req);
    const current = data.products[index];
    const rawPatchImage = typeof patch.image === 'string' ? patch.image.trim() : '';
    const parsedPatchImage = rawPatchImage ? sanitizeImageUrl(rawPatchImage) : undefined;
    if (patch.image !== undefined && rawPatchImage && !parsedPatchImage) {
      res.status(400).json({
        error: 'Invalid product image URL. Please upload an image file or enter a valid https:// URL.',
      });
      return;
    }
    const safeImage =
      patch.image !== undefined ? parsedPatchImage || current.image : current.image;
    const safeGallery =
      patch.galleryImages !== undefined
        ? Array.isArray(patch.galleryImages)
          ? patch.galleryImages
              .map((u) => sanitizeImageUrl(u))
              .filter((u): u is string => Boolean(u))
          : current.galleryImages
        : current.galleryImages;

    const { sizes, stockBySize } =
      patch.sizes !== undefined || patch.stockBySize !== undefined
        ? sanitizeSizesAndStock(
            patch.sizes ?? current.sizes,
            patch.stockBySize ?? current.stockBySize,
            current.sizes,
            current.stockBySize
          )
        : { sizes: current.sizes, stockBySize: current.stockBySize };

    const safeColors =
      patch.colors !== undefined ? sanitizeColors(patch.colors) || current.colors : current.colors;
    const safeCare =
      patch.careInstructions !== undefined
        ? sanitizeCareInstructions(patch.careInstructions) || current.careInstructions
        : current.careInstructions;
    const safeSizeChart =
      patch.sizeChart !== undefined ? sanitizeSizeChart(patch.sizeChart) : current.sizeChart;

    const updated: Product = {
      ...current,
      ...patch,
      title: patch.title !== undefined ? patch.title.trim() || current.title : current.title,
      subtitle: patch.subtitle !== undefined ? patch.subtitle.trim() : current.subtitle,
      sku: patch.sku !== undefined ? patch.sku.trim() || current.sku : current.sku,
      collection: patch.collection !== undefined ? patch.collection.trim() : current.collection,
      description:
        patch.description !== undefined ? patch.description.trim() : current.description,
      fabric: patch.fabric !== undefined ? patch.fabric.trim() : current.fabric,
      fit: patch.fit !== undefined ? patch.fit.trim() : current.fit,
      modelInfo: patch.modelInfo !== undefined ? patch.modelInfo.trim() : current.modelInfo,
      supplierName:
        patch.supplierName !== undefined ? patch.supplierName.trim() : current.supplierName,
      supplierSku:
        patch.supplierSku !== undefined ? patch.supplierSku.trim() || undefined : current.supplierSku,
      badgeText: patch.badgeText !== undefined ? patch.badgeText.trim() || undefined : current.badgeText,
      sizes,
      stockBySize,
      colors: safeColors,
      careInstructions: safeCare,
      sizeChart: safeSizeChart && safeSizeChart.length > 0 ? safeSizeChart : undefined,
      sizeChartNote:
        patch.sizeChartNote !== undefined
          ? patch.sizeChartNote.trim() || undefined
          : current.sizeChartNote,
      image: safeImage,
      galleryImages: safeGallery && safeGallery.length > 0 ? safeGallery : undefined,
      price: patch.price !== undefined ? Number(patch.price) : current.price,
      costPrice: patch.costPrice !== undefined ? Number(patch.costPrice) : current.costPrice,
      compareAtPrice:
        patch.compareAtPrice !== undefined
          ? patch.compareAtPrice && Number(patch.compareAtPrice) > 0
            ? Number(patch.compareAtPrice)
            : undefined
          : current.compareAtPrice,
    };

    const previousProductMediaUrls: Array<string | undefined> = [
      current.image,
      ...(current.galleryImages || []),
    ];
    data.products[index] = updated;
    await writeStoreDataAsync(data);
    await cleanupReplacedUploadsAsync(previousProductMediaUrls, data.settings, data.products);
    res.json(updated);
  }));

  // Delete product (owner only)
  app.delete(
    '/api/products/:id',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const target = data.products.find((p) => p.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      const previousProductMediaUrls: Array<string | undefined> = [
        target.image,
        ...(target.galleryImages || []),
      ];
      data.products = data.products.filter((p) => p.id !== req.params.id);
      await writeStoreDataAsync(data);
      await cleanupReplacedUploadsAsync(previousProductMediaUrls, data.settings, data.products);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Connect / Configure / Sync Dropshipper (owner only)
  app.patch(
    '/api/dropshippers/:id',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const idx = data.dropshippers.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Dropshipper provider not found.' });
      return;
    }

    const { status, apiKey, markupPercent, autoSyncInventory, syncNow } = readBodyObject<{
      status?: 'connected' | 'disconnected';
      apiKey?: string;
      markupPercent?: number;
      autoSyncInventory?: boolean;
      syncNow?: boolean;
    }>(req);

    const current = data.dropshippers[idx];
    const maskedKey =
      apiKey && apiKey.trim().length > 0
        ? `${apiKey.trim().slice(0, 6)}••••••${apiKey.trim().slice(-4)}`
        : current.apiKeyMasked ||
          (status === 'connected' ? `key_live_••••••${current.id.slice(-4)}` : '');

    data.dropshippers[idx] = {
      ...current,
      status: status ?? current.status,
      apiKeyMasked: status === 'disconnected' ? '' : maskedKey,
      markupPercent: markupPercent !== undefined ? Number(markupPercent) : current.markupPercent,
      autoSyncInventory: autoSyncInventory ?? current.autoSyncInventory,
      lastSyncedAt:
        status === 'connected' || syncNow ? new Date().toISOString() : current.lastSyncedAt,
    };

    await writeStoreDataAsync(data);
    res.json(data.dropshippers[idx]);
  }));

  // Add custom dropshipper supplier (owner only)
  app.post(
    '/api/dropshippers',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const { name, region, specialty, apiEndpoint, apiKey, markupPercent, shippingDays } =
      readBodyObject<{
        name: string;
        region: string;
        specialty: string;
        apiEndpoint: string;
        apiKey: string;
        markupPercent: number;
        shippingDays: string;
      }>(req);
    if (!name?.trim()) {
      res.status(400).json({ error: 'Supplier name is required.' });
      return;
    }
    const id = `ds_${Date.now()}`;
    const newProvider = {
      id,
      name: name.trim(),
      region: region?.trim() || 'Global Supplier Network',
      specialty: specialty?.trim() || 'Apparel & Accessories',
      status: 'connected' as const,
      apiEndpoint: sanitizeHttpUrl(apiEndpoint),
      apiKeyMasked: apiKey?.trim()
        ? `${apiKey.trim().slice(0, 5)}••••••${apiKey.trim().slice(-3)}`
        : `sup_live_••••••${id.slice(-4)}`,
      markupPercent: Number(markupPercent) || 130,
      autoSyncInventory: true,
      shippingDays: shippingDays?.trim() || '4–7 Business Days',
      lastSyncedAt: new Date().toISOString(),
      catalogFeed: [
        {
          supplierSku: `SUP-${Math.floor(100 + Math.random() * 899)}`,
          title: `${name.trim()} Signature 3-Pc Embroidered Pret`,
          category: 'Stitched' as const,
          subCategory: '3-Piece Stitched' as const,
          gender: 'WOMEN' as const,
          collection: 'Supplier Capsule',
          supplierCost: 3400,
          suggestedRetail: applyMarkupRule(
            3400,
            Number(markupPercent) || 130,
            data.settings.currencyCode
          ),
          fabric: '100% Breathable Silk Lawn',
          fit: 'Tailored Stitched Suit',
          sizes: ['XS', 'S', 'M', 'L'],
          colors: [
            { name: 'Ivory Cream', hex: '#F9F7F3', stock: 30 },
            { name: 'Blush Pink', hex: '#D9A7A7', stock: 22 },
          ],
          image: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
          stockAvailable: 52,
        },
      ],
    };

    data.dropshippers.push(newProvider);
    await writeStoreDataAsync(data);
    res.status(201).json(newProvider);
  }));

  // Import product from connected dropshipper (owner only)
  app.post(
    '/api/dropshippers/:id/import',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const provider = data.dropshippers.find((d) => d.id === req.params.id);
    if (!provider) {
      res.status(404).json({ error: 'Dropshipper not found.' });
      return;
    }
    if (provider.status !== 'connected') {
      res.status(400).json({ error: 'Connect this dropshipper before importing products.' });
      return;
    }

    const { supplierSku, customRetailPrice } = readBodyObject<{
      supplierSku?: string;
      customRetailPrice?: number;
    }>(req);
    const item: DropshipperCatalogItem | undefined = provider.catalogFeed.find(
      (c) => c.supplierSku === supplierSku
    );
    if (!item) {
      res.status(404).json({ error: 'Supplier SKU not found in feed.' });
      return;
    }

    const existing = data.products.find((p) => p.supplierSku === supplierSku);
    if (existing) {
      res.status(409).json({ error: 'This supplier SKU is already imported in your catalog.' });
      return;
    }

    const retailPrice =
      customRetailPrice && Number(customRetailPrice) > 0
        ? Number(customRetailPrice)
        : applyMarkupRule(item.supplierCost, provider.markupPercent, data.settings.currencyCode);

    const stockBySize: Record<string, number> = {};
    for (const s of item.sizes) {
      stockBySize[s] = Math.max(4, Math.floor(item.stockAvailable / item.sizes.length));
    }

    const importedProduct: Product = {
      id: `prod_${Date.now()}`,
      slug: `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
      sku: `AVR-${item.supplierSku}`,
      title: item.title,
      subtitle: `${item.fit.toUpperCase()} | WOMEN`,
      category: item.category,
      subCategory: item.subCategory || '3-Piece Stitched',
      gender: 'WOMEN',
      collection: item.collection,
      price: retailPrice,
      compareAtPrice: Math.round(retailPrice * 1.2),
      costPrice: item.supplierCost,
      description: `Curated women's ensemble fulfilled directly via ${provider.name} (${provider.shippingDays}). Crafted in ${item.fabric.toLowerCase()} with ${item.fit.toLowerCase()}.`,
      fabric: item.fabric,
      fit: item.fit,
      modelInfo: "AVOR Women's Boutique Silhouette",
      careInstructions: ['Dry clean or cold hand wash with mild detergent', 'Dry in shade'],
      sizes: item.sizes,
      colors: item.colors,
      stockBySize,
      sizeChartNote: "AVOR Women's sizing & fabric specifications",
      sizeChart: item.sizes.map((s) =>
        s.toUpperCase().includes('UNSTITCHED')
          ? { size: s, shirtCut: '3.0m Shirt', trouserCut: '2.5m Trouser', dupattaCut: '2.5m Dupatta' }
          : {
              size: s,
              chest: s === 'XS' ? '36"' : s === 'S' ? '38"' : s === 'M' ? '40"' : s === 'L' ? '43"' : '46"',
              length: s === 'XS' ? '40.0"' : s === 'S' ? '41.0"' : s === 'M' ? '42.0"' : s === 'L' ? '43.0"' : '44.0"',
            }
      ),
      image: item.image,
      badgeText: 'New Import',
      featured: true,
      active: true,
      dropshipperId: provider.id,
      supplierName: provider.name,
      supplierSku: item.supplierSku,
      createdAt: new Date().toISOString(),
    };

    data.products.unshift(importedProduct);
    await writeStoreDataAsync(data);
    res.status(201).json(importedProduct);
  }));

  // Add a custom supplier/marketplace SKU (Alibaba / Daraz / custom) to a provider feed (owner only)
  app.post(
    '/api/dropshippers/:id/feed',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const provider = data.dropshippers.find((d) => d.id === req.params.id);
    if (!provider) {
      res.status(404).json({ error: 'Marketplace or dropshipper provider not found.' });
      return;
    }

    const body = readBodyObject<{
      supplierSku?: string;
      title?: string;
      category?: Product['category'];
      subCategory?: Product['subCategory'];
      gender?: Product['gender'];
      supplierCost?: number;
      fabric?: string;
      fit?: string;
      image?: string;
    }>(req);

    const title = (body.title || '').trim().toUpperCase();
    const supplierCost = Number(body.supplierCost);
    if (!title || !Number.isFinite(supplierCost) || supplierCost <= 0) {
      res.status(400).json({ error: 'Product title and valid wholesale/supplier cost are required.' });
      return;
    }

    const skuBase = (body.supplierSku || `${provider.id.replace('ds_', '').toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`)
      .trim()
      .toUpperCase();
    const cleanImage =
      sanitizeImageUrl(body.image) || '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';

    const feedItem: DropshipperCatalogItem = {
      supplierSku: skuBase,
      title,
      category: body.category || 'Stitched',
      subCategory: body.subCategory || '3-Piece Stitched',
      gender: 'WOMEN',
      collection: provider.name.split(' ')[0] + ' Sync',
      supplierCost,
      suggestedRetail: applyMarkupRule(supplierCost, provider.markupPercent, data.settings.currencyCode),
      fabric: (body.fabric || '100% Pure Raw Silk').trim(),
      fit: (body.fit || 'Tailored Contemporary Fit').trim(),
      sizes: ['XS', 'S', 'M', 'L'],
      colors: [
        { name: 'Ivory Cream', hex: '#F9F7F3', stock: 30 },
        { name: 'Taupe Brown', hex: '#8B6F63', stock: 25 },
      ],
      image: cleanImage,
      stockAvailable: 55,
    };

    provider.catalogFeed.unshift(feedItem);
    provider.lastSyncedAt = new Date().toISOString();
    await writeStoreDataAsync(data);
    res.status(201).json({ provider, item: feedItem });
  }));

  // Public Shopify-style Checkout Order placement (uses authoritative server product pricing, sends designed customer + owner emails)
  app.post(
    '/api/orders',
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
    const { customer, items, promoCode, paymentMethod, paymentReference } = readBodyObject<{
      customer: Order['customer'];
      items: Order['items'];
      promoCode?: string;
      paymentMethod: Order['paymentMethod'];
      paymentReference?: string;
    }>(req);

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }

    if (!customer || typeof customer !== 'object') {
      res.status(400).json({ error: 'Please complete all required shipping fields.' });
      return;
    }

    const sanitizedCustomer: Order['customer'] = {
      fullName: (customer.fullName || '').trim(),
      email: (customer.email || '').trim().toLowerCase(),
      phone: (customer.phone || '').trim(),
      address: (customer.address || '').trim(),
      city: (customer.city || '').trim(),
      postalCode: (customer.postalCode || '').trim(),
      country: (customer.country || 'Pakistan').trim(),
    };

    const validationErrors = validateCheckoutForm(sanitizedCustomer);
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        error: 'Please complete all required shipping fields.',
        validationErrors,
      });
      return;
    }

    const authoritativeItems: Order['items'] = [];
    for (const clientItem of items) {
      const serverProd = data.products.find((p) => p.id === clientItem.productId && p.active);
      if (!serverProd) {
        res.status(400).json({ error: 'One or more items in your bag are no longer available.' });
        return;
      }
      const qty = Math.floor(Number(clientItem.quantity));
      if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'Invalid item quantity.' });
        return;
      }
      authoritativeItems.push({
        ...clientItem,
        quantity: qty,
        price: serverProd.price,
        costPrice: serverProd.costPrice,
        title: serverProd.title,
        sku: serverProd.sku,
        image: serverProd.image,
        supplierName: serverProd.supplierName,
      });
    }

    const totals = calculateCartTotals(authoritativeItems, data.settings, promoCode);
    const hasDropshippedItem = authoritativeItems.some((i) => {
      const p = data.products.find((prod) => prod.id === i.productId);
      return Boolean(p?.dropshipperId);
    });

    const existingMaxNum = data.orders.reduce((max, o) => {
      const m = /^AVR-(\d{4})$/.exec(o.orderNumber || '');
      return m ? Math.max(max, Number(m[1])) : max;
    }, 1042);
    const nextOrderNumber =
      isEphemeral && !hasCloudKvConfigured()
        ? `AVR-${String(Date.now()).slice(-4)}${crypto.randomInt(10, 99)}`
        : `AVR-${existingMaxNum + 1}`;

    if (paymentMethod === 'card' || paymentMethod === 'wallet') {
      res.status(400).json({
        error: 'Card and wallet payments are disabled. Please select Cash on Delivery (COD) or Direct Bank Transfer (IBAN / Raast).',
      });
      return;
    }

    const allowedMethod: Order['paymentMethod'] =
      paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod';
    const derivedPaymentStatus: Order['paymentStatus'] =
      allowedMethod === 'bank_transfer' ? 'pending_transfer' : 'pending_cod';
    const cleanRef =
      typeof paymentReference === 'string' && paymentReference.trim()
        ? paymentReference.trim().slice(0, 80)
        : undefined;

    const newOrder: Order = {
      id: `ord_${Date.now()}_${crypto.randomInt(100, 999)}`,
      orderNumber: nextOrderNumber,
      createdAt: new Date().toISOString(),
      customer: sanitizedCustomer,
      items: authoritativeItems,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      discountCode: totals.discountApplied ? promoCode?.trim().toUpperCase() : undefined,
      discountAmount: totals.discountAmount,
      total: totals.total,
      totalCost: totals.totalCost,
      grossProfit: totals.grossProfit,
      paymentMethod: allowedMethod,
      paymentStatus: derivedPaymentStatus,
      paymentReference: cleanRef,
      fulfillmentStatus: hasDropshippedItem ? 'sent_to_dropshipper' : 'processing',
    };

    for (const item of authoritativeItems) {
      const prod = data.products.find((p) => p.id === item.productId);
      if (prod && prod.stockBySize[item.size] !== undefined) {
        prod.stockBySize[item.size] = Math.max(0, prod.stockBySize[item.size] - item.quantity);
      }
    }

    data.orders.unshift(newOrder);
    await writeStoreDataAsync(data);

    const emailDelivery = await sendOrderEmails(newOrder, data.settings);
    newOrder.emailDelivery = emailDelivery;
    await writeStoreDataAsync(data);

    res.status(201).json(newOrder);
  }));

  // Resend Customer Thank-You & Owner Alert Emails for an existing order (owner only)
  app.post(
    '/api/owner/orders/:id/resend-email',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const order = data.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const emailDelivery = await sendOrderEmails(order, data.settings);
      order.emailDelivery = emailDelivery;
      await writeStoreDataAsync(data);
      res.json({ order, emailDelivery });
    })
  );

  // Update Order Fulfillment Status (owner only)
  app.patch(
    '/api/orders/:id',
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const order = data.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      const { fulfillmentStatus, paymentStatus } = readBodyObject<Order>(req);
      if (fulfillmentStatus) order.fulfillmentStatus = fulfillmentStatus;
      if (
        paymentStatus === 'paid' ||
        paymentStatus === 'pending_cod' ||
        paymentStatus === 'pending_transfer'
      ) {
        order.paymentStatus = paymentStatus;
      }
      await writeStoreDataAsync(data);
      res.json(order);
    })
  );

  // Safe JSON error handler
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    console.error('[AVOR API Error]', err instanceof Error ? err.message : err);
    if (err && typeof err === 'object' && 'type' in err) {
      const errType = (err as { type?: string }).type;
      if (errType === 'entity.parse.failed') {
        res.status(400).json({ error: 'Malformed JSON request payload.' });
        return;
      }
      if (errType === 'entity.too.large') {
        res.status(413).json({ error: 'Image must be 100 MB or smaller.' });
        return;
      }
    }
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
