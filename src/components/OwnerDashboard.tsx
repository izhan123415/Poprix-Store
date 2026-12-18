import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe,
  KeyRound,
  Landmark,
  Link2,
  Lock,
  Mail,
  Package,
  Paintbrush,
  Plus,
  RefreshCw,
  Send,
  Settings,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  DropshipperProvider,
  FulfillmentStatus,
  Order,
  Product,
  ProductCategory,
  ProductColor,
  ProductGender,
  ProductSizeChartRow,
  ProductSubCategory,
  SectionImages,
  StoreSettings,
  SupportedCurrency,
} from '../types/store';
import {
  COUNTRY_OPTIONS,
  applyMarkupRule,
  calculateMargin,
  formatMoney,
} from '../utils/commerce';
import { downloadAvorOwnerGuidePdf } from '../utils/ownerGuidePdf';
import { optimizeImageForFastUpload } from '../utils/imageUpload';
import { StudioProductMedia } from './StudioProductMedia';

const STITCHED_PRET_CHART_PRESET: ProductSizeChartRow[] = [
  { size: 'XS', chest: '34"', waist: '27"', hip: '36"', shoulder: '13.5"', length: '39"', sleeve: '21"' },
  { size: 'S', chest: '36"', waist: '29"', hip: '38"', shoulder: '14.0"', length: '40"', sleeve: '21.5"' },
  { size: 'M', chest: '38"', waist: '31"', hip: '40"', shoulder: '14.5"', length: '41"', sleeve: '22"' },
  { size: 'L', chest: '41"', waist: '34"', hip: '43"', shoulder: '15.5"', length: '42"', sleeve: '22.5"' },
  { size: 'XL', chest: '44"', waist: '37"', hip: '46"', shoulder: '16.5"', length: '43"', sleeve: '23"' },
];

const COORDS_KURTI_CHART_PRESET: ProductSizeChartRow[] = [
  { size: 'XS', chest: '35"', waist: '28"', hip: '37"', length: '33"', sleeve: '20.5"' },
  { size: 'S', chest: '37"', waist: '30"', hip: '39"', length: '34"', sleeve: '21"' },
  { size: 'M', chest: '39"', waist: '32"', hip: '41"', length: '35"', sleeve: '21.5"' },
  { size: 'L', chest: '42"', waist: '35"', hip: '44"', length: '36"', sleeve: '22"' },
  { size: 'XL', chest: '45"', waist: '38"', hip: '47"', length: '37"', sleeve: '22.5"' },
];

const UNSTITCHED_CUT_PRESET: ProductSizeChartRow[] = [
  {
    size: '3-PC UNSTITCHED',
    shirtCut: '3.0 Meters (Embroidered Front, Back & Sleeves)',
    trouserCut: '2.5 Meters (Dyed Solid Cambric)',
    dupattaCut: '2.5 Meters (Woven Zari / Chiffon Dupatta)',
  },
];

export type OwnerTab =
  | 'overview'
  | 'customizer'
  | 'products'
  | 'dropshippers'
  | 'orders'
  | 'settings';

interface OwnerDashboardProps {
  products: Product[];
  dropshippers: DropshipperProvider[];
  orders: Order[];
  settings: StoreSettings;
  newsletterSubscribers: string[];
  ownerToken: string;
  storageMode?: 'cloud_kv' | 'persistent' | 'ephemeral';
  cloudSyncEmail?: string | null;
  cloudSyncCount?: number;
  cloudSyncLoading?: boolean;
  cloudSyncError?: string;
  onRefreshOrders?: () => Promise<void>;
  onConnectCloudSync?: () => Promise<void>;
  onDisconnectCloudSync?: () => Promise<void>;
  initialTab?: OwnerTab;
  onExitOwner: () => void;
  onLockOwner: () => void;
  onSaveProduct: (product: Partial<Product> & { id?: string }) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateDropshipper: (
    id: string,
    patch: {
      status?: 'connected' | 'disconnected';
      apiKey?: string;
      markupPercent?: number;
      autoSyncInventory?: boolean;
      syncNow?: boolean;
    }
  ) => Promise<void>;
  onAddDropshipper: (payload: {
    name: string;
    region: string;
    specialty: string;
    apiEndpoint: string;
    apiKey: string;
    markupPercent: number;
    shippingDays: string;
  }) => Promise<void>;
  onImportFromDropshipper: (
    dropshipperId: string,
    supplierSku: string,
    customRetailPrice?: number
  ) => Promise<void>;
  onAddFeedItemToDropshipper?: (
    dropshipperId: string,
    payload: {
      supplierSku?: string;
      title: string;
      category: ProductCategory;
      subCategory: ProductSubCategory;
      gender: ProductGender;
      supplierCost: number;
      fabric?: string;
      fit?: string;
      image?: string;
    }
  ) => Promise<void>;
  onUpdateOrderStatus: (
    orderId: string,
    fulfillmentStatus: FulfillmentStatus,
    paymentStatus?: Order['paymentStatus']
  ) => Promise<void>;
  onResendOrderEmails?: (orderId: string) => Promise<Order['emailDelivery']>;
  onUpdateSettings: (patch: Partial<StoreSettings>) => Promise<void>;
}

const STUDIO_IMAGE_PRESETS = [
  { label: 'Hero Couture Editorial', url: '/src/assets/images/hero_womens_couture_1797526561879.jpg' },
  { label: 'Stitched Ivory Silk Pret', url: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg' },
  { label: 'Stitched Blush Chiffon Formal', url: '/src/assets/images/stitched_blush_formal_1797526563596.jpg' },
  { label: 'Stitched Taupe Linen Co-Ord', url: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg' },
  { label: 'Unstitched 3-Pc Lawn Bundle', url: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg' },
  { label: 'Unstitched Festive Chiffon Suite', url: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg' },
  { label: 'Studio: Kameez / Kurti Silhouette (Vector)', url: 'svg:kurti-silhouette' },
  { label: 'Studio: Embroidered Shawl Drape (Vector)', url: 'svg:shawl-drape' },
];

const ALL_IMAGE_ACCEPT =
  'image/*,.avif,.webp,.png,.jpg,.jpeg,.jfif,.pjpeg,.pjp,.gif,.svg,.bmp,.ico,.cur,.tif,.tiff,.heic,.heif,.apng';
const ALL_VIDEO_ACCEPT = 'video/*,.mp4,.webm,.mov,.m4v,.ogg,.ogv';

interface ImageAssetFieldProps {
  label: string;
  value: string;
  allowSvg?: boolean;
  onChange: (nextUrl: string) => void;
  onCommittedUrl?: (nextUrl: string) => void | Promise<void>;
  onUploadFile: (
    file: File,
    onProgress?: (pct: number) => void,
    onError?: (msg: string) => void
  ) => Promise<string | null>;
}

function ImageAssetField({
  label,
  value,
  allowSvg = false,
  onChange,
  onCommittedUrl,
  onUploadFile,
}: ImageAssetFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');
  const committedUrlRef = useRef<string>(value);

  useEffect(() => {
    setPreviewBroken(false);
    committedUrlRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const presetList = allowSvg
    ? STUDIO_IMAGE_PRESETS
    : STUDIO_IMAGE_PRESETS.filter((p) => !p.url.startsWith('svg:'));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    setUploadProgress(5);
    const previewObjUrl = URL.createObjectURL(file);
    setLocalPreviewUrl(previewObjUrl);
    setPreviewBroken(false);
    const url = await onUploadFile(
      file,
      (pct) => setUploadProgress(pct),
      (errMsg) => setUploadError(errMsg)
    );
    setUploading(false);
    setUploadProgress(null);
    setLocalPreviewUrl('');
    if (url) {
      setPreviewBroken(false);
      committedUrlRef.current = url;
      onChange(url);
      if (onCommittedUrl) {
        await onCommittedUrl(url);
      }
    }
    e.target.value = '';
  };

  const displaySrc = localPreviewUrl || value;

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-medium text-black/65">{label}</label>
      <div className="flex items-start gap-2.5">
        <div className="w-12 h-14 bg-white border border-black/15 shrink-0 overflow-hidden relative">
          {!displaySrc || displaySrc.startsWith('svg:') ? (
            <StudioProductMedia src={displaySrc} alt={label} variant="thumb" />
          ) : (
            <img
              src={displaySrc}
              alt={label}
              referrerPolicy="no-referrer"
              onError={() => setPreviewBroken(true)}
              onLoad={() => setPreviewBroken(false)}
              className="w-full h-full object-cover object-center"
            />
          )}
        </div>
        <div className="flex-1 space-y-1.5 min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <select
              value={presetList.some((p) => p.url === value) ? value : '__custom__'}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  const nextUrl = e.target.value;
                  setUploadError('');
                  committedUrlRef.current = nextUrl;
                  onChange(nextUrl);
                  if (onCommittedUrl) {
                    void onCommittedUrl(nextUrl);
                  }
                }
              }}
              aria-label={`${label} preset`}
              className="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs bg-white border border-black/20 text-black"
            >
              {presetList.map((preset) => (
                <option key={preset.url} value={preset.url}>
                  {preset.label}
                </option>
              ))}
              {!presetList.some((p) => p.url === value) && (
                <option value="__custom__">Custom / Uploaded Image</option>
              )}
            </select>

            <label
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 bg-black text-white text-[11px] font-semibold transition-colors shrink-0 ${
                uploading ? 'opacity-70 cursor-wait' : 'hover:bg-[#8B6F63] cursor-pointer'
              }`}
            >
              <Upload className="w-3 h-3" />
              <span>
                {uploading
                  ? uploadProgress !== null
                    ? `Uploading ${uploadProgress}%`
                    : 'Uploading...'
                  : 'Upload'}
              </span>
              <input
                type="file"
                disabled={uploading}
                accept={ALL_IMAGE_ACCEPT}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setUploadError('');
              onChange(e.target.value);
            }}
            onBlur={() => {
              const clean = value.trim();
              if (
                onCommittedUrl &&
                clean &&
                clean !== committedUrlRef.current &&
                !previewBroken
              ) {
                committedUrlRef.current = clean;
                void onCommittedUrl(clean);
              }
            }}
            placeholder="Paste hosted https:// URL or upload any image up to 100 MB"
            className="w-full px-2.5 py-1 text-[11px] font-mono bg-white border border-black/20 text-black"
          />
          {uploadError && <p className="text-[11px] text-red-600 font-medium">{uploadError}</p>}
          {!uploadError && previewBroken && (
            <p className="text-[11px] text-red-600">
              Could not preview this image URL — re-upload the image file or paste a valid URL.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function parseGalleryUrlList(raw: string): string[] {
  return raw
    .split(/\r?\n|,\s*(?=https?:\/\/|\/|uploads\/|svg:|data:image\/)/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function OwnerDashboard({
  products,
  dropshippers,
  orders,
  settings,
  newsletterSubscribers,
  ownerToken,
  storageMode = 'persistent',
  cloudSyncEmail = null,
  cloudSyncCount = 0,
  cloudSyncLoading = false,
  cloudSyncError = '',
  onRefreshOrders,
  onConnectCloudSync,
  onDisconnectCloudSync,
  initialTab = 'overview',
  onExitOwner,
  onLockOwner,
  onSaveProduct,
  onDeleteProduct,
  onUpdateDropshipper,
  onAddDropshipper,
  onImportFromDropshipper,
  onAddFeedItemToDropshipper,
  onUpdateOrderStatus,
  onResendOrderEmails,
  onUpdateSettings,
}: OwnerDashboardProps) {
  const [activeTab, setActiveTab] = useState<OwnerTab>(initialTab);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [resendingOrderId, setResendingOrderId] = useState<string | null>(null);
  const [refreshingOrders, setRefreshingOrders] = useState(false);
  const [copiedBackendUrl, setCopiedBackendUrl] = useState(false);

  // Product Form Modal state
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [newSizeLabel, setNewSizeLabel] = useState('');
  const [prodForm, setProdForm] = useState({
    title: '',
    subtitle: '',
    sku: '',
    category: 'Stitched' as ProductCategory,
    subCategory: '3-Piece Stitched' as ProductSubCategory,
    gender: 'WOMEN' as ProductGender,
    collection: 'AVOR Women',
    supplierName: 'AVOR Lahore Bridal & Pret Atelier',
    supplierSku: '',
    costPrice: 4800,
    price: 11900,
    compareAtPrice: 13900,
    fabric: 'Pure Raw Silk & Zari Organza Dupatta',
    fit: 'Tailored A-Line Stitched Silhouette',
    modelInfo: 'Model is 5\'6" wearing size S',
    careInstructionsText: 'Dry clean recommended for hand-embellished panels\nSteam press inside out on low heat',
    description: '',
    image: STUDIO_IMAGE_PRESETS[1].url,
    galleryImagesText: '',
    badgeText: '',
    featured: true,
    active: true,
    stockBySize: { XS: 8, S: 15, M: 20, L: 14, XL: 8 } as Record<string, number>,
    colors: [
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 25 },
      { name: 'Blush Pink', hex: '#D9A7A7', stock: 20 },
    ] as ProductColor[],
    sizeChartNote: 'Ready-to-wear garment measurements in inches',
    sizeChart: STITCHED_PRET_CHART_PRESET as ProductSizeChartRow[],
  });

  // Dropshipper modals
  const [connectModalProvider, setConnectModalProvider] = useState<DropshipperProvider | null>(null);
  const [connectApiKey, setConnectApiKey] = useState('');
  const [connectMarkup, setConnectMarkup] = useState(135);

  const [newSupplierOpen, setNewSupplierOpen] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    region: 'All-Pakistan Express',
    specialty: 'Women Stitched & Unstitched Suites',
    apiEndpoint: 'https://api.supplier-sync.com/v2',
    apiKey: '',
    markupPercent: 130,
    shippingDays: '2–5 Business Days',
  });

  const [feedModalProvider, setFeedModalProvider] = useState<DropshipperProvider | null>(null);
  const [feedForm, setFeedForm] = useState({
    supplierSku: '',
    title: '',
    category: 'Stitched' as ProductCategory,
    subCategory: '3-Piece Stitched' as ProductSubCategory,
    gender: 'WOMEN' as ProductGender,
    supplierCost: 3400,
    fabric: 'Digital Embroidered Swiss Lawn',
    fit: '3-Piece Suite',
    image: STUDIO_IMAGE_PRESETS[1].url,
  });

  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const settingsDraftRef = useRef<StoreSettings>(settings);
  settingsDraftRef.current = settingsDraft;
  const lastSyncedSettingsJsonRef = useRef<string>(JSON.stringify(settings));
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    const incomingJson = JSON.stringify(settings);
    if (incomingJson === lastSyncedSettingsJsonRef.current) return;
    const isDraftClean =
      JSON.stringify(settingsDraftRef.current) === lastSyncedSettingsJsonRef.current;
    lastSyncedSettingsJsonRef.current = incomingJson;
    if (isDraftClean) {
      setSettingsDraft(settings);
    }
  }, [settings]);

  const persistCustomizerSettings = async (nextDraft: StoreSettings, msg: string) => {
    setSettingsDraft(nextDraft);
    setSavingSettings(true);
    try {
      await onUpdateSettings(nextDraft);
      lastSyncedSettingsJsonRef.current = JSON.stringify(nextDraft);
      notify(msg);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save storefront banners.');
    } finally {
      setSavingSettings(false);
    }
  };
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    provider: string;
    senderAddress: string;
    ownerEmail: string;
    supportEmail: string;
    diagnostic?: string;
    envChecks?: {
      hasOwnerEmail: boolean;
      hasSmtpUser: boolean;
      hasSmtpPass: boolean;
      hasSmtpHost: boolean;
      hasResendKey: boolean;
    };
  } | null>(null);
  const [emailPreview, setEmailPreview] = useState<{
    orderNumber: string;
    customerSubject: string;
    customerHtml: string;
    ownerSubject: string;
    ownerHtml: string;
    newsletterSubject: string;
    newsletterHtml: string;
  } | null>(null);
  const [previewMode, setPreviewMode] = useState<'customer' | 'owner' | 'newsletter'>('customer');
  const [testRecipientDraft, setTestRecipientDraft] = useState(
    settings.ownerEmail || 'avorclo252@gmail.com'
  );
  const [testEmailSending, setTestEmailSending] = useState(false);

  const notify = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const loadEmailDiagnostics = async () => {
    if (!ownerToken) return;
    try {
      const [st, prev] = await Promise.all([
        fetch('/api/owner/email-status', { headers: { Authorization: `Bearer ${ownerToken}` } }).then((r) =>
          r.ok ? r.json() : null
        ),
        fetch('/api/owner/email-preview', { headers: { Authorization: `Bearer ${ownerToken}` } }).then((r) =>
          r.ok ? r.json() : null
        ),
      ]);
      if (st) setEmailStatus(st);
      if (prev) setEmailPreview(prev);
    } catch {
      // Ignore transient preview errors
    }
  };

  useEffect(() => {
    if ((activeTab !== 'settings' && activeTab !== 'overview') || !ownerToken) return;
    void loadEmailDiagnostics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, ownerToken]);

  const handleSendTestEmail = async (mode: 'test' | 'sample_order' = 'test') => {
    try {
      setTestEmailSending(true);
      const target =
        testRecipientDraft.trim() || settingsDraft.ownerEmail || 'avorclo252@gmail.com';
      const res = await fetch('/api/owner/test-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ recipient: target, mode }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recipient?: string;
        ownerEmail?: string;
        error?: string;
      };
      if (data.ok) {
        notify(
          mode === 'sample_order'
            ? `Sample Customer Receipt & Owner Order Alert sent to ${data.recipient} and ${data.ownerEmail || 'avorclo252@gmail.com'}.`
            : `Live test email delivered to ${data.recipient}.`
        );
        void loadEmailDiagnostics();
      } else {
        setErrorMessage(
          data.error ||
            'Add SMTP_USER (avorclo252@gmail.com) and SMTP_PASS (16-char Google App Password) or RESEND_API_KEY in Secrets / Vercel Env to send live emails.'
        );
      }
    } catch {
      setErrorMessage('Unable to trigger test email.');
    } finally {
      setTestEmailSending(false);
    }
  };

  const [galleryUploading, setGalleryUploading] = useState(false);
  const [uploadsInFlight, setUploadsInFlight] = useState(0);
  const [productModalError, setProductModalError] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [feedModalError, setFeedModalError] = useState('');
  const [savingFeed, setSavingFeed] = useState(false);

  const MAX_IMAGE_BYTES = 100 * 1024 * 1024; // 100 MB
  const DIRECT_UPLOAD_THRESHOLD = 3.5 * 1024 * 1024; // Files > 3.5 MB stream in 2 MB chunks
  const IMAGE_EXT_REGEX = /\.(png|jpe?g|jfif|pjpeg|pjp|webp|avif|gif|svg|bmp|ico|cur|tiff?|heic|heif|apng)$/i;
  const VIDEO_EXT_REGEX = /\.(mp4|m4v|webm|mov|ogg|ogv)$/i;

  const uploadAsset = async (
    file: File,
    onProgress?: (pct: number) => void,
    onError?: (msg: string) => void
  ): Promise<string | null> => {
    const reportErr = (msg: string) => {
      setErrorMessage(msg);
      onError?.(msg);
    };

    if (file.size <= 0) {
      reportErr('Selected file appears empty.');
      return null;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reportErr('File must be 100 MB or smaller.');
      return null;
    }
    const looksLikeVideo = file.type.startsWith('video/') || VIDEO_EXT_REGEX.test(file.name);
    const looksLikeImage = file.type.startsWith('image/') || IMAGE_EXT_REGEX.test(file.name);
    if (!looksLikeImage && !looksLikeVideo) {
      reportErr(
        'Please select an image (PNG, JPG, WEBP, AVIF, GIF, SVG) or video (MP4, WEBM, MOV).'
      );
      return null;
    }

    setUploadsInFlight((c) => c + 1);
    try {
      const readResError = async (res: Response, fallback: string): Promise<string> => {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const j = (await res.json().catch(() => null)) as { error?: string } | null;
          if (j?.error) return j.error;
        }
        return `${fallback} (HTTP ${res.status})`;
      };

      // Optimize large raster photos client-side; skip compression for videos
      onProgress?.(15);
      const uploadFile = looksLikeVideo ? file : await optimizeImageForFastUpload(file);

      // Small/medium/optimized files upload in a single fast binary request
      if (uploadFile.size <= DIRECT_UPLOAD_THRESHOLD) {
        onProgress?.(45);
        const res = await fetch('/api/owner/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-File-Name': encodeURIComponent(uploadFile.name),
            'X-Mime-Type': uploadFile.type || 'application/octet-stream',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: uploadFile,
        });
        if (!res.ok) {
          reportErr(await readResError(res, 'Image upload failed'));
          return null;
        }
        const body = (await res.json()) as { url?: string };
        if (!body?.url) {
          reportErr('Image upload failed.');
          return null;
        }
        onProgress?.(100);
        notify(`Uploaded "${file.name}".`);
        return body.url;
      }

      // Larger uncompressible files (up to 100 MB) stream cleanly in 2 MB binary chunks
      const initRes = await fetch('/api/owner/upload/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({
          filename: uploadFile.name,
          mimeType: uploadFile.type || 'application/octet-stream',
          totalSize: uploadFile.size,
        }),
      });
      if (!initRes.ok) {
        reportErr(await readResError(initRes, 'Could not initialize upload'));
        return null;
      }
      const { uploadId, chunkSize } = (await initRes.json()) as {
        uploadId: string;
        chunkSize: number;
      };
      const step = chunkSize || 2 * 1024 * 1024;
      let offset = 0;

      while (offset < uploadFile.size) {
        const end = Math.min(offset + step, uploadFile.size);
        const slice = uploadFile.slice(offset, end);
        const chunkRes = await fetch(
          `/api/owner/upload/chunk?uploadId=${encodeURIComponent(uploadId)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'X-Upload-Id': uploadId,
              Authorization: `Bearer ${ownerToken}`,
            },
            body: slice,
          }
        );
        if (!chunkRes.ok) {
          reportErr(await readResError(chunkRes, 'Chunk upload failed'));
          return null;
        }
        offset = end;
        onProgress?.(Math.min(95, Math.round((offset / uploadFile.size) * 100)));
      }

      const completeRes = await fetch('/api/owner/upload/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify({ uploadId }),
      });
      if (!completeRes.ok) {
        reportErr(await readResError(completeRes, 'Could not finalize uploaded image'));
        return null;
      }
      const completeBody = (await completeRes.json()) as { url?: string };
      if (!completeBody?.url) {
        reportErr('Image upload failed.');
        return null;
      }
      onProgress?.(100);
      notify(`Uploaded "${file.name}".`);
      return completeBody.url;
    } catch {
      reportErr('Failed to upload image file.');
      return null;
    } finally {
      setUploadsInFlight((c) => Math.max(0, c - 1));
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setProductModalError('');
    setGalleryUploading(true);
    const results = await Promise.all(
      files.map((file) => uploadAsset(file, undefined, (msg) => setProductModalError(msg)))
    );
    const uploadedUrls = results.filter((url): url is string => Boolean(url));
    if (uploadedUrls.length > 0) {
      setProdForm((f) => {
        const existing = parseGalleryUrlList(f.galleryImagesText);
        return {
          ...f,
          galleryImagesText: [...existing, ...uploadedUrls].join('\n'),
        };
      });
    }
    setGalleryUploading(false);
    e.target.value = '';
  };

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const totalProfit = orders.reduce((s, o) => s + o.grossProfit, 0);
    const connectedSuppliers = dropshippers.filter((d) => d.status === 'connected').length;
    const activeProducts = products.filter((p) => p.active).length;
    const avgMargin =
      products.length > 0
        ? products.reduce((s, p) => s + calculateMargin(p.price, p.costPrice).marginPercent, 0) /
          products.length
        : 0;
    return {
      totalRevenue,
      totalProfit,
      connectedSuppliers,
      activeProducts,
      avgMargin: Number(avgMargin.toFixed(1)),
    };
  }, [orders, dropshippers, products]);

  const openNewProductModal = () => {
    setEditingProductId(null);
    setProductModalError('');
    setNewSizeLabel('');
    setProdForm({
      title: '',
      subtitle: '3-PIECE STITCHED | WOMEN',
      sku: `AVR-${Math.floor(1000 + Math.random() * 8999)}`,
      category: 'Stitched',
      subCategory: '3-Piece Stitched',
      gender: 'WOMEN',
      collection: 'AVOR Women',
      supplierName: 'AVOR Lahore Bridal & Pret Atelier',
      supplierSku: '',
      costPrice: 4800,
      price: 11900,
      compareAtPrice: 13900,
      fabric: 'Pure Raw Silk & Zari Organza Dupatta',
      fit: 'Tailored A-Line Stitched Silhouette',
      modelInfo: 'Model is 5\'6" wearing size S',
      careInstructionsText: 'Dry clean recommended for hand-embellished panels\nSteam press inside out on low heat',
      description:
        'Three-piece embroidered women\'s ensemble crafted for graceful drape and breathable all-season comfort.',
      image: STUDIO_IMAGE_PRESETS[1].url,
      galleryImagesText: '',
      badgeText: 'New Arrival',
      featured: true,
      active: true,
      stockBySize: { XS: 8, S: 15, M: 20, L: 14, XL: 8 },
      colors: [
        { name: 'Ivory Cream', hex: '#F9F7F3', stock: 25 },
        { name: 'Blush Pink', hex: '#D9A7A7', stock: 20 },
      ],
      sizeChartNote: 'Ready-to-wear garment measurements in inches',
      sizeChart: STITCHED_PRET_CHART_PRESET.map((r) => ({ ...r })),
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProductId(product.id);
    setProductModalError('');
    setNewSizeLabel('');
    setProdForm({
      title: product.title,
      subtitle: product.subtitle,
      sku: product.sku,
      category: product.category,
      subCategory: product.subCategory || '3-Piece Stitched',
      gender: product.gender || 'WOMEN',
      collection: product.collection,
      supplierName: product.supplierName || 'AVOR Lahore Bridal & Pret Atelier',
      supplierSku: product.supplierSku || '',
      costPrice: product.costPrice,
      price: product.price,
      compareAtPrice: product.compareAtPrice || 0,
      fabric: product.fabric,
      fit: product.fit,
      modelInfo: product.modelInfo || 'Model is 5\'6" wearing size S',
      careInstructionsText: (product.careInstructions || []).join('\n'),
      description: product.description,
      image: product.image,
      galleryImagesText: (product.galleryImages || []).join('\n'),
      badgeText: product.badgeText || '',
      featured: product.featured ?? true,
      active: product.active,
      stockBySize: { ...product.stockBySize },
      colors:
        Array.isArray(product.colors) && product.colors.length > 0
          ? product.colors.map((c) => ({ ...c }))
          : [{ name: 'Ivory Cream', hex: '#F9F7F3', stock: 20 }],
      sizeChartNote: product.sizeChartNote || 'Ready-to-wear garment measurements in inches',
      sizeChart:
        Array.isArray(product.sizeChart) && product.sizeChart.length > 0
          ? product.sizeChart.map((r) => ({ ...r }))
          : [],
    });
    setProductModalOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductModalError('');
    if (uploadsInFlight > 0 || galleryUploading) {
      setProductModalError('Please wait for your image upload to finish before saving.');
      return;
    }
    if (!prodForm.title.trim()) {
      setProductModalError('Product title is required.');
      return;
    }
    if (!Number.isFinite(Number(prodForm.price)) || Number(prodForm.price) <= 0) {
      setProductModalError('Valid retail price greater than 0 is required.');
      return;
    }
    const galleryImages = parseGalleryUrlList(prodForm.galleryImagesText);

    const sizes = Object.keys(prodForm.stockBySize);
    if (sizes.length === 0) {
      setProductModalError('Add at least one size before publishing.');
      return;
    }

    const careInstructions = prodForm.careInstructionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const colors = prodForm.colors
      .map((c) => ({
        name: c.name.trim(),
        hex: c.hex.trim() || '#8B6F63',
        stock: Math.max(0, Number(c.stock) || 0),
      }))
      .filter((c) => c.name.length > 0);

    const sizeChart = prodForm.sizeChart
      .map((row) => ({
        size: row.size.trim(),
        chest: row.chest?.trim() || undefined,
        length: row.length?.trim() || undefined,
        shoulder: row.shoulder?.trim() || undefined,
        waist: row.waist?.trim() || undefined,
        hip: row.hip?.trim() || undefined,
        sleeve: row.sleeve?.trim() || undefined,
        footLength: row.footLength?.trim() || undefined,
        shirtCut: row.shirtCut?.trim() || undefined,
        trouserCut: row.trouserCut?.trim() || undefined,
        dupattaCut: row.dupattaCut?.trim() || undefined,
      }))
      .filter((row) => row.size.length > 0);

    setSavingProduct(true);
    try {
      await onSaveProduct({
        id: editingProductId || undefined,
        title: prodForm.title.trim().toUpperCase(),
        subtitle: prodForm.subtitle.trim(),
        sku: prodForm.sku.trim(),
        category: prodForm.category,
        subCategory: prodForm.subCategory,
        gender: prodForm.gender,
        collection: prodForm.collection.trim(),
        supplierName: prodForm.supplierName.trim() || 'AVOR Lahore Bridal & Pret Atelier',
        supplierSku: prodForm.supplierSku.trim() || undefined,
        costPrice: Math.max(0, Number(prodForm.costPrice) || 0),
        price: Number(prodForm.price),
        compareAtPrice:
          prodForm.compareAtPrice > prodForm.price ? Number(prodForm.compareAtPrice) : undefined,
        fabric: prodForm.fabric.trim(),
        fit: prodForm.fit.trim(),
        modelInfo: prodForm.modelInfo.trim(),
        careInstructions:
          careInstructions.length > 0
            ? careInstructions
            : ['Dry clean recommended for hand-embellished panels'],
        description: prodForm.description.trim(),
        image: prodForm.image.trim(),
        galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
        badgeText: prodForm.badgeText.trim() || undefined,
        featured: prodForm.featured,
        active: prodForm.active,
        sizes,
        stockBySize: prodForm.stockBySize,
        colors: colors.length > 0 ? colors : [{ name: 'Ivory Cream', hex: '#F9F7F3', stock: 20 }],
        sizeChart,
        sizeChartNote: prodForm.sizeChartNote.trim() || undefined,
      });
      setProductModalOpen(false);
      notify(
        editingProductId
          ? 'Product details, inventory & size chart updated.'
          : 'New product published live to AVOR storefront.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save product.';
      setProductModalError(msg);
      setErrorMessage(msg);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDownloadGuide = () => {
    downloadAvorOwnerGuidePdf(settingsDraft);
    notify('Downloaded AVOR-Owner-User-Guide.pdf.');
  };

  const handleExportSubscribersCsv = () => {
    const csv = ['email', ...newsletterSubscribers].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'avor-newsletter-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCatalogCsv = () => {
    const esc = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'SKU',
      'Title',
      'Department',
      'SubCategory',
      'Gender',
      'CostPrice_PKR',
      'RetailPrice_PKR',
      'TotalStock',
      'Sizes',
      'Colors',
      'Supplier',
      'ImageURL',
    ];
    const rows = products.map((p) => {
      const stock = Object.values(p.stockBySize || {}).reduce((a, b) => a + b, 0);
      return [
        p.sku,
        p.title,
        p.category,
        p.subCategory || '',
        p.gender || 'WOMEN',
        p.costPrice,
        p.price,
        stock,
        p.sizes.join(' | '),
        p.colors.map((c) => c.name).join(' | '),
        p.supplierName || 'AVOR Atelier Direct',
        p.image,
      ]
        .map(esc)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'avor-catalog-daraz-shopify.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported AVOR catalog CSV (Daraz / Shopify compatible).');
  };

  const formMargin = calculateMargin(prodForm.price, prodForm.costPrice);

  const navItems: { id: OwnerTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'customizer', label: 'Website Customizer', icon: Paintbrush },
    { id: 'products', label: 'Products & Pricing', icon: Package },
    { id: 'dropshippers', label: 'Alibaba · Daraz · Sync', icon: Link2 },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'settings', label: 'Store & Email', icon: Settings },
  ];

  const sectionImageFields: { key: keyof SectionImages; label: string }[] = [
    { key: 'focusBanner', label: 'Stitched Pret & Formals Campaign Split Banner' },
    { key: 'moodKnits', label: 'Editorial Duo Left Card (Unstitched Lawn Showcase)' },
    { key: 'footwearBanner', label: 'Editorial Duo Right Card (Organza & Shawls Showcase)' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white text-black flex flex-col lg:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-black/10 shrink-0 flex flex-col justify-between">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-black/60">
              Private Owner Studio
            </p>
            <Lock className="w-3.5 h-3.5 text-[#8B6F63]" />
          </div>
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-black text-white'
                      : 'text-black/70 hover:bg-black/5 hover:text-black'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-black/10 space-y-2">
          <button
            type="button"
            onClick={handleDownloadGuide}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#8B6F63] text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Owner User Guide (PDF)</span>
          </button>
          <button
            type="button"
            onClick={onExitOwner}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Live Storefront</span>
          </button>
          <button
            type="button"
            onClick={onLockOwner}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-black/60 hover:text-red-700 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Studio</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 bg-white">
        <div className="bg-white border-b border-black/10 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-black/60">
              AVOR Studio / <span className="text-black font-medium capitalize">{activeTab}</span>
            </p>
            <h1 className="text-lg font-semibold text-black">
              {activeTab === 'overview' && 'Executive Store Overview & Backend Handover'}
              {activeTab === 'customizer' && 'Website Banners, Images & Theme Customizer'}
              {activeTab === 'products' && 'Catalog, Size Charts, Inventory & Pricing'}
              {activeTab === 'dropshippers' && 'Alibaba.com, Daraz.pk & Dropshipper Network'}
              {activeTab === 'orders' && 'All-Pakistan & Global Orders Fulfillment'}
              {activeTab === 'settings' && 'Currency, Shipping & Email Integration'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadGuide}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#8B6F63] text-[#8B6F63] text-xs font-semibold hover:bg-[#8B6F63] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download Guide PDF</span>
            </button>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
            <button
              type="button"
              onClick={onExitOwner}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-black/20 text-xs font-semibold text-black whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Storefront</span>
            </button>
          </div>
        </div>

        <div className="p-6 max-w-6xl space-y-6">
          {statusMessage && (
            <div className="p-3.5 bg-[#8B6F63]/10 border border-[#8B6F63]/30 text-xs font-medium text-[#8B6F63] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
          {errorMessage && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {errorMessage}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-black/15 p-5">
                  <p className="text-xs text-black/60 mb-1">Total Store Revenue</p>
                  <p className="text-2xl font-bold text-black tabular-nums">
                    {formatMoney(metrics.totalRevenue, settings.currencySymbol, settings.currencyCode)}
                  </p>
                  <p className="text-xs text-[#8B6F63] mt-2 tabular-nums">
                    Across {orders.length} verified orders
                  </p>
                </div>

                <div className="bg-white border border-black/15 p-5">
                  <p className="text-xs text-black/60 mb-1">Net Gross Profit</p>
                  <p className="text-2xl font-bold text-[#8B6F63] tabular-nums">
                    {formatMoney(metrics.totalProfit, settings.currencySymbol, settings.currencyCode)}
                  </p>
                  <p className="text-xs text-black/60 mt-2 tabular-nums">
                    Avg catalog margin {metrics.avgMargin}%
                  </p>
                </div>

                <div className="bg-white border border-black/15 p-5">
                  <p className="text-xs text-black/60 mb-1">Live Catalog SKUs</p>
                  <p className="text-2xl font-bold text-black tabular-nums">
                    {metrics.activeProducts}
                  </p>
                  <p className="text-xs text-black/60 mt-2 tabular-nums">
                    {products.length} total pieces configured
                  </p>
                </div>

                <div className="bg-white border border-black/15 p-5">
                  <p className="text-xs text-black/60 mb-1">Connected Dropshippers</p>
                  <p className="text-2xl font-bold text-black tabular-nums">
                    {metrics.connectedSuppliers} / {dropshippers.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dropshippers')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B6F63] hover:underline mt-2 cursor-pointer"
                  >
                    <span>Manage supplier feeds</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Executive Backend Handover & Quick Access Card */}
              <div className="bg-black text-white p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#D9A7A7] font-semibold mb-1">
                      AVOR OWNER HANDOVER CENTER
                    </p>
                    <h2 className="text-base sm:text-lg font-semibold">
                      Your Private Backend Access &amp; Store Control Hub
                    </h2>
                    <p className="text-xs text-white/75 mt-1 max-w-2xl leading-relaxed">
                      Customers never see these controls. Bookmark your private backend URL below to edit banners, manage products &amp; size charts, sync Alibaba.com / Daraz.pk, and verify live inbox alerts ({settings.ownerEmail || 'avorclo252@gmail.com'}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadGuide}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8B6F63] text-white text-xs font-semibold uppercase tracking-wider hover:bg-white hover:text-black transition-colors cursor-pointer shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Handover PDF</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white/[0.08] p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/55 mb-1">
                        Private Backend URL
                      </p>
                      <p className="font-mono text-white truncate">
                        {typeof window !== 'undefined' ? `${window.location.origin}/owner` : '/owner'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const url =
                          typeof window !== 'undefined'
                            ? `${window.location.origin}/owner`
                            : '/owner';
                        void navigator.clipboard?.writeText(url);
                        setCopiedBackendUrl(true);
                        setTimeout(() => setCopiedBackendUrl(false), 2000);
                      }}
                      className="px-2.5 py-1.5 bg-white text-black text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-[#8B6F63] hover:text-white transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedBackendUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedBackendUrl ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  <div className="bg-white/[0.08] p-4">
                    <p className="text-[10px] uppercase tracking-wider text-white/55 mb-1">
                      Registered Owner Email
                    </p>
                    <p className="font-mono text-white truncate">
                      {settings.ownerEmail || 'avorclo252@gmail.com'}
                    </p>
                    <p className="text-[11px] text-white/60 mt-0.5">
                      Order &amp; concierge alerts route here
                    </p>
                  </div>

                  <div className="bg-white/[0.08] p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-white/55 mb-1">
                        Email Inbox Delivery
                      </p>
                      <p
                        className={`font-semibold ${
                          emailStatus?.configured ? 'text-[#D9A7A7]' : 'text-amber-300'
                        }`}
                      >
                        {emailStatus?.configured
                          ? `Live Active (${emailStatus.provider.replace('_', ' ')})`
                          : 'Needs SMTP / Resend Key'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="px-3 py-1.5 bg-white text-black text-[11px] font-semibold hover:bg-[#8B6F63] hover:text-white transition-colors shrink-0 cursor-pointer"
                    >
                      Setup Email
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('customizer')}
                    className="p-3 bg-white/[0.06] hover:bg-[#8B6F63] text-left transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-white">Banners &amp; Hero</p>
                    <p className="text-[11px] text-white/65 mt-0.5">Change slides &amp; photos</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="p-3 bg-white/[0.06] hover:bg-[#8B6F63] text-left transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-white">Products &amp; Sizes</p>
                    <p className="text-[11px] text-white/65 mt-0.5">Add items &amp; size charts</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dropshippers')}
                    className="p-3 bg-white/[0.06] hover:bg-[#8B6F63] text-left transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-white">Alibaba &amp; Daraz</p>
                    <p className="text-[11px] text-white/65 mt-0.5">Sync &amp; import SKUs</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="p-3 bg-white/[0.06] hover:bg-[#8B6F63] text-left transition-colors cursor-pointer"
                  >
                    <p className="font-semibold text-white">Orders, COD &amp; Bank</p>
                    <p className="text-[11px] text-white/65 mt-0.5">All-Pakistan &amp; IBAN dispatch</p>
                  </button>
                </div>
              </div>

              {/* Recent Orders Summary */}
              <div className="bg-white border border-black/15">
                <div className="px-5 py-4 border-b border-black/10 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-black">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-medium text-[#8B6F63] hover:underline cursor-pointer"
                  >
                    View all orders
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-black/10 text-black/60 bg-white">
                        <th className="py-3 px-5 font-medium">Order #</th>
                        <th className="py-3 px-4 font-medium">Customer</th>
                        <th className="py-3 px-4 font-medium">Payment</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium text-right">Total</th>
                        <th className="py-3 px-5 font-medium text-right">Net Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-black/[0.02]">
                          <td className="py-3 px-5 font-mono font-semibold text-black">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-black">{order.customer.fullName}</p>
                            <p className="text-black/60">{order.customer.city}</p>
                          </td>
                          <td className="py-3 px-4 uppercase">
                            {order.paymentMethod === 'bank_transfer'
                              ? 'Bank Transfer'
                              : order.paymentMethod}
                          </td>
                          <td className="py-3 px-4 capitalize text-[#8B6F63] font-medium">
                            {order.fulfillmentStatus.replace(/_/g, ' ')}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold">
                            {formatMoney(order.total, settings.currencySymbol, settings.currencyCode)}
                          </td>
                          <td className="py-3 px-5 text-right font-semibold text-[#8B6F63]">
                            {formatMoney(order.grossProfit, settings.currencySymbol, settings.currencyCode)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WEBSITE CUSTOMIZER */}
          {activeTab === 'customizer' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await persistCustomizerSettings(
                  settingsDraft,
                  'Storefront banners, images & theme published live.'
                );
              }}
              className="space-y-6 max-w-5xl"
            >
              {/* Sticky Top Publish Bar */}
              <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border border-black/15 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-black">
                    {JSON.stringify(settingsDraft) !== JSON.stringify(settings)
                      ? 'Unpublished Text / Layout Changes Ready'
                      : 'Website Banners & Theme Live'}
                  </p>
                  <p className="text-[11px] text-black/60">
                    Uploaded banner images auto-save live immediately. Click Publish after changing headlines or toggles.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 ${
                    savingSettings
                      ? 'bg-black/60 text-white cursor-wait'
                      : JSON.stringify(settingsDraft) !== JSON.stringify(settings)
                      ? 'bg-[#8B6F63] text-white hover:bg-black cursor-pointer'
                      : 'bg-black text-white hover:bg-[#8B6F63] cursor-pointer'
                  }`}
                >
                  {savingSettings ? 'Publishing...' : 'Publish Customizations Live'}
                </button>
              </div>

              {/* Brand Accent Palette & Announcement Bar */}
              <div className="bg-white border border-black/15 p-6 space-y-5">
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Top Announcement Bar &amp; Women&apos;s Atelier Accent Palette
                  </h2>
                  <p className="text-xs text-black/60">
                    Ivory Cream canvas paired with Espresso Ink typography, Taupe Brown, Blush Pink, and Champagne Beige accents.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {[
                    { hex: '#8B6F63' as const, label: 'Taupe Brown (Signature)' },
                    { hex: '#3A2C26' as const, label: 'Espresso Ink' },
                    { hex: '#D9A7A7' as const, label: 'Blush Pink' },
                    { hex: '#D7C2A8' as const, label: 'Champagne Beige' },
                  ].map((swatch) => {
                    const active = settingsDraft.accentColor === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() =>
                          setSettingsDraft((s) => ({ ...s, accentColor: swatch.hex }))
                        }
                        className={`flex items-center gap-2.5 px-4 py-2.5 border text-xs font-semibold cursor-pointer ${
                          active ? 'border-[#3A2C26] bg-[#3A2C26] text-[#F9F7F3]' : 'border-black/20 bg-white text-black'
                        }`}
                      >
                        <span
                          className="w-4 h-4 border border-black/20"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span>{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-black/10">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-black/75 mb-1">
                      Top Announcement Strip Copy
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.announcementText}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, announcementText: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-black/25"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-black/75 mb-1">
                      Hero Eyebrow Tag
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.heroEyebrow}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, heroEyebrow: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-xs border border-black/25"
                    />
                  </div>
                </div>
              </div>

              {/* Hero Campaign Slides */}
              <div className="bg-white border border-black/15 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-black">
                      Hero Campaign Slides ({settingsDraft.heroSlides.length})
                    </h2>
                    <p className="text-xs text-black/60">
                      Upload or select full-bleed hero banners, headlines, and buttons. Uploaded images save live right away.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft((s) => ({
                        ...s,
                        heroSlides: [
                          ...s.heroSlides,
                          {
                            id: `slide_${Date.now()}`,
                            title: 'Festive Silk & Lawn Edit',
                            subtitle: 'Curated Pakistani stitched suits and 3-piece unstitched suites.',
                            ctaLabel: 'Explore Drop',
                            image: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
                            targetFilter: 'All',
                          },
                        ],
                      }))
                    }
                    className="px-3 py-1.5 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] cursor-pointer"
                  >
                    + Add Slide
                  </button>
                </div>

                <div className="space-y-4">
                  {settingsDraft.heroSlides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="p-4 bg-white border border-black/15 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-black">Slide #{idx + 1}</p>
                        {settingsDraft.heroSlides.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSettingsDraft((s) => ({
                                ...s,
                                heroSlides: s.heroSlides.filter((_, i) => i !== idx),
                              }))
                            }
                            className="text-xs text-red-600 hover:underline cursor-pointer"
                          >
                            Remove Slide
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-black/75 mb-1">
                            Campaign Headline
                          </label>
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setSettingsDraft((s) => ({ ...s, heroSlides: next }));
                            }}
                            className="w-full px-3 py-2 text-xs bg-white border border-black/25"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-black/75 mb-1">
                            Subtitle Copy
                          </label>
                          <input
                            type="text"
                            value={slide.subtitle}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...next[idx], subtitle: e.target.value };
                              setSettingsDraft((s) => ({ ...s, heroSlides: next }));
                            }}
                            className="w-full px-3 py-2 text-xs bg-white border border-black/25"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-black/75 mb-1">
                            CTA Button Label
                          </label>
                          <input
                            type="text"
                            value={slide.ctaLabel}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...next[idx], ctaLabel: e.target.value };
                              setSettingsDraft((s) => ({ ...s, heroSlides: next }));
                            }}
                            className="w-full px-3 py-2 text-xs bg-white border border-black/25"
                          />
                        </div>
                      </div>

                      <ImageAssetField
                        label="Hero Banner Image (Fallback Poster)"
                        value={slide.image}
                        onUploadFile={uploadAsset}
                        onChange={(url) => {
                          const next = [...settingsDraft.heroSlides];
                          next[idx] = { ...next[idx], image: url };
                          setSettingsDraft((s) => ({ ...s, heroSlides: next }));
                        }}
                        onCommittedUrl={async (url) => {
                          const current = settingsDraftRef.current;
                          const nextSlides = [...current.heroSlides];
                          nextSlides[idx] = { ...nextSlides[idx], image: url };
                          await persistCustomizerSettings(
                            { ...current, heroSlides: nextSlides },
                            `Hero Slide #${idx + 1} banner updated live on storefront.`
                          );
                        }}
                      />

                      <div className="space-y-1.5 pt-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block text-[11px] font-medium text-black/65">
                            Hero Background Video (Optional · MP4 / WEBM / MOV, up to 100 MB)
                          </label>
                          {slide.videoUrl && (
                            <button
                              type="button"
                              onClick={async () => {
                                const current = settingsDraftRef.current;
                                const nextSlides = [...current.heroSlides];
                                nextSlides[idx] = { ...nextSlides[idx], videoUrl: '' };
                                setSettingsDraft((s) => ({ ...s, heroSlides: nextSlides }));
                                await persistCustomizerSettings(
                                  { ...current, heroSlides: nextSlides },
                                  `Hero Slide #${idx + 1} video removed.`
                                );
                              }}
                              className="text-[11px] text-red-600 hover:underline cursor-pointer"
                            >
                              Remove Video
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={slide.videoUrl || ''}
                            onChange={(e) => {
                              const next = [...settingsDraft.heroSlides];
                              next[idx] = { ...next[idx], videoUrl: e.target.value };
                              setSettingsDraft((s) => ({ ...s, heroSlides: next }));
                            }}
                            onBlur={async () => {
                              const current = settingsDraftRef.current;
                              await persistCustomizerSettings(
                                current,
                                `Hero Slide #${idx + 1} video updated.`
                              );
                            }}
                            placeholder="Paste https:// video URL or upload MP4 / WEBM / MOV"
                            className="flex-1 min-w-[200px] px-2.5 py-1.5 text-[11px] font-mono bg-white border border-black/20 text-black"
                          />
                          <label className="inline-flex items-center gap-1 px-3 py-1.5 bg-black text-white text-[11px] font-semibold hover:bg-[#8B6F63] cursor-pointer shrink-0">
                            <Upload className="w-3 h-3" />
                            <span>Upload Video</span>
                            <input
                              type="file"
                              accept={ALL_VIDEO_ACCEPT}
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                const url = await uploadAsset(file);
                                if (!url) return;
                                const current = settingsDraftRef.current;
                                const nextSlides = [...current.heroSlides];
                                nextSlides[idx] = { ...nextSlides[idx], videoUrl: url };
                                setSettingsDraft((s) => ({ ...s, heroSlides: nextSlides }));
                                await persistCustomizerSettings(
                                  { ...current, heroSlides: nextSlides },
                                  `Hero Slide #${idx + 1} video uploaded live on storefront.`
                                );
                              }}
                            />
                          </label>
                        </div>
                        {slide.videoUrl && (
                          <video
                            src={slide.videoUrl}
                            poster={slide.image}
                            muted
                            loop
                            autoPlay
                            playsInline
                            className="w-full max-w-sm h-28 object-cover bg-black/5 mt-1"
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6-Card Top Category Strip Visuals */}
              <div className="bg-white border border-black/15 p-6 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Top 6-Card Category Strip Visuals
                  </h2>
                  <p className="text-xs text-black/60">
                    Update labels and photos on the 6 category tiles directly below the hero banner.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(settingsDraft.categoryStripItems || []).map((item, idx) => (
                    <div
                      key={`${item.subCategory}-${idx}`}
                      className="p-3.5 bg-white border border-black/15 space-y-2.5"
                    >
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const next = [...(settingsDraft.categoryStripItems || [])];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setSettingsDraft((s) => ({ ...s, categoryStripItems: next }));
                        }}
                        aria-label={`Category card ${idx + 1} label`}
                        className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-black/25"
                      />
                      <ImageAssetField
                        label={`Tile Image (${item.subCategory})`}
                        value={item.image}
                        onUploadFile={uploadAsset}
                        onChange={(url) => {
                          const next = [...(settingsDraft.categoryStripItems || [])];
                          next[idx] = { ...next[idx], image: url };
                          setSettingsDraft((s) => ({ ...s, categoryStripItems: next }));
                        }}
                        onCommittedUrl={async (url) => {
                          const current = settingsDraftRef.current;
                          const nextItems = [...(current.categoryStripItems || [])];
                          nextItems[idx] = { ...nextItems[idx], image: url };
                          await persistCustomizerSettings(
                            { ...current, categoryStripItems: nextItems },
                            `Updated "${nextItems[idx].label}" category photo live on storefront.`
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Editorial Banners & Section Visibility */}
              <div className="bg-white border border-black/15 p-6 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Homepage Editorial Showcase Images
                  </h2>
                  <p className="text-xs text-black/60">
                    Change the live campaign split banner and bottom lookbook duo photos shown on the homepage.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sectionImageFields.map(({ key, label }) => (
                    <div key={key} className="p-3.5 bg-white border border-black/15">
                      <ImageAssetField
                        label={label}
                        value={settingsDraft.sectionImages[key]}
                        onUploadFile={uploadAsset}
                        onChange={(url) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            sectionImages: { ...s.sectionImages, [key]: url },
                          }))
                        }
                        onCommittedUrl={async (url) => {
                          const current = settingsDraftRef.current;
                          await persistCustomizerSettings(
                            {
                              ...current,
                              sectionImages: { ...current.sectionImages, [key]: url },
                            },
                            `Updated "${label}" live on storefront.`
                          );
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-black/10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.announcementEnabled}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, announcementEnabled: e.target.checked }))
                      }
                      className="accent-[#8B6F63]"
                    />
                    <span className="font-medium text-black">Show Top Announcement Bar</span>
                  </label>
                  <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.sectionVisibility.categoryStrip}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          sectionVisibility: {
                            ...s.sectionVisibility,
                            categoryStrip: e.target.checked,
                          },
                        }))
                      }
                      className="accent-[#8B6F63]"
                    />
                    <span className="font-medium text-black">Show 6-Card Category Strip</span>
                  </label>
                  <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.sectionVisibility.newsletter}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          sectionVisibility: {
                            ...s.sectionVisibility,
                            newsletter: e.target.checked,
                          },
                        }))
                      }
                      className="accent-[#8B6F63]"
                    />
                    <span className="font-medium text-black">Show Newsletter Signup Bar</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-7 py-3 bg-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#8B6F63] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {savingSettings ? 'Publishing...' : 'Publish Customizations Live'}
              </button>
            </form>
          )}

          {/* TAB 3: PRODUCTS & PRICING */}
          {activeTab === 'products' && (
            <div className="bg-white border border-black/15">
              <div className="px-5 py-4 border-b border-black/10 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Storefront Catalog, Size Charts, Inventory &amp; Margins ({products.length})
                  </h2>
                  <p className="text-xs text-black/60">
                    Manage photos, gallery angles, per-size stock, size charts, colors, descriptions, care notes, and pricing.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewProductModal}
                  className="px-3.5 py-2 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] cursor-pointer"
                >
                  + New Piece
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-black/10 text-black/60 bg-white">
                      <th className="py-3 px-5 font-medium">Product</th>
                      <th className="py-3 px-3 font-medium">Category</th>
                      <th className="py-3 px-3 font-medium">Size Chart</th>
                      <th className="py-3 px-3 font-medium text-right">Cost</th>
                      <th className="py-3 px-3 font-medium text-right">Retail Price</th>
                      <th className="py-3 px-3 font-medium text-right">Margin</th>
                      <th className="py-3 px-3 font-medium text-right">Stock</th>
                      <th className="py-3 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {products.map((product) => {
                      const m = calculateMargin(product.price, product.costPrice);
                      const totalStock = Object.values(product.stockBySize).reduce((a, b) => a + b, 0);
                      return (
                        <tr key={product.id} className="hover:bg-black/[0.02]">
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-12 bg-white border border-black/15 shrink-0 overflow-hidden">
                                <StudioProductMedia
                                  src={product.image}
                                  alt={product.title}
                                  variant="thumb"
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-black">
                                  {product.title}
                                  {!product.active && (
                                    <span className="ml-2 text-[10px] font-medium uppercase tracking-wider text-black/45">
                                      (Hidden)
                                    </span>
                                  )}
                                </p>
                                <p className="font-mono text-[11px] text-black/60">
                                  {product.sku} · {product.subCategory || product.category}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-black/75">{product.category}</td>
                          <td className="py-3 px-3 text-black/75">
                            {product.sizeChart && product.sizeChart.length > 0 ? (
                              <span className="text-[#8B6F63] font-semibold">
                                {product.sizeChart.length} rows
                              </span>
                            ) : (
                              <span className="text-black/45">Not set</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right text-black/60">
                            {formatMoney(product.costPrice, settings.currencySymbol, settings.currencyCode)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-black">
                            {formatMoney(product.price, settings.currencySymbol, settings.currencyCode)}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-[#8B6F63]">
                            {m.marginPercent}%
                          </td>
                          <td className="py-3 px-3 text-right">{totalStock}</td>
                          <td className="py-3 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(product)}
                                aria-label={`Edit ${product.title}`}
                                className="p-1.5 border border-black/20 text-black hover:border-black cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteProduct(product.id);
                                  notify(`Removed ${product.title} from catalog.`);
                                }}
                                aria-label={`Delete ${product.title}`}
                                className="p-1.5 border border-black/20 text-black/70 hover:text-red-600 hover:border-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: ALIBABA · DARAZ · MARKETPLACE & DROPSHIPPER SYNC */}
          {activeTab === 'dropshippers' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-black/15 p-5">
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Alibaba.com, Daraz.pk &amp; Dropshipping Integrations
                  </h2>
                  <p className="text-xs text-black/60">
                    Connect Alibaba Wholesale, Daraz.pk Seller Center, CJ Dropshipping, Spocket, or Pakistan National Express Hub. Link custom SKUs, apply automatic markup, and export Daraz/Shopify CSVs.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportCatalogCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Catalog CSV (Daraz / Shopify)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewSupplierOpen(true)}
                    className="px-4 py-2 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] cursor-pointer"
                  >
                    + Connect Custom Supplier
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {dropshippers.map((provider) => {
                  const isConnected = provider.status === 'connected';
                  return (
                    <div key={provider.id} className="bg-white border border-black/15">
                      <div className="p-5 border-b border-black/15 flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <Globe className="w-4 h-4 text-[#8B6F63]" />
                            <h3 className="text-base font-semibold text-black">
                              {provider.name}
                            </h3>
                            <span
                              className={`text-xs font-semibold ${
                                isConnected ? 'text-[#8B6F63]' : 'text-black/60'
                              }`}
                            >
                              · {isConnected ? 'Connected' : 'Disconnected'}
                            </span>
                          </div>
                          <p className="text-xs text-black/75">
                            {provider.region} · {provider.specialty} · Delivery: {provider.shippingDays}
                          </p>
                          {isConnected && provider.apiKeyMasked && (
                            <p className="text-[11px] font-mono text-black/60 mt-1">
                              API Key: {provider.apiKeyMasked} · Auto Markup: +{provider.markupPercent}%
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {onAddFeedItemToDropshipper && (
                            <button
                              type="button"
                              onClick={() => {
                                setFeedModalProvider(provider);
                                setFeedForm({
                                  supplierSku: `${provider.id.replace('ds_', '').toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
                                  title: '',
                                  category: 'Stitched',
                                  subCategory: '3-Piece Stitched',
                                  gender: 'WOMEN',
                                  supplierCost: 3400,
                                  fabric: 'Digital Embroidered Swiss Lawn',
                                  fit: '3-Piece Suite',
                                  image: STUDIO_IMAGE_PRESETS[1].url,
                                });
                              }}
                              className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#8B6F63] text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Link SKU</span>
                            </button>
                          )}
                          {isConnected ? (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onUpdateDropshipper(provider.id, { syncNow: true });
                                  notify(`Inventory synced with ${provider.name}.`);
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-black/25 text-xs font-semibold text-black hover:border-black cursor-pointer"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Sync Feed</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setConnectModalProvider(provider);
                                  setConnectApiKey('');
                                  setConnectMarkup(provider.markupPercent);
                                }}
                                className="px-3.5 py-2 border border-black/25 text-xs font-semibold text-black hover:border-black cursor-pointer"
                              >
                                API &amp; Markup
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onUpdateDropshipper(provider.id, { status: 'disconnected' });
                                  notify(`Disconnected ${provider.name}.`);
                                }}
                                className="px-3.5 py-2 border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                Disconnect
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setConnectModalProvider(provider);
                                setConnectApiKey('');
                                setConnectMarkup(provider.markupPercent);
                              }}
                              className="px-4 py-2 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] cursor-pointer"
                            >
                              Connect Supplier
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="p-5 bg-white">
                        <p className="text-xs font-semibold text-black mb-3">
                          Supplier Wholesale Feed ({provider.catalogFeed.length} available pieces)
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {provider.catalogFeed.map((item) => {
                            const alreadyImported = products.some(
                              (p) => p.supplierSku === item.supplierSku
                            );
                            const calculatedRetail = applyMarkupRule(
                              item.supplierCost,
                              provider.markupPercent,
                              settings.currencyCode
                            );
                            const estProfit = calculatedRetail - item.supplierCost;
                            return (
                              <div
                                key={item.supplierSku}
                                className="bg-white border border-black/15 p-4 flex gap-4 items-center"
                              >
                                <div className="w-16 h-20 bg-white border border-black/15 shrink-0 overflow-hidden">
                                  <StudioProductMedia
                                    src={item.image}
                                    alt={item.title}
                                    variant="thumb"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-black truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-[11px] font-mono text-black/60 mb-2">
                                    {item.supplierSku} · {item.category}
                                  </p>
                                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] tabular-nums mb-3">
                                    <span>
                                      Cost:{' '}
                                      <strong>
                                        {formatMoney(
                                          item.supplierCost,
                                          settings.currencySymbol,
                                          settings.currencyCode
                                        )}
                                      </strong>
                                    </span>
                                    <span>
                                      Retail ({provider.markupPercent}%):{' '}
                                      <strong>
                                        {formatMoney(
                                          calculatedRetail,
                                          settings.currencySymbol,
                                          settings.currencyCode
                                        )}
                                      </strong>
                                    </span>
                                    <span className="text-[#8B6F63] font-semibold">
                                      +{formatMoney(
                                        estProfit,
                                        settings.currencySymbol,
                                        settings.currencyCode
                                      )}{' '}
                                      profit
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!isConnected || alreadyImported}
                                    onClick={async () => {
                                      await onImportFromDropshipper(
                                        provider.id,
                                        item.supplierSku,
                                        calculatedRetail
                                      );
                                      notify(`Imported "${item.title}" to your AVOR Storefront.`);
                                    }}
                                    className={`px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                      alreadyImported
                                        ? 'bg-black/[0.04] text-[#8B6F63] border border-[#8B6F63]/30 cursor-default'
                                        : !isConnected
                                        ? 'bg-black/10 text-black/45 cursor-not-allowed'
                                        : 'bg-black text-white hover:bg-[#8B6F63] cursor-pointer'
                                    }`}
                                  >
                                    {alreadyImported
                                      ? 'In AVOR Catalog'
                                      : !isConnected
                                      ? 'Connect Supplier First'
                                      : 'Import to Store'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: ORDERS & FULFILLMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white border border-black/15">
                <div className="px-5 py-4 border-b border-black/15 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-black">
                      All Orders &amp; Dropshipper Routing ({orders.length})
                    </h2>
                    <p className="text-[11px] text-black/60 mt-0.5">
                      {storageMode === 'cloud_kv'
                        ? 'Server Cloud KV active · All live checkout orders persist across deployments.'
                        : cloudSyncEmail
                        ? `Cloud Orders Sync active as ${cloudSyncEmail} (${cloudSyncCount} cloud orders merged).`
                        : storageMode === 'ephemeral'
                        ? 'Serverless container storage · Connect Cloud Orders or Upstash Redis KV so orders never reset.'
                        : 'Persistent studio database active · Auto-refreshes every 20 seconds.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {onRefreshOrders && (
                      <button
                        type="button"
                        disabled={refreshingOrders || cloudSyncLoading}
                        onClick={async () => {
                          setRefreshingOrders(true);
                          try {
                            await onRefreshOrders();
                            notify('Synced latest storefront & cloud orders.');
                          } catch (err) {
                            setErrorMessage(
                              err instanceof Error ? err.message : 'Unable to refresh orders.'
                            );
                          } finally {
                            setRefreshingOrders(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-black/25 text-xs font-semibold text-black hover:border-black disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            refreshingOrders || cloudSyncLoading ? 'animate-spin' : ''
                          }`}
                        />
                        <span>{refreshingOrders ? 'Refreshing...' : 'Refresh Orders'}</span>
                      </button>
                    )}

                    {cloudSyncEmail ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#8B6F63]/10 text-[#8B6F63] text-xs font-semibold">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>Cloud Synced</span>
                        {onDisconnectCloudSync && (
                          <button
                            type="button"
                            onClick={() => void onDisconnectCloudSync()}
                            className="ml-1 text-[11px] underline text-black/65 hover:text-black cursor-pointer"
                          >
                            Disconnect
                          </button>
                        )}
                      </div>
                    ) : (
                      onConnectCloudSync && (
                        <button
                          type="button"
                          disabled={cloudSyncLoading}
                          onClick={() => void onConnectCloudSync()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B6F63] text-white text-xs font-semibold hover:bg-black disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>
                            {cloudSyncLoading
                              ? 'Connecting...'
                              : 'Connect Cloud Orders (Google)'}
                          </span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                {cloudSyncError && (
                  <div className="px-5 py-3 bg-red-50 border-b border-red-200 text-xs text-red-700 font-medium">
                    {cloudSyncError}
                  </div>
                )}

                {storageMode === 'ephemeral' && !cloudSyncEmail && (
                  <div className="px-5 py-3.5 bg-[#F9F7F3] border-b border-[#8B6F63]/20 text-xs text-black/80 flex flex-wrap items-center justify-between gap-3">
                    <p className="leading-relaxed">
                      <strong>Why older Vercel orders might not show here automatically:</strong>{' '}
                      Without Upstash Redis / Vercel KV env vars, serverless functions clear temporary
                      memory between cold starts. Click{' '}
                      <strong>Connect Cloud Orders (Google)</strong> above with{' '}
                      <span className="font-mono">avorclo252@gmail.com</span> to load live Firestore
                      orders, or attach free <strong>Upstash Redis</strong> in Vercel Storage.
                    </p>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-black/15 text-black/60 bg-white">
                        <th className="py-3 px-5 font-medium">Order</th>
                        <th className="py-3 px-4 font-medium">Customer &amp; City</th>
                        <th className="py-3 px-4 font-medium">Items</th>
                        <th className="py-3 px-4 font-medium">Payment</th>
                        <th className="py-3 px-4 font-medium text-right">Revenue</th>
                        <th className="py-3 px-4 font-medium text-right">Profit</th>
                        <th className="py-3 px-4 font-medium">Email Alert</th>
                        <th className="py-3 px-5 font-medium">Fulfillment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-10 px-5 text-center text-xs text-black/55">
                            No orders recorded yet. New checkout orders appear here immediately.
                          </td>
                        </tr>
                      )}
                      {orders.map((order) => {
                        const mailInfo = order.emailDelivery;
                        const bothSent = Boolean(mailInfo?.customerEmailSent && mailInfo?.ownerEmailSent);
                        const customerOnly = Boolean(mailInfo?.customerEmailSent && !mailInfo?.ownerEmailSent);
                        const isSendingThis = resendingOrderId === order.id;
                        const parsedDate = Date.parse(order.createdAt || '');
                        const formattedDate = Number.isFinite(parsedDate)
                          ? new Date(parsedDate).toLocaleString('en-PK', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '';

                        return (
                          <tr key={order.id} className="hover:bg-white/60">
                            <td className="py-3.5 px-5 font-mono font-semibold text-black whitespace-nowrap">
                              <span className="block">{order.orderNumber}</span>
                              {formattedDate && (
                                <span className="block text-[10px] font-sans font-normal text-black/50 mt-0.5">
                                  {formattedDate}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-black">{order.customer.fullName}</p>
                              <p className="text-black/60">
                                {order.customer.city} · {order.customer.email}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-black/75">
                              {order.items.map((i) => `${i.quantity}× ${i.title} (${i.size})`).join(', ')}
                            </td>
                          <td className="py-3.5 px-4">
                            <span className="uppercase font-medium">
                              {order.paymentMethod === 'bank_transfer'
                                ? 'BANK TRANSFER'
                                : order.paymentMethod}
                            </span>
                            <span
                              className={`block text-[11px] ${
                                order.paymentStatus === 'pending_transfer'
                                  ? 'text-amber-700 font-semibold'
                                  : order.paymentStatus === 'paid'
                                  ? 'text-[#8B6F63] font-medium'
                                  : 'text-black/60'
                              }`}
                            >
                              {order.paymentStatus === 'paid'
                                ? 'Paid'
                                : order.paymentStatus === 'pending_transfer'
                                ? 'Awaiting Transfer'
                                : 'COD Due'}
                            </span>
                            {order.paymentReference && (
                              <span className="block text-[10px] font-mono text-black/65 mt-0.5">
                                Ref: {order.paymentReference}
                              </span>
                            )}
                            {order.paymentStatus === 'pending_transfer' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await onUpdateOrderStatus(
                                    order.id,
                                    order.fulfillmentStatus,
                                    'paid'
                                  );
                                  notify(`Marked ${order.orderNumber} bank transfer as Paid.`);
                                }}
                                className="mt-1 text-[10px] font-semibold underline text-[#8B6F63] hover:text-black cursor-pointer"
                              >
                                Mark Transfer Paid
                              </button>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold">
                            {formatMoney(order.total, settings.currencySymbol, settings.currencyCode)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-[#8B6F63]">
                            {formatMoney(
                              order.grossProfit,
                              settings.currencySymbol,
                              settings.currencyCode
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              <span
                                className={`inline-block text-[11px] font-semibold ${
                                  bothSent || customerOnly
                                    ? 'text-[#8B6F63]'
                                    : mailInfo?.error
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                {bothSent
                                  ? 'Customer + Owner Sent'
                                  : customerOnly
                                  ? 'Customer Sent'
                                  : mailInfo?.configured
                                  ? 'Delivery Failed'
                                  : 'Pending SMTP Setup'}
                              </span>
                              {mailInfo?.error && (
                                <p className="text-[11px] text-red-700 leading-snug max-w-[230px]">
                                  {mailInfo.error}
                                </p>
                              )}
                              {onResendOrderEmails && (
                                <div>
                                  <button
                                    type="button"
                                    disabled={isSendingThis}
                                    onClick={async () => {
                                      try {
                                        setResendingOrderId(order.id);
                                        const res = await onResendOrderEmails(order.id);
                                        if (res?.customerEmailSent || res?.ownerEmailSent) {
                                          notify(
                                            `Dispatched order #${order.orderNumber} emails to ${order.customer.email} and ${res.ownerEmail}.`
                                          );
                                        } else {
                                          setErrorMessage(
                                            res?.error ||
                                              'Configure SMTP_USER & SMTP_PASS in Secrets/Vercel to send order emails live.'
                                          );
                                        }
                                      } catch (err) {
                                        setErrorMessage(
                                          err instanceof Error ? err.message : 'Unable to send emails.'
                                        );
                                      } finally {
                                        setResendingOrderId(null);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-black underline hover:text-[#8B6F63] disabled:opacity-50 cursor-pointer"
                                  >
                                    <Mail className="w-3 h-3" />
                                    <span>{isSendingThis ? 'Sending...' : 'Send / Resend'}</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-5">
                            <select
                              aria-label={`Fulfillment status for ${order.orderNumber}`}
                              value={order.fulfillmentStatus}
                              onChange={async (e) => {
                                await onUpdateOrderStatus(
                                  order.id,
                                  e.target.value as FulfillmentStatus
                                );
                                notify(`Updated ${order.orderNumber} status.`);
                              }}
                              className="px-2.5 py-1.5 border border-black/25 bg-white text-xs font-medium text-black"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="sent_to_dropshipper">Sent to Dropshipper</option>
                              <option value="in_transit">In Transit</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            </div>
          )}

          {/* TAB 6: STORE SETTINGS & EMAIL INTEGRATION */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await persistCustomizerSettings(
                    settingsDraft,
                    'Storefront pricing & email configuration saved.'
                  );
                }}
                className="bg-white border border-black/15 p-6 space-y-6"
              >
                <div>
                  <h2 className="text-sm font-semibold text-black">
                    Store Currency, Shipping &amp; Checkout Rules
                  </h2>
                  <p className="text-xs text-black/60">
                    Visitors can switch countries in Header &amp; Footer; prices automatically convert from your base store currency.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Base Store Currency
                    </label>
                    <select
                      value={settingsDraft.currencyCode}
                      onChange={(e) => {
                        const code = e.target.value as SupportedCurrency;
                        const opt =
                          COUNTRY_OPTIONS.find((c) => c.currencyCode === code) || COUNTRY_OPTIONS[0];
                        setSettingsDraft((s) => ({
                          ...s,
                          currencyCode: opt.currencyCode,
                          currencySymbol: opt.currencySymbol,
                        }));
                      }}
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                    >
                      {COUNTRY_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.currencyCode}>
                          {opt.currencyCode} ({opt.currencySymbol.trim()}) — {opt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Promo Code &amp; Discount (%)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={settingsDraft.promoCode}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, promoCode: e.target.value.toUpperCase() }))
                        }
                        className="flex-1 px-3 py-2 text-sm border border-black/25"
                      />
                      <input
                        type="number"
                        min={0}
                        max={80}
                        value={settingsDraft.promoDiscountPercent}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            promoDiscountPercent: Number(e.target.value),
                          }))
                        }
                        className="w-20 px-3 py-2 text-sm border border-black/25 tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Free Shipping Threshold ({settingsDraft.currencyCode})
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.freeShippingThreshold}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          freeShippingThreshold: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-black/25 tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-black mb-1.5">
                      Standard Shipping Rate ({settingsDraft.currencyCode})
                    </label>
                    <input
                      type="number"
                      value={settingsDraft.standardShippingRate}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          standardShippingRate: Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-black/25 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-black mb-1.5">
                    Top Announcement Banner Text
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.announcementText}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, announcementText: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-black/25"
                  />
                </div>

                {/* Owner Email Integration Block */}
                <div className="border-t border-black/15 pt-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#8B6F63]" />
                    <h3 className="text-sm font-semibold text-black">
                      Owner &amp; Client Email Integration
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1.5">
                        Owner Notification Email
                      </label>
                      <input
                        type="email"
                        value={settingsDraft.ownerEmail}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, ownerEmail: e.target.value }))
                        }
                        placeholder="avorclo252@gmail.com"
                        className="w-full px-3 py-2 text-sm border border-black/25"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-black mb-1.5">
                        Customer Support / Footer Concierge Email
                      </label>
                      <input
                        type="email"
                        value={settingsDraft.supportEmail}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, supportEmail: e.target.value }))
                        }
                        placeholder="avorclo252@gmail.com"
                        className="w-full px-3 py-2 text-sm border border-black/25"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsDraft.orderAlertsEnabled}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, orderAlertsEnabled: e.target.checked }))
                        }
                        className="accent-[#8B6F63]"
                      />
                      <span className="font-medium text-black">
                        Enable Owner Order Alert Routing
                      </span>
                    </label>
                    <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsDraft.newsletterWelcomeEnabled}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            newsletterWelcomeEnabled: e.target.checked,
                          }))
                        }
                        className="accent-[#8B6F63]"
                      />
                      <span className="font-medium text-black">
                        Enable Newsletter Welcome Dispatch
                      </span>
                    </label>
                  </div>
                </div>

                {/* Checkout Payment & Bank Account / IBAN Payout Settings */}
                <div className="border-t border-black/15 pt-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#8B6F63]" />
                    <h3 className="text-sm font-semibold text-black">
                      Checkout Payment Options &amp; Bank Account / IBAN Setup
                    </h3>
                  </div>
                  <p className="text-xs text-black/60">
                    Enable Cash on Delivery (COD) and/or add your official Bank Account, Account Title, and IBAN so customers can pay via Direct Bank Transfer / Raast at checkout.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsDraft.codEnabled}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({ ...s, codEnabled: e.target.checked }))
                        }
                        className="accent-[#8B6F63]"
                      />
                      <span className="font-medium text-black">
                        Enable Cash on Delivery (COD) at Checkout
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 p-3 bg-white border border-black/15 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(settingsDraft.bankAccount?.enabled)}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            bankAccount: {
                              enabled: e.target.checked,
                              bankName: s.bankAccount?.bankName || '',
                              accountTitle: s.bankAccount?.accountTitle || '',
                              accountNumber: s.bankAccount?.accountNumber || '',
                              iban: s.bankAccount?.iban || '',
                              instructions:
                                s.bankAccount?.instructions ||
                                'Transfer total via IBFT / Raast and share your transaction reference or reply to your order confirmation email.',
                            },
                          }))
                        }
                        className="accent-[#8B6F63]"
                      />
                      <span className="font-medium text-black">
                        Enable Direct Bank Transfer (IBAN / Raast)
                      </span>
                    </label>
                  </div>

                  <div className="p-4 bg-[#F9F7F3] border border-black/15 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Bank Name
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.bankAccount?.bankName || ''}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              bankAccount: {
                                enabled: Boolean(s.bankAccount?.enabled),
                                bankName: e.target.value,
                                accountTitle: s.bankAccount?.accountTitle || '',
                                accountNumber: s.bankAccount?.accountNumber || '',
                                iban: s.bankAccount?.iban || '',
                                instructions: s.bankAccount?.instructions || '',
                              },
                            }))
                          }
                          placeholder="e.g. Meezan Bank / HBL / Bank Alfalah"
                          className="w-full px-3 py-2 text-sm bg-white border border-black/25"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Account Title (Name)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.bankAccount?.accountTitle || ''}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              bankAccount: {
                                enabled: Boolean(s.bankAccount?.enabled),
                                bankName: s.bankAccount?.bankName || '',
                                accountTitle: e.target.value,
                                accountNumber: s.bankAccount?.accountNumber || '',
                                iban: s.bankAccount?.iban || '',
                                instructions: s.bankAccount?.instructions || '',
                              },
                            }))
                          }
                          placeholder="e.g. AVOR APPAREL SMC PVT LTD"
                          className="w-full px-3 py-2 text-sm bg-white border border-black/25"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Account Number
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.bankAccount?.accountNumber || ''}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              bankAccount: {
                                enabled: Boolean(s.bankAccount?.enabled),
                                bankName: s.bankAccount?.bankName || '',
                                accountTitle: s.bankAccount?.accountTitle || '',
                                accountNumber: e.target.value,
                                iban: s.bankAccount?.iban || '',
                                instructions: s.bankAccount?.instructions || '',
                              },
                            }))
                          }
                          placeholder="e.g. 02130104558891"
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-black/25"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          IBAN Number
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.bankAccount?.iban || ''}
                          onChange={(e) =>
                            setSettingsDraft((s) => ({
                              ...s,
                              bankAccount: {
                                enabled: Boolean(s.bankAccount?.enabled),
                                bankName: s.bankAccount?.bankName || '',
                                accountTitle: s.bankAccount?.accountTitle || '',
                                accountNumber: s.bankAccount?.accountNumber || '',
                                iban: e.target.value.toUpperCase(),
                                instructions: s.bankAccount?.instructions || '',
                              },
                            }))
                          }
                          placeholder="e.g. PK36MEZN0002130104558891"
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-black/25 uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-black mb-1.5">
                        Transfer Instructions (Shown to Customers at Checkout &amp; Email)
                      </label>
                      <input
                        type="text"
                        value={settingsDraft.bankAccount?.instructions || ''}
                        onChange={(e) =>
                          setSettingsDraft((s) => ({
                            ...s,
                            bankAccount: {
                              enabled: Boolean(s.bankAccount?.enabled),
                              bankName: s.bankAccount?.bankName || '',
                              accountTitle: s.bankAccount?.accountTitle || '',
                              accountNumber: s.bankAccount?.accountNumber || '',
                              iban: s.bankAccount?.iban || '',
                              instructions: e.target.value,
                            },
                          }))
                        }
                        placeholder="Transfer via IBFT / Raast and enter your reference ID above or reply to confirmation email."
                        className="w-full px-3 py-2 text-xs bg-white border border-black/25"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] transition-colors cursor-pointer"
                >
                  Save Store, Bank &amp; Email Settings
                </button>
              </form>

              {/* Designed Email Templates & Live Delivery Verification */}
              <div className="bg-white border border-black/15 p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-[#8B6F63]" />
                      <h3 className="text-sm font-semibold text-black">
                        Automated Email Design &amp; Live Delivery
                      </h3>
                    </div>
                    <p className="text-xs text-black/60 mt-1">
                      Customer Thank-You receipts, Owner Order Alerts ({emailStatus?.ownerEmail || settingsDraft.ownerEmail || 'avorclo252@gmail.com'}), and Newsletter Welcome emails are styled in the AVOR editorial layout.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider ${
                        emailStatus?.configured
                          ? 'bg-[#8B6F63]/10 text-[#8B6F63]'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      {emailStatus?.configured
                        ? `Live Active (${emailStatus.provider.replace('_', ' ')})`
                        : 'SMTP Setup Required for Live Inbox'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void loadEmailDiagnostics()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 border border-black/20 text-xs font-semibold text-black hover:border-black transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh</span>
                    </button>
                  </div>
                </div>

                {/* Server Env Variable Readiness + Custom Test Recipient Controls */}
                <div className="bg-black/[0.03] p-4 space-y-3">
                  {emailStatus?.envChecks && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-black/65 uppercase tracking-wider mr-1 inline-flex items-center gap-1">
                        <KeyRound className="w-3.5 h-3.5 text-[#8B6F63]" />
                        Server Env Readiness:
                      </span>
                      {(
                        [
                          ['OWNER_EMAIL', emailStatus.envChecks.hasOwnerEmail],
                          ['SMTP_USER', emailStatus.envChecks.hasSmtpUser],
                          ['SMTP_PASS', emailStatus.envChecks.hasSmtpPass],
                          ['RESEND_API_KEY', emailStatus.envChecks.hasResendKey],
                        ] as const
                      ).map(([envName, isSet]) => (
                        <span
                          key={envName}
                          className={`px-2.5 py-1 font-mono font-semibold ${
                            isSet
                              ? 'bg-[#8B6F63] text-white'
                              : 'bg-white border border-black/15 text-black/55'
                          }`}
                        >
                          {envName}: {isSet ? 'SET' : 'MISSING'}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="email"
                      value={testRecipientDraft}
                      onChange={(e) => setTestRecipientDraft(e.target.value)}
                      placeholder="Test inbox email (e.g. avorclo252@gmail.com)"
                      aria-label="Test email recipient"
                      className="flex-1 min-w-[220px] px-3 py-2 text-xs bg-white border border-black/20"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSendTestEmail('test')}
                      disabled={testEmailSending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{testEmailSending ? 'Sending...' : 'Send Test Email'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSendTestEmail('sample_order')}
                      disabled={testEmailSending}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#8B6F63] text-white text-xs font-semibold hover:bg-black disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send Sample Order Email</span>
                    </button>
                  </div>
                </div>

                {emailStatus && !emailStatus.configured && (
                  <div className="bg-[#F9F7F3] border border-[#8B6F63]/25 p-5 space-y-3 text-xs text-black">
                    <p className="font-semibold text-[#8B6F63] uppercase tracking-wider text-[11px]">
                      Activate Live Email Delivery to {emailStatus.ownerEmail || 'avorclo252@gmail.com'} &amp; Customers
                    </p>
                    <p className="text-black/75 leading-relaxed">
                      Orders are saved in Owner Studio immediately, and designed HTML emails go out live as soon as your mail credentials are saved in{' '}
                      <strong>AI Studio Secrets</strong> (preview) and{' '}
                      <strong>Vercel → Settings → Environment Variables</strong> (live site):
                    </p>
                    <ol className="list-decimal pl-5 space-y-1.5 text-black/80 leading-relaxed">
                      <li>
                        <strong>Option A (Gmail SMTP):</strong> Sign into Google Account security for{' '}
                        <strong>avorclo252@gmail.com</strong>, enable <strong>2-Step Verification</strong>,
                        and create a 16-character <strong>App Password</strong> (Mail → AVOR Store).
                      </li>
                      <li>
                        Add these Environment Variables on Vercel / AI Studio Secrets:
                        <div className="mt-2 grid grid-cols-1 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                          <div className="bg-white border border-black/15 px-3 py-2">
                            <span className="text-black/55 block">SMTP_USER</span>
                            <span className="font-semibold text-black">avorclo252@gmail.com</span>
                          </div>
                          <div className="bg-white border border-black/15 px-3 py-2">
                            <span className="text-black/55 block">SMTP_PASS</span>
                            <span className="font-semibold text-black">16-char App Password</span>
                          </div>
                          <div className="bg-white border border-black/15 px-3 py-2">
                            <span className="text-black/55 block">OWNER_EMAIL</span>
                            <span className="font-semibold text-black">avorclo252@gmail.com</span>
                          </div>
                          <div className="bg-white border border-black/15 px-3 py-2">
                            <span className="text-black/55 block">Option B: RESEND_API_KEY</span>
                            <span className="font-semibold text-black">re_... (HTTPS Mail)</span>
                          </div>
                        </div>
                      </li>
                      <li>
                        Redeploy (or restart preview), click <strong>Refresh</strong>, then click{' '}
                        <strong>Send Sample Order Email</strong> above or <strong>Send / Resend</strong>{' '}
                        beside any order in the Orders tab.
                      </li>
                    </ol>
                  </div>
                )}

                {emailStatus?.configured && emailStatus.diagnostic && (
                  <div className="bg-[#8B6F63]/[0.06] px-4 py-3 text-xs text-[#8B6F63] font-medium">
                    {emailStatus.diagnostic} · Sender: {emailStatus.senderAddress}
                  </div>
                )}

                {emailPreview && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewMode('customer')}
                        className={`px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                          previewMode === 'customer'
                            ? 'bg-black text-white'
                            : 'bg-black/[0.05] text-black hover:bg-black/10'
                        }`}
                      >
                        Customer Thank-You Receipt
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('owner')}
                        className={`px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                          previewMode === 'owner'
                            ? 'bg-black text-white'
                            : 'bg-black/[0.05] text-black hover:bg-black/10'
                        }`}
                      >
                        Owner Order Alert ({settingsDraft.ownerEmail || 'avorclo252@gmail.com'})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('newsletter')}
                        className={`px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                          previewMode === 'newsletter'
                            ? 'bg-black text-white'
                            : 'bg-black/[0.05] text-black hover:bg-black/10'
                        }`}
                      >
                        Newsletter Welcome Email
                      </button>
                    </div>

                    <div className="bg-black/[0.03] p-3 text-xs text-black/75">
                      <strong>Subject:</strong>{' '}
                      {previewMode === 'customer'
                        ? emailPreview.customerSubject
                        : previewMode === 'owner'
                        ? emailPreview.ownerSubject
                        : emailPreview.newsletterSubject}
                    </div>

                    <iframe
                      title="AVOR HTML Email Preview"
                      sandbox=""
                      srcDoc={
                        previewMode === 'customer'
                          ? emailPreview.customerHtml
                          : previewMode === 'owner'
                          ? emailPreview.ownerHtml
                          : emailPreview.newsletterHtml
                      }
                      className="w-full h-[540px] bg-[#f4f4f2] border border-black/15"
                    />
                  </div>
                )}
              </div>

              {/* Collected Newsletter Subscribers */}
              <div className="bg-white border border-black/15 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-black">
                      Newsletter Subscribers ({newsletterSubscribers.length})
                    </h3>
                    <p className="text-xs text-black/60">
                      Export collected customer emails for Mailchimp, Klaviyo, or Gmail campaigns.
                    </p>
                  </div>
                  {newsletterSubscribers.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportSubscribersCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-black text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>

                {newsletterSubscribers.length === 0 ? (
                  <p className="text-xs text-black/60 bg-white border border-black/15 p-4">
                    No subscribers recorded yet. Visitors who sign up in the storefront footer will appear here.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {newsletterSubscribers.map((email) => (
                      <span
                        key={email}
                        className="px-3 py-1.5 bg-white border border-black/15 text-xs font-mono text-black"
                      >
                        {email}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Product Studio Modal — Complete A-to-Z Attributes, Size Chart, Colors, Stock & Copy */}
      {productModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingProductId ? 'Edit Product' : 'Add New Product'}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="bg-white border border-black/15 w-full max-w-4xl p-6 my-6 max-h-[92vh] overflow-y-auto text-black">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-black/10">
              <div>
                <h3 className="text-lg font-semibold text-black">
                  {editingProductId ? 'Edit Product, Inventory & Size Chart' : 'Publish New Product to AVOR'}
                </h3>
                <p className="text-xs text-black/60">
                  Configure product copy, pricing, colorways, per-size inventory, care guide, and custom size chart.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                aria-label="Close product modal"
                className="p-1.5 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-6">
              {productModalError && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {productModalError}
                </div>
              )}
              {/* Section 1: Core Identity & Classification */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-black mb-1">
                      Product Title
                    </label>
                    <input
                      type="text"
                      required
                      value={prodForm.title}
                      onChange={(e) => setProdForm((f) => ({ ...f, title: e.target.value }))}
                      placeholder="e.g. ZARI ORGANZA 3-PIECE STITCHED SUITE"
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      value={prodForm.sku}
                      onChange={(e) => setProdForm((f) => ({ ...f, sku: e.target.value }))}
                      className="w-full px-3 py-2 text-sm font-mono border border-black/25 bg-white text-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Department
                    </label>
                    <select
                      value={prodForm.category}
                      onChange={(e) =>
                        setProdForm((f) => ({ ...f, category: e.target.value as ProductCategory }))
                      }
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    >
                      <option value="New Arrivals">New Arrivals</option>
                      <option value="Stitched">Stitched</option>
                      <option value="Unstitched">Unstitched</option>
                      <option value="Luxury Pret">Luxury Pret</option>
                      <option value="Formals">Formals</option>
                      <option value="Accessories">Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Sub-Category
                    </label>
                    <select
                      value={prodForm.subCategory}
                      onChange={(e) =>
                        setProdForm((f) => ({
                          ...f,
                          subCategory: e.target.value as ProductSubCategory,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    >
                      <option value="3-Piece Stitched">3-Piece Stitched</option>
                      <option value="2-Piece Stitched">2-Piece Stitched</option>
                      <option value="3-Piece Unstitched">3-Piece Unstitched</option>
                      <option value="2-Piece Unstitched">2-Piece Unstitched</option>
                      <option value="Luxury Pret">Luxury Pret</option>
                      <option value="Festive Formals">Festive Formals</option>
                      <option value="Co-Ords & Kurtis">Co-Ords &amp; Kurtis</option>
                      <option value="Lawn & Cotton">Lawn &amp; Cotton</option>
                      <option value="Silk & Organza">Silk &amp; Organza</option>
                      <option value="Velvet">Velvet</option>
                      <option value="Dupattas & Shawls">Dupattas &amp; Shawls</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Collection Audience
                    </label>
                    <select
                      value={prodForm.gender}
                      onChange={(e) =>
                        setProdForm((f) => ({ ...f, gender: e.target.value as ProductGender }))
                      }
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    >
                      <option value="WOMEN">WOMEN</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Collection Name
                    </label>
                    <input
                      type="text"
                      value={prodForm.collection}
                      onChange={(e) => setProdForm((f) => ({ ...f, collection: e.target.value }))}
                      placeholder="AVOR Women"
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Subtitle / Silhouette Label
                    </label>
                    <input
                      type="text"
                      value={prodForm.subtitle}
                      onChange={(e) => setProdForm((f) => ({ ...f, subtitle: e.target.value }))}
                      placeholder="3-PIECE STITCHED | WOMEN"
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Badge Tag (optional)
                    </label>
                    <input
                      type="text"
                      value={prodForm.badgeText}
                      onChange={(e) => setProdForm((f) => ({ ...f, badgeText: e.target.value }))}
                      placeholder="e.g. New Drop, Bestseller, -20%"
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-black mb-1">
                      Supplier Name
                    </label>
                    <input
                      type="text"
                      value={prodForm.supplierName}
                      onChange={(e) => setProdForm((f) => ({ ...f, supplierName: e.target.value }))}
                      placeholder="AVOR Atelier Direct"
                      className="w-full px-3 py-2 text-sm border border-black/25 bg-white text-black"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 text-xs font-semibold">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodForm.active}
                      onChange={(e) => setProdForm((f) => ({ ...f, active: e.target.checked }))}
                      className="accent-[#8B6F63]"
                    />
                    <span>Active on Storefront</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodForm.featured}
                      onChange={(e) => setProdForm((f) => ({ ...f, featured: e.target.checked }))}
                      className="accent-[#8B6F63]"
                    />
                    <span>Feature in Homepage Drops</span>
                  </label>
                </div>
              </div>

              {/* Section 2: Product Photos & Multi-Angle Gallery */}
              <div className="p-4 border border-black/15 space-y-3.5 bg-white">
                <ImageAssetField
                  label="Main Product Photo (Upload custom image, preset, or hosted URL)"
                  allowSvg
                  value={prodForm.image}
                  onUploadFile={uploadAsset}
                  onChange={(url) => setProdForm((f) => ({ ...f, image: url }))}
                />

                <div className="pt-3 border-t border-black/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-[11px] font-medium text-black/65">
                      Gallery Angles for Product Detail Slider (optional)
                    </label>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-black text-white text-[11px] font-semibold hover:bg-[#8B6F63] transition-colors cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>{galleryUploading ? 'Uploading...' : '+ Upload Gallery Photos'}</span>
                      <input
                        type="file"
                        multiple
                        accept={ALL_IMAGE_ACCEPT}
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {prodForm.galleryImagesText.trim() && (
                    <div className="flex flex-wrap gap-2">
                      {parseGalleryUrlList(prodForm.galleryImagesText).map((imgUrl, idx) => (
                        <div
                          key={`${idx}-${imgUrl.slice(0, 32)}`}
                          className="relative w-14 h-16 bg-white border border-black/15 overflow-hidden group"
                        >
                          <StudioProductMedia src={imgUrl} alt={`Gallery angle ${idx + 1}`} variant="thumb" />
                          <button
                            type="button"
                            aria-label={`Remove gallery image ${idx + 1}`}
                            onClick={() =>
                              setProdForm((f) => {
                                const next = parseGalleryUrlList(f.galleryImagesText).filter(
                                  (_, i) => i !== idx
                                );
                                return { ...f, galleryImagesText: next.join('\n') };
                              })
                            }
                            className="absolute top-0.5 right-0.5 w-4 h-4 bg-black text-white flex items-center justify-center text-[10px] hover:bg-red-700 cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <textarea
                    rows={2}
                    value={prodForm.galleryImagesText}
                    onChange={(e) =>
                      setProdForm((f) => ({ ...f, galleryImagesText: e.target.value }))
                    }
                    placeholder="Or paste gallery image URLs (one per line or comma-separated)"
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-black/20 text-black"
                  />
                </div>
              </div>

              {/* Section 3: Pricing & Margin Studio */}
              <div className="p-4 border border-black/15 space-y-3 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-black">
                    Pricing &amp; Profit Calculator
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          price: applyMarkupRule(f.costPrice, 120, settings.currencyCode),
                        }))
                      }
                      className="px-2.5 py-1 text-[11px] font-medium bg-white border border-black/25 hover:border-black cursor-pointer"
                    >
                      +120% Markup
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          price: applyMarkupRule(f.costPrice, 150, settings.currencyCode),
                        }))
                      }
                      className="px-2.5 py-1 text-[11px] font-medium bg-white border border-black/25 hover:border-black cursor-pointer"
                    >
                      +150% Markup
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div>
                    <label className="block text-[11px] text-black/60 mb-1">
                      Supplier Cost ({settings.currencyCode})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={prodForm.costPrice || ''}
                      onChange={(e) =>
                        setProdForm((f) => ({
                          ...f,
                          costPrice: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-black/25"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-black/60 mb-1">
                      Retail Price ({settings.currencyCode})
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={prodForm.price || ''}
                      onChange={(e) =>
                        setProdForm((f) => ({
                          ...f,
                          price: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-black/25 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-black/60 mb-1">
                      Compare-At Price
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={prodForm.compareAtPrice || ''}
                      onChange={(e) =>
                        setProdForm((f) => ({
                          ...f,
                          compareAtPrice: e.target.value === '' ? 0 : Number(e.target.value),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-black/25"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-black/10 tabular-nums">
                  <span>
                    Net Profit / Unit:{' '}
                    <strong className="text-[#8B6F63]">
                      {formatMoney(formMargin.profit, settings.currencySymbol, settings.currencyCode)}
                    </strong>
                  </span>
                  <span>
                    Gross Margin: <strong className="text-[#8B6F63]">{formMargin.marginPercent}%</strong>
                  </span>
                </div>
              </div>

              {/* Section 4: Dynamic Sizes & Per-Size Inventory */}
              <div className="p-4 border border-black/15 space-y-3 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-black">
                    Sizes &amp; Per-Size Inventory Quantities
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          stockBySize: { XS: 8, S: 15, M: 20, L: 14, XL: 8 },
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      Stitched XS–XL
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          stockBySize: { '3-PC UNSTITCHED': 25 },
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      3-Pc Unstitched
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          stockBySize: { '2-PC UNSTITCHED': 25 },
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      2-Pc Unstitched
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          stockBySize: { 'ONE SIZE': 25 },
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      One Size
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {Object.entries(prodForm.stockBySize).map(([sz, qty]) => (
                    <div key={sz} className="border border-black/15 p-2 bg-white">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-black">{sz}</span>
                        {Object.keys(prodForm.stockBySize).length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setProdForm((f) => {
                                const next = { ...f.stockBySize };
                                delete next[sz];
                                return { ...f, stockBySize: next };
                              })
                            }
                            aria-label={`Remove size ${sz}`}
                            className="text-black/45 hover:text-red-700 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <input
                        type="number"
                        min={0}
                        value={qty}
                        onChange={(e) =>
                          setProdForm((f) => ({
                            ...f,
                            stockBySize: { ...f.stockBySize, [sz]: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 text-xs border border-black/20 tabular-nums"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newSizeLabel}
                    onChange={(e) => setNewSizeLabel(e.target.value)}
                    placeholder="Add custom size (e.g. XXL, 32, 45)"
                    className="flex-1 px-2.5 py-1.5 text-xs border border-black/20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = newSizeLabel.trim().toUpperCase();
                      if (!clean) return;
                      setProdForm((f) => ({
                        ...f,
                        stockBySize: {
                          ...f.stockBySize,
                          [clean]: f.stockBySize[clean] ?? 10,
                        },
                      }));
                      setNewSizeLabel('');
                    }}
                    className="px-3 py-1.5 bg-black text-white text-xs font-semibold hover:bg-[#8B6F63] cursor-pointer"
                  >
                    + Add Size
                  </button>
                </div>
              </div>

              {/* Section 5: Color Variants Builder */}
              <div className="p-4 border border-black/15 space-y-3 bg-white">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-black">
                    Colorways &amp; Swatches ({prodForm.colors.length})
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setProdForm((f) => ({
                        ...f,
                        colors: [...f.colors, { name: 'Crisp White', hex: '#FFFFFF', stock: 15 }],
                      }))
                    }
                    className="px-2.5 py-1 bg-black text-white text-[11px] font-semibold hover:bg-[#8B6F63] cursor-pointer"
                  >
                    + Add Color
                  </button>
                </div>
                <div className="space-y-2">
                  {prodForm.colors.map((col, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) => {
                          const next = [...prodForm.colors];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setProdForm((f) => ({ ...f, colors: next }));
                        }}
                        placeholder="Color name"
                        className="col-span-5 px-2.5 py-1.5 text-xs border border-black/20"
                      />
                      <div className="col-span-4 flex items-center gap-1.5">
                        <input
                          type="color"
                          value={/^#[0-9a-fA-F]{6}$/.test(col.hex) ? col.hex : '#000000'}
                          onChange={(e) => {
                            const next = [...prodForm.colors];
                            next[idx] = { ...next[idx], hex: e.target.value.toUpperCase() };
                            setProdForm((f) => ({ ...f, colors: next }));
                          }}
                          className="w-8 h-8 border border-black/20 cursor-pointer shrink-0 p-0"
                        />
                        <input
                          type="text"
                          value={col.hex}
                          onChange={(e) => {
                            const next = [...prodForm.colors];
                            next[idx] = { ...next[idx], hex: e.target.value };
                            setProdForm((f) => ({ ...f, colors: next }));
                          }}
                          placeholder="#000000"
                          className="w-full px-2 py-1.5 text-xs font-mono border border-black/20"
                        />
                      </div>
                      <input
                        type="number"
                        min={0}
                        value={col.stock}
                        onChange={(e) => {
                          const next = [...prodForm.colors];
                          next[idx] = { ...next[idx], stock: Number(e.target.value) };
                          setProdForm((f) => ({ ...f, colors: next }));
                        }}
                        aria-label={`Color stock for ${col.name}`}
                        className="col-span-2 px-2 py-1.5 text-xs border border-black/20 tabular-nums"
                      />
                      <button
                        type="button"
                        disabled={prodForm.colors.length <= 1}
                        onClick={() =>
                          setProdForm((f) => ({
                            ...f,
                            colors: f.colors.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label={`Remove color ${col.name}`}
                        className="col-span-1 flex justify-center text-black/50 hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 6: Dynamic Product Size Chart Builder */}
              <div className="p-4 border border-black/15 space-y-3 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-black">
                      Custom Product Size Chart ({prodForm.sizeChart.length} rows)
                    </label>
                    <p className="text-[11px] text-black/60">
                      Populates the Size Guide modal and Selected Size Fit card directly on the product page.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          sizeChartNote: 'Ready-to-wear stitched garment measurements in inches',
                          sizeChart: STITCHED_PRET_CHART_PRESET.map((r) => ({ ...r })),
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      Fill Stitched Pret
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          sizeChartNote: 'Tunic & co-ord measurements in inches',
                          sizeChart: COORDS_KURTI_CHART_PRESET.map((r) => ({ ...r })),
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      Fill Co-Ords/Kurtis
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          sizeChartNote: 'Unstitched fabric suite yardage — tailored to your measurements',
                          sizeChart: UNSTITCHED_CUT_PRESET.map((r) => ({ ...r })),
                        }))
                      }
                      className="px-2 py-1 text-[11px] border border-black/20 hover:border-black cursor-pointer"
                    >
                      Fill Unstitched Cuts
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProdForm((f) => ({
                          ...f,
                          sizeChart: [...f.sizeChart, { size: '' }],
                        }))
                      }
                      className="px-2.5 py-1 bg-[#3A2C26] text-[#F9F7F3] text-[11px] font-semibold hover:bg-[#8B6F63] cursor-pointer"
                    >
                      + Add Row
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={prodForm.sizeChartNote}
                  onChange={(e) => setProdForm((f) => ({ ...f, sizeChartNote: e.target.value }))}
                  placeholder="Size chart note (e.g. Ready-to-wear garment measurements in inches)"
                  className="w-full px-3 py-1.5 text-xs border border-black/20 bg-white"
                />

                {prodForm.sizeChart.length > 0 && (
                  <div className="overflow-x-auto border border-black/10">
                    <table className="w-full text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-black/10 bg-[#3A2C26] text-[#F9F7F3]">
                          <th className="py-2 px-2 font-semibold">Size / Cut</th>
                          <th className="py-2 px-2 font-semibold">Chest</th>
                          <th className="py-2 px-2 font-semibold">Waist</th>
                          <th className="py-2 px-2 font-semibold">Hip</th>
                          <th className="py-2 px-2 font-semibold">Shoulder</th>
                          <th className="py-2 px-2 font-semibold">Length</th>
                          <th className="py-2 px-2 font-semibold">Sleeve</th>
                          <th className="py-2 px-2 font-semibold">Shirt Cut</th>
                          <th className="py-2 px-2 font-semibold">Trouser Cut</th>
                          <th className="py-2 px-2 font-semibold">Dupatta Cut</th>
                          <th className="py-2 px-2 text-right font-semibold">Del</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {prodForm.sizeChart.map((row, idx) => (
                          <tr key={idx}>
                            {(
                              [
                                'size',
                                'chest',
                                'waist',
                                'hip',
                                'shoulder',
                                'length',
                                'sleeve',
                                'shirtCut',
                                'trouserCut',
                                'dupattaCut',
                              ] as const
                            ).map((field) => (
                              <td key={field} className="p-1.5">
                                <input
                                  type="text"
                                  value={row[field] || ''}
                                  onChange={(e) => {
                                    const next = [...prodForm.sizeChart];
                                    next[idx] = { ...next[idx], [field]: e.target.value };
                                    setProdForm((f) => ({ ...f, sizeChart: next }));
                                  }}
                                  placeholder={field === 'size' ? 'S' : '—'}
                                  className="w-full min-w-[68px] px-2 py-1 text-xs border border-black/20 bg-white font-mono"
                                />
                              </td>
                            ))}
                            <td className="p-1.5 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setProdForm((f) => ({
                                    ...f,
                                    sizeChart: f.sizeChart.filter((_, i) => i !== idx),
                                  }))
                                }
                                aria-label={`Remove size chart row ${idx + 1}`}
                                className="p-1 text-black/50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Section 7: Fabric, Fit, Model Info, Care & Description */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Fabric Specification
                  </label>
                  <input
                    type="text"
                    value={prodForm.fabric}
                    onChange={(e) => setProdForm((f) => ({ ...f, fabric: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Fit Profile
                  </label>
                  <input
                    type="text"
                    value={prodForm.fit}
                    onChange={(e) => setProdForm((f) => ({ ...f, fit: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Model Information
                  </label>
                  <input
                    type="text"
                    value={prodForm.modelInfo}
                    onChange={(e) => setProdForm((f) => ({ ...f, modelInfo: e.target.value }))}
                    placeholder={'Model is 5\'6" wearing size S'}
                    className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={prodForm.description}
                    onChange={(e) => setProdForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black mb-1">
                    Care Instructions (one rule per line)
                  </label>
                  <textarea
                    rows={3}
                    value={prodForm.careInstructionsText}
                    onChange={(e) =>
                      setProdForm((f) => ({ ...f, careInstructionsText: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-black/25 bg-white"
                  />
                </div>
              </div>

              {productModalError && (
                <div
                  role="alert"
                  className="p-3 bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {productModalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-black/10">
                <button
                  type="button"
                  disabled={savingProduct}
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold border border-black/25 text-black cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-6 py-2.5 text-xs font-semibold bg-black text-white hover:bg-[#8B6F63] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savingProduct
                    ? editingProductId
                      ? 'Saving Changes...'
                      : 'Publishing Product...'
                    : uploadsInFlight > 0 || galleryUploading
                    ? 'Waiting for Image Upload...'
                    : editingProductId
                    ? 'Save Changes'
                    : 'Publish to Storefront'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Connect / Configure Dropshipper Modal */}
      {connectModalProvider && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Configure ${connectModalProvider.name}`}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-black/15 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h3 className="text-base font-semibold text-black">
                {connectModalProvider.name}
              </h3>
              <button
                type="button"
                onClick={() => setConnectModalProvider(null)}
                aria-label="Close supplier modal"
                className="p-1 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-black/70">
              Endpoint: <span className="font-mono">{connectModalProvider.apiEndpoint}</span>
            </p>
            <div>
              <label className="block text-xs font-semibold text-black mb-1">
                Supplier API Token (optional for sandbox sync)
              </label>
              <input
                type="password"
                value={connectApiKey}
                onChange={(e) => setConnectApiKey(e.target.value)}
                placeholder="Enter supplier API token or leave blank for demo key"
                className="w-full px-3 py-2 text-sm border border-black/25"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-black mb-1">
                Default Retail Markup Rule (%)
              </label>
              <input
                type="number"
                min={10}
                max={500}
                value={connectMarkup}
                onChange={(e) => setConnectMarkup(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-black/25 tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConnectModalProvider(null)}
                className="px-4 py-2 text-xs font-semibold border border-black/25 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onUpdateDropshipper(connectModalProvider.id, {
                    status: 'connected',
                    apiKey: connectApiKey,
                    markupPercent: connectMarkup,
                    syncNow: true,
                  });
                  notify(`${connectModalProvider.name} connected and synced.`);
                  setConnectModalProvider(null);
                }}
                className="px-5 py-2 text-xs font-semibold bg-black text-white hover:bg-[#8B6F63] cursor-pointer"
              >
                Save &amp; Connect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Dropshipper Modal */}
      {newSupplierOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Connect Custom Dropshipper"
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newSupplier.name.trim()) return;
              await onAddDropshipper(newSupplier);
              setNewSupplierOpen(false);
              notify(`Connected custom supplier "${newSupplier.name}".`);
            }}
            className="bg-white border border-black/15 w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <h3 className="text-base font-semibold text-black">Connect Custom Supplier</h3>
              <button
                type="button"
                onClick={() => setNewSupplierOpen(false)}
                aria-label="Close custom supplier modal"
                className="p-1 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Supplier Name</label>
              <input
                type="text"
                required
                value={newSupplier.name}
                onChange={(e) => setNewSupplier((s) => ({ ...s, name: e.target.value }))}
                placeholder="e.g. Milan Textile Direct"
                className="w-full px-3 py-2 text-sm border border-black/25"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Region</label>
                <input
                  type="text"
                  value={newSupplier.region}
                  onChange={(e) => setNewSupplier((s) => ({ ...s, region: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-black/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Markup (%)</label>
                <input
                  type="number"
                  value={newSupplier.markupPercent}
                  onChange={(e) =>
                    setNewSupplier((s) => ({ ...s, markupPercent: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 text-sm border border-black/25 tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">API Endpoint URL</label>
              <input
                type="url"
                value={newSupplier.apiEndpoint}
                onChange={(e) => setNewSupplier((s) => ({ ...s, apiEndpoint: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono border border-black/25"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewSupplierOpen(false)}
                className="px-4 py-2 text-xs font-semibold border border-black/25 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-black text-white hover:bg-[#8B6F63] cursor-pointer"
              >
                Connect &amp; Sync
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Link Custom Alibaba / Daraz / Supplier SKU Modal */}
      {feedModalProvider && onAddFeedItemToDropshipper && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Link SKU to ${feedModalProvider.name}`}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setFeedModalError('');
              if (uploadsInFlight > 0) {
                setFeedModalError('Please wait for image upload to finish before saving SKU.');
                return;
              }
              if (!feedForm.title.trim()) {
                setFeedModalError('Product title is required.');
                return;
              }
              setSavingFeed(true);
              try {
                await onAddFeedItemToDropshipper(feedModalProvider.id, feedForm);
                notify(`Linked SKU "${feedForm.title.toUpperCase()}" to ${feedModalProvider.name}.`);
                setFeedModalProvider(null);
              } catch (err) {
                setFeedModalError(
                  err instanceof Error ? err.message : 'Could not save SKU to supplier feed.'
                );
              } finally {
                setSavingFeed(false);
              }
            }}
            className="bg-white border border-black/15 w-full max-w-lg p-6 space-y-4 my-6"
          >
            <div className="flex items-center justify-between pb-3 border-b border-black/10">
              <div>
                <h3 className="text-base font-semibold text-black">
                  Link Product SKU · {feedModalProvider.name}
                </h3>
                <p className="text-[11px] text-black/60">
                  Add an Alibaba.com, Daraz.pk, or wholesale item directly to this supplier feed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFeedModalError('');
                  setFeedModalProvider(null);
                }}
                aria-label="Close SKU link modal"
                className="p-1 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedModalError && (
              <div
                role="alert"
                className="p-3 bg-red-50 border border-red-200 text-xs font-medium text-red-700"
              >
                {feedModalError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={feedForm.title}
                  onChange={(e) => setFeedForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. EMBROIDERED 3-PC LAWN SUITE"
                  className="w-full px-3 py-2 text-xs border border-black/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Marketplace SKU</label>
                <input
                  type="text"
                  value={feedForm.supplierSku}
                  onChange={(e) => setFeedForm((f) => ({ ...f, supplierSku: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono border border-black/25"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Wholesale Cost</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={feedForm.supplierCost || ''}
                  onChange={(e) =>
                    setFeedForm((f) => ({
                      ...f,
                      supplierCost: e.target.value === '' ? 0 : Number(e.target.value),
                    }))
                  }
                  className="w-full px-2.5 py-2 text-xs border border-black/25 tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Department</label>
                <select
                  value={feedForm.category}
                  onChange={(e) =>
                    setFeedForm((f) => ({ ...f, category: e.target.value as ProductCategory }))
                  }
                  className="w-full px-2 py-2 text-xs border border-black/25 bg-white"
                >
                  <option value="New Arrivals">New Arrivals</option>
                  <option value="Stitched">Stitched</option>
                  <option value="Unstitched">Unstitched</option>
                  <option value="Luxury Pret">Luxury Pret</option>
                  <option value="Formals">Formals</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sub-Category</label>
                <select
                  value={feedForm.subCategory}
                  onChange={(e) =>
                    setFeedForm((f) => ({
                      ...f,
                      subCategory: e.target.value as ProductSubCategory,
                    }))
                  }
                  className="w-full px-2 py-2 text-xs border border-black/25 bg-white"
                >
                  <option value="3-Piece Stitched">3-Piece Stitched</option>
                  <option value="2-Piece Stitched">2-Piece Stitched</option>
                  <option value="3-Piece Unstitched">3-Piece Unstitched</option>
                  <option value="2-Piece Unstitched">2-Piece Unstitched</option>
                  <option value="Luxury Pret">Luxury Pret</option>
                  <option value="Festive Formals">Festive Formals</option>
                  <option value="Co-Ords & Kurtis">Co-Ords &amp; Kurtis</option>
                  <option value="Lawn & Cotton">Lawn &amp; Cotton</option>
                  <option value="Silk & Organza">Silk &amp; Organza</option>
                  <option value="Velvet">Velvet</option>
                  <option value="Dupattas & Shawls">Dupattas &amp; Shawls</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Audience</label>
                <select
                  value={feedForm.gender}
                  onChange={(e) =>
                    setFeedForm((f) => ({ ...f, gender: e.target.value as ProductGender }))
                  }
                  className="w-full px-2 py-2 text-xs border border-black/25 bg-white"
                >
                  <option value="WOMEN">WOMEN</option>
                </select>
              </div>
            </div>

            <ImageAssetField
              label="Supplier Product Photo"
              allowSvg
              value={feedForm.image}
              onUploadFile={uploadAsset}
              onChange={(url) => setFeedForm((f) => ({ ...f, image: url }))}
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-black/10">
              <button
                type="button"
                disabled={savingFeed}
                onClick={() => {
                  setFeedModalError('');
                  setFeedModalProvider(null);
                }}
                className="px-4 py-2 text-xs font-semibold border border-black/25 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingFeed}
                className="px-5 py-2 text-xs font-semibold bg-[#8B6F63] text-white hover:bg-black disabled:opacity-60 cursor-pointer"
              >
                {savingFeed ? 'Saving SKU...' : 'Save SKU to Feed'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
