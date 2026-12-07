import http from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createApiApp,
  hashPasscode,
  sanitizeImageUrl,
  signOwnerToken,
  verifyOwnerToken,
  verifyPasscodeHash,
} from './app';

test('hashPasscode and verifyPasscodeHash verify matching passcodes and reject wrong ones', () => {
  const hash = hashPasscode('avor-secret-2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPasscodeHash('avor-secret-2026', hash), true);
  assert.equal(verifyPasscodeHash('wrong-passcode', hash), false);
  assert.equal(verifyPasscodeHash('avor-secret-2026', 'malformed'), false);
});

test('signOwnerToken and verifyOwnerToken verify valid tokens and reject tampered tokens', () => {
  const token = signOwnerToken('izhanali3335@gmail.com');
  assert.equal(verifyOwnerToken(token), true);
  assert.equal(verifyOwnerToken(`${token}x`), false);
  assert.equal(verifyOwnerToken('invalid.token'), false);
  assert.equal(verifyOwnerToken(undefined), false);
});

test('sanitizeImageUrl allows root paths, svg presets, and http/https URLs while rejecting unsafe schemes', () => {
  assert.equal(
    sanitizeImageUrl('/src/assets/images/hero_poprix_campaign_1796288216808.jpg'),
    '/src/assets/images/hero_poprix_campaign_1796288216808.jpg'
  );
  assert.equal(sanitizeImageUrl('svg:chelsea-boot'), 'svg:chelsea-boot');
  assert.equal(sanitizeImageUrl('https://cdn.example.com/jacket.jpg'), 'https://cdn.example.com/jacket.jpg');
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(sanitizeImageUrl('   '), undefined);
});

test('Owner HTTP login, Bearer auth, and OWNER_PASSCODE work end-to-end', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevSecret = process.env.OWNER_SESSION_SECRET;
  process.env.OWNER_PASSCODE = 'avor-test-999';
  process.env.OWNER_SESSION_SECRET = 'test-signing-secret-at-least-32-chars-long';

  const app = createApiApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const statusRes = await fetch(`${baseUrl}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as { source: string; authenticated: boolean };
    assert.equal(statusJson.source, 'env');
    assert.equal(statusJson.authenticated, false);

    const badLoginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'wrong-code' }),
    });
    assert.equal(badLoginRes.status, 401);

    const goodLoginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'avor-test-999' }),
    });
    assert.equal(goodLoginRes.status, 200);
    const loginJson = (await goodLoginRes.json()) as { token?: string };
    assert.ok(loginJson.token && loginJson.token.includes('.'));

    const unauthStoreRes = await fetch(`${baseUrl}/api/owner/store`);
    assert.equal(unauthStoreRes.status, 401);

    const authStoreRes = await fetch(`${baseUrl}/api/owner/store`, {
      headers: { Authorization: `Bearer ${loginJson.token}` },
    });
    assert.equal(authStoreRes.status, 200);
    const storeJson = (await authStoreRes.json()) as { products: unknown[]; dropshippers: unknown[] };
    assert.ok(Array.isArray(storeJson.products) && storeJson.products.length > 0);
    assert.ok(Array.isArray(storeJson.dropshippers) && storeJson.dropshippers.length > 0);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevSecret === undefined) delete process.env.OWNER_SESSION_SECRET;
    else process.env.OWNER_SESSION_SECRET = prevSecret;
  }
});

test('Getter-only req.body (Vercel @vercel/node behavior) handles GET /api/owner/status and POST /api/owner/login without TypeError 500 or stream hang', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  process.env.OWNER_PASSCODE = 'vercel-pass-2026';

  const app = createApiApp();
  // Wrap app to simulate @vercel/node getter-only req.body property (no setter, throws TypeError if mutated directly)
  const vercelWrapper = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      const parsedOrEmpty = raw ? JSON.parse(raw) : '';
      Object.defineProperty(req, 'body', {
        get() {
          return parsedOrEmpty;
        },
        configurable: true,
        enumerable: true,
      });
      app(req as never, res as never);
    });
  });

  await new Promise<void>((resolve) => vercelWrapper.listen(0, '127.0.0.1', resolve));

  try {
    const port = (vercelWrapper.address() as AddressInfo).port;
    const statusRes = await fetch(`http://127.0.0.1:${port}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as { source: string };
    assert.equal(statusJson.source, 'env');

    const res = await fetch(`http://127.0.0.1:${port}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'vercel-pass-2026' }),
    });
    assert.equal(res.status, 200);
    const payload = (await res.json()) as { token?: string };
    assert.ok(payload.token);
  } finally {
    await new Promise<void>((resolve) => vercelWrapper.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
  }
});

test('Built api/index.cjs exports a working Vercel CommonJS handler', async () => {
  const { createRequire } = await import('node:module');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const cjsPath = path.resolve(process.cwd(), 'api/index.cjs');
  assert.ok(fs.existsSync(cjsPath), 'api/index.cjs must be generated by npm run build');

  const reqFn = createRequire(import.meta.url);
  const cjsHandler = reqFn(cjsPath) as ((req: http.IncomingMessage, res: http.ServerResponse) => void) & {
    default?: (req: http.IncomingMessage, res: http.ServerResponse) => void;
  };
  assert.equal(typeof cjsHandler, 'function');
  assert.equal(typeof cjsHandler.default, 'function');

  const prevPass = process.env.OWNER_PASSCODE;
  process.env.OWNER_PASSCODE = 'cjs-vercel-2026';

  const srv = http.createServer((req, res) => cjsHandler(req, res));
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  try {
    const port = (srv.address() as AddressInfo).port;
    const statusRes = await fetch(`http://127.0.0.1:${port}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const loginRes = await fetch(`http://127.0.0.1:${port}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'cjs-vercel-2026' }),
    });
    assert.equal(loginRes.status, 200);
    const body = (await loginRes.json()) as { token?: string };
    assert.ok(body.token);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
  }
});
