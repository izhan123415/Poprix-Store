import http from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  collectReferencedUploadFilenames,
  createApiApp,
  extractUploadFilename,
  hashPasscode,
  resolveImageMeta,
  resolveMediaMeta,
  resolveVideoMeta,
  sanitizeImageUrl,
  sanitizeVideoUrl,
  signOwnerToken,
  validatePasscodeStrength,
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
  const token = signOwnerToken('avorclo252@gmail.com');
  assert.equal(verifyOwnerToken(token), true);
  assert.equal(verifyOwnerToken(`${token}x`), false);
  assert.equal(verifyOwnerToken('invalid.token'), false);
  assert.equal(verifyOwnerToken(undefined), false);
});

test('sanitizeImageUrl allows root paths, svg presets, and http/https URLs while rejecting unsafe schemes', () => {
  assert.equal(
    sanitizeImageUrl('/src/assets/images/hero_womens_couture_1797526561879.jpg'),
    '/src/assets/images/hero_womens_couture_1797526561879.jpg'
  );
  assert.equal(sanitizeImageUrl('svg:chelsea-boot'), 'svg:chelsea-boot');
  assert.equal(sanitizeImageUrl('https://cdn.example.com/suit.jpg'), 'https://cdn.example.com/suit.jpg');
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(sanitizeImageUrl('   '), undefined);
});

test('Owner HTTP login, Bearer auth, and OWNER_PASSCODE work end-to-end', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  const prevSecret = process.env.OWNER_SESSION_SECRET;
  process.env.OWNER_PASSCODE = 'avor-test-999';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';
  process.env.OWNER_SESSION_SECRET = 'test-signing-secret-at-least-32-chars-long';

  const app = createApiApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const statusRes = await fetch(`${baseUrl}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as {
      source: string;
      authenticated: boolean;
      ownerEmail?: string;
    };
    assert.equal(statusJson.source, 'env');
    assert.equal(statusJson.authenticated, false);
    assert.equal('ownerEmail' in statusJson, false);

    const wrongEmailRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'attacker@example.com', passcode: 'avor-test-999' }),
    });
    assert.equal(wrongEmailRes.status, 401);

    const badLoginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'wrong-code' }),
    });
    assert.equal(badLoginRes.status, 401);

    const goodLoginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'avor-test-999' }),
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
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
    if (prevSecret === undefined) delete process.env.OWNER_SESSION_SECRET;
    else process.env.OWNER_SESSION_SECRET = prevSecret;
  }
});

test('Getter-only req.body (Vercel @vercel/node behavior) handles GET /api/owner/status and POST /api/owner/login without TypeError 500 or stream hang', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'vercel-pass-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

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
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'vercel-pass-2026' }),
    });
    assert.equal(res.status, 200);
    const payload = (await res.json()) as { token?: string };
    assert.ok(payload.token);
  } finally {
    await new Promise<void>((resolve) => vercelWrapper.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('Built api/index.js exports a working Vercel ESM handler', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const esmPath = path.resolve(process.cwd(), 'api/index.js');
  assert.ok(fs.existsSync(esmPath), 'api/index.js must be generated by npm run build');

  const mod = (await import(pathToFileURL(esmPath).href)) as {
    default?: (req: http.IncomingMessage, res: http.ServerResponse) => void;
    handler?: (req: http.IncomingMessage, res: http.ServerResponse) => void;
  };
  const fn = mod.default || mod.handler;
  assert.equal(typeof fn, 'function');

  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'esm-vercel-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const srv = http.createServer((req, res) => fn!(req, res));
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  try {
    const port = (srv.address() as AddressInfo).port;
    const statusRes = await fetch(`http://127.0.0.1:${port}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const loginRes = await fetch(`http://127.0.0.1:${port}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'esm-vercel-2026' }),
    });
    assert.equal(loginRes.status, 200);
    const body = (await loginRes.json()) as { token?: string };
    assert.ok(body.token);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('POST and PATCH /api/products persist custom sizeChart, careInstructions, colors, sizes, and stockBySize', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'catalog-test-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;
    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'catalog-test-2026' }),
    });
    const { token } = (await loginRes.json()) as { token: string };

    const createRes = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'ATELIER EMBROIDERED SILK PRET',
        subtitle: '3-PIECE STITCHED | WOMEN',
        sku: 'AVR-TEST-901',
        category: 'Stitched',
        subCategory: '3-Piece Stitched',
        gender: 'WOMEN',
        collection: 'Couture Line',
        price: 6800,
        costPrice: 2400,
        description: 'Fine woven pure raw silk three-piece suit engineered for clean drape.',
        fabric: '100% Pure Raw Silk',
        fit: 'Tailored A-Line Fit',
        modelInfo: "Model 5'7 wears S",
        careInstructions: ['Dry clean recommended', 'Reshape while damp'],
        sizes: ['S', 'M', 'L'],
        stockBySize: { S: 9, M: 14, L: 6 },
        colors: [
          { name: 'Ivory Cream', hex: '#F9F7F3', stock: 18 },
          { name: 'Taupe Brown', hex: '#8B6F63', stock: 11 },
        ],
        sizeChartNote: 'Garment measurements in inches',
        sizeChart: [
          {
            size: 'S',
            chest: '39"',
            length: '27.0"',
            shoulder: '17.0"',
            hip: '40"',
            shirtCut: '3.0m Shirt',
            trouserCut: '2.5m Trouser',
            dupattaCut: '2.5m Dupatta',
          },
          { size: 'M', chest: '41"', length: '28.0"', shoulder: '17.8"', hip: '42"' },
        ],
        badgeText: 'Limited',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()) as {
      id: string;
      sizeChart?: Array<{
        size: string;
        chest?: string;
        hip?: string;
        shirtCut?: string;
        trouserCut?: string;
        dupattaCut?: string;
      }>;
      sizeChartNote?: string;
      stockBySize: Record<string, number>;
      careInstructions: string[];
      badgeText?: string;
    };
    assert.equal(created.sizeChart?.length, 2);
    assert.equal(created.sizeChart?.[0]?.chest, '39"');
    assert.equal(created.sizeChart?.[0]?.hip, '40"');
    assert.equal(created.sizeChart?.[0]?.shirtCut, '3.0m Shirt');
    assert.equal(created.sizeChart?.[0]?.trouserCut, '2.5m Trouser');
    assert.equal(created.sizeChart?.[0]?.dupattaCut, '2.5m Dupatta');
    assert.equal(created.sizeChartNote, 'Garment measurements in inches');
    assert.equal(created.stockBySize.M, 14);
    assert.equal(created.careInstructions.length, 2);
    assert.equal(created.badgeText, 'Limited');

    const patchRes = await fetch(`${baseUrl}/api/products/${created.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        sizes: ['S', 'M', 'L', 'XL'],
        stockBySize: { S: 9, M: 12, L: 6, XL: 4 },
        sizeChart: [
          { size: 'S', chest: '40"', length: '27.5"' },
          { size: 'M', chest: '42"', length: '28.5"' },
          { size: 'XL', chest: '46"', length: '30.5"' },
        ],
      }),
    });
    assert.equal(patchRes.status, 200);
    const updated = (await patchRes.json()) as {
      sizes: string[];
      stockBySize: Record<string, number>;
      sizeChart?: Array<{ size: string; chest?: string }>;
    };
    assert.deepEqual(updated.sizes, ['S', 'M', 'L', 'XL']);
    assert.equal(updated.stockBySize.XL, 4);
    assert.equal(updated.sizeChart?.length, 3);
    assert.equal(updated.sizeChart?.[2]?.chest, '46"');

    // Cleanup test product so seed DB file stays clean
    const delRes = await fetch(`${baseUrl}/api/products/${created.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('validatePasscodeStrength enforces strong passcodes and rejects short or common ones', () => {
  assert.ok(validatePasscodeStrength('short'));
  assert.ok(validatePasscodeStrength('poprix123'));
  assert.ok(validatePasscodeStrength('alllowercaseletters'));
  assert.ok(validatePasscodeStrength('OnlyLettersNoMix'));
  assert.equal(validatePasscodeStrength('AvorAtelier#2026'), null);
});

test('Public /api/store strips ownerEmail and costPrice, and brute-force + logout revocation protect Owner Studio', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'AvorStrong#2026!';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // Public catalog hides sensitive ownerEmail and costPrice
    const pubRes = await fetch(`${baseUrl}/api/store`);
    assert.equal(pubRes.status, 200);
    const pubJson = (await pubRes.json()) as {
      settings: { ownerEmail: string };
      products: Array<{ costPrice: number }>;
    };
    assert.equal(pubJson.settings.ownerEmail, '');
    assert.ok(pubJson.products.every((p) => p.costPrice === 0));

    // Sign in from a fresh forwarded IP, then revoke via /api/owner/logout
    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.10' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'AvorStrong#2026!' }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };

    const logoutRes = await fetch(`${baseUrl}/api/owner/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logoutRes.status, 200);

    const revokedStoreRes = await fetch(`${baseUrl}/api/owner/store`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(revokedStoreRes.status, 401);

    // 5 failed attempts from another IP trigger HTTP 429 lockout + Retry-After header
    for (let i = 0; i < 4; i++) {
      const failRes = await fetch(`${baseUrl}/api/owner/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.99' },
        body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: `bad-guess-${i}` }),
      });
      assert.equal(failRes.status, 401);
    }
    const lockoutRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.99' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'bad-guess-5' }),
    });
    assert.equal(lockoutRes.status, 429);
    assert.ok(Number(lockoutRes.headers.get('retry-after')) > 0);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('Production hosting locks public owner setup when OWNER_PASSCODE is unset and never leaks ownerEmail', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevVercel = process.env.VERCEL;
  const prevNodeEnv = process.env.NODE_ENV;
  delete process.env.OWNER_PASSCODE;
  process.env.VERCEL = '1';
  process.env.NODE_ENV = 'production';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const statusRes = await fetch(`${baseUrl}/api/owner/status`);
    assert.equal(statusRes.status, 200);
    const statusJson = (await statusRes.json()) as {
      source: string;
      authenticated: boolean;
      setupAllowed: boolean;
      ownerEmail?: string;
    };
    assert.equal(statusJson.source, 'locked');
    assert.equal(statusJson.authenticated, false);
    assert.equal(statusJson.setupAllowed, false);
    assert.equal('ownerEmail' in statusJson, false);

    const setupRes = await fetch(`${baseUrl}/api/owner/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'AttackerPass#2026' }),
    });
    assert.equal(setupRes.status, 403);

    const lockedLoginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'AttackerPass#2026' }),
    });
    assert.equal(lockedLoginRes.status, 503);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
  }
});

test('Email-first checkout, contact concierge routing, and owner email preview endpoints integrate cleanly with avorclo252@gmail.com', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'email-int-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // Storefront public settings use avorclo252@gmail.com for support while hiding ownerEmail
    const storeRes = await fetch(`${baseUrl}/api/store`);
    assert.equal(storeRes.status, 200);
    const storeJson = (await storeRes.json()) as {
      products: Array<{ id: string; sku: string; title: string; price: number; image: string }>;
      settings: { supportEmail: string; ownerEmail: string };
    };
    assert.equal(storeJson.settings.supportEmail, 'avorclo252@gmail.com');
    assert.equal(storeJson.settings.ownerEmail, '');

    // Place order without phone number (email-first checkout)
    const sampleProd = storeJson.products[0];
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          fullName: 'Amina Malik',
          email: 'amina@example.com',
          phone: '',
          address: 'House 14, Street 6, Sector F-7/2',
          city: 'Islamabad',
          postalCode: '44000',
          country: 'Pakistan',
        },
        items: [
          {
            productId: sampleProd.id,
            sku: sampleProd.sku,
            title: sampleProd.title,
            price: sampleProd.price,
            costPrice: 0,
            image: sampleProd.image,
            size: 'M',
            colorName: 'Jet Black',
            colorHex: '#000000',
            quantity: 1,
          },
        ],
        paymentMethod: 'cod',
      }),
    });
    assert.equal(orderRes.status, 201);
    const orderJson = (await orderRes.json()) as {
      id: string;
      orderNumber: string;
      customer: { email: string; phone?: string };
      emailDelivery: { ownerEmail: string };
    };
    assert.ok(orderJson.orderNumber.startsWith('AVR-'));
    assert.equal(orderJson.customer.email, 'amina@example.com');
    assert.equal(orderJson.customer.phone, '');
    assert.equal(orderJson.emailDelivery.ownerEmail, 'avorclo252@gmail.com');

    // Submit public concierge inquiry
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Amina Malik',
        email: 'amina@example.com',
        orderNumber: orderJson.orderNumber,
        message: 'Please confirm dispatch timing for size M.',
      }),
    });
    assert.equal(contactRes.status, 201);
    const contactJson = (await contactRes.json()) as { received: boolean; routedTo: string };
    assert.equal(contactJson.received, true);
    assert.equal(contactJson.routedTo, 'avorclo252@gmail.com');

    // Resend-email endpoint rejects unauthenticated requests
    const unauthResend = await fetch(`${baseUrl}/api/owner/orders/${orderJson.id}/resend-email`, {
      method: 'POST',
    });
    assert.equal(unauthResend.status, 401);

    // Owner email diagnostics and HTML preview endpoints require auth and return AVOR templates
    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'email-int-2026' }),
    });
    const { token } = (await loginRes.json()) as { token: string };

    // Verify order emailDelivery persisted in owner store and resend-email works authenticated
    const ownerStoreRes = await fetch(`${baseUrl}/api/owner/store`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(ownerStoreRes.status, 200);
    const ownerStoreJson = (await ownerStoreRes.json()) as {
      orders: Array<{ id: string; emailDelivery?: { ownerEmail: string } }>;
    };
    const savedOrder = ownerStoreJson.orders.find((o) => o.id === orderJson.id);
    assert.equal(savedOrder?.emailDelivery?.ownerEmail, 'avorclo252@gmail.com');

    const authResend = await fetch(`${baseUrl}/api/owner/orders/${orderJson.id}/resend-email`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(authResend.status, 200);
    const resendJson = (await authResend.json()) as {
      order: { id: string };
      emailDelivery: { ownerEmail: string };
    };
    assert.equal(resendJson.order.id, orderJson.id);
    assert.equal(resendJson.emailDelivery.ownerEmail, 'avorclo252@gmail.com');

    const emailStatusRes = await fetch(`${baseUrl}/api/owner/email-status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(emailStatusRes.status, 200);
    const emailStatusJson = (await emailStatusRes.json()) as {
      ownerEmail: string;
      diagnostic: string;
      envChecks: { hasOwnerEmail: boolean; hasSmtpUser: boolean; hasSmtpPass: boolean; hasResendKey: boolean };
    };
    assert.equal(emailStatusJson.ownerEmail, 'avorclo252@gmail.com');
    assert.ok(typeof emailStatusJson.diagnostic === 'string' && emailStatusJson.diagnostic.length > 0);
    assert.equal(typeof emailStatusJson.envChecks.hasSmtpUser, 'boolean');

    // Test sample_order email dispatch mode returns structured summary
    const sampleOrderTestRes = await fetch(`${baseUrl}/api/owner/test-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ recipient: 'avorclo252@gmail.com', mode: 'sample_order' }),
    });
    assert.equal(sampleOrderTestRes.status, 200);
    const sampleOrderTestJson = (await sampleOrderTestRes.json()) as {
      ownerEmail: string;
      summary: { ownerEmail: string };
    };
    assert.equal(sampleOrderTestJson.ownerEmail, 'avorclo252@gmail.com');
    assert.equal(sampleOrderTestJson.summary.ownerEmail, 'avorclo252@gmail.com');

    const previewRes = await fetch(`${baseUrl}/api/owner/email-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(previewRes.status, 200);
    const previewJson = (await previewRes.json()) as {
      customerSubject: string;
      customerHtml: string;
      ownerHtml: string;
    };
    assert.match(previewJson.customerSubject, /Thank you for your AVOR order/);
    assert.ok(previewJson.customerHtml.includes('avorclo252@gmail.com'));
    assert.ok(previewJson.ownerHtml.includes('avorclo252@gmail.com'));

    // Clean up test order from local DB file
    const { readStoreData, writeStoreData } = await import('./storeData');
    const storeState = readStoreData();
    storeState.orders = storeState.orders.filter((o) => o.id !== orderJson.id);
    writeStoreData(storeState);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('Alibaba.com, Daraz.pk & Pakistan National Express Hub connectors and POST /api/dropshippers/:id/feed work cleanly', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'marketplace-test-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // Unauthenticated feed linking must return 401
    const unauthFeed = await fetch(`${baseUrl}/api/dropshippers/ds_alibaba/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'UNAUTH TEE', supplierCost: 2000 }),
    });
    assert.equal(unauthFeed.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'marketplace-test-2026' }),
    });
    const { token } = (await loginRes.json()) as { token: string };

    const ownerStoreRes = await fetch(`${baseUrl}/api/owner/store`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const ownerStoreJson = (await ownerStoreRes.json()) as {
      dropshippers: Array<{ id: string; name: string }>;
    };
    const ids = ownerStoreJson.dropshippers.map((d) => d.id);
    assert.ok(ids.includes('ds_alibaba'));
    assert.ok(ids.includes('ds_daraz'));
    assert.ok(ids.includes('ds_local_pakistan'));
    assert.equal(ids.includes('ds_local_lahore'), false);

    // Link custom SKU to Alibaba feed and verify persistence
    const testSku = `ALB-TEST-${Date.now()}`;
    const linkRes = await fetch(`${baseUrl}/api/dropshippers/ds_alibaba/feed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        supplierSku: testSku,
        title: 'ALIBABA TEST SILK 3-PC SUIT',
        category: 'Stitched',
        subCategory: '3-Piece Stitched',
        gender: 'WOMEN',
        supplierCost: 3000,
      }),
    });
    assert.equal(linkRes.status, 201);
    const linked = (await linkRes.json()) as { item: { supplierSku: string; title: string } };
    assert.equal(linked.item.supplierSku, testSku);
    assert.equal(linked.item.title, 'ALIBABA TEST SILK 3-PC SUIT');

    // Clean up test feed item from local DB file
    const { readStoreData, writeStoreData } = await import('./storeData');
    const storeState = readStoreData();
    const alibaba = storeState.dropshippers.find((d) => d.id === 'ds_alibaba');
    if (alibaba) {
      alibaba.catalogFeed = alibaba.catalogFeed.filter((item) => item.supplierSku !== testSku);
      writeStoreData(storeState);
    }
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('API routes return Cache-Control: no-store, storageMode, newest-first orders, and collision-free ephemeral order IDs', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  const prevVercel = process.env.VERCEL;
  process.env.OWNER_PASSCODE = 'nostore-test-2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';
  process.env.VERCEL = '1';

  const fs = await import('node:fs');
  const tmpDbPath = '/tmp/avor-data/avor-db.json';
  if (fs.existsSync(tmpDbPath)) {
    fs.unlinkSync(tmpDbPath);
  }

  const appA = createApiApp();
  const appB = createApiApp();
  const srvA = http.createServer(appA);
  const srvB = http.createServer(appB);
  await Promise.all([
    new Promise<void>((resolve) => srvA.listen(0, '127.0.0.1', resolve)),
    new Promise<void>((resolve) => srvB.listen(0, '127.0.0.1', resolve)),
  ]);

  try {
    const urlA = `http://127.0.0.1:${(srvA.address() as AddressInfo).port}`;
    const urlB = `http://127.0.0.1:${(srvB.address() as AddressInfo).port}`;

    const storeRes = await fetch(`${urlA}/api/store`);
    assert.equal(storeRes.status, 200);
    assert.match(storeRes.headers.get('cache-control') || '', /no-store/);
    const storeJson = (await storeRes.json()) as {
      storageMode?: string;
      products: Array<{ id: string; sku: string; title: string; price: number; image: string }>;
    };
    assert.equal(storeJson.storageMode, 'ephemeral');
    const sampleProd = storeJson.products[0];

    const placeOrder = async (baseUrl: string, name: string, email: string) => {
      const res = await fetch(`${baseUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: name,
            email,
            phone: '',
            address: 'House 20, Gulberg III',
            city: 'Lahore',
            postalCode: '54660',
            country: 'Pakistan',
          },
          items: [
            {
              productId: sampleProd.id,
              sku: sampleProd.sku,
              title: sampleProd.title,
              price: sampleProd.price,
              costPrice: 0,
              image: sampleProd.image,
              size: 'M',
              colorName: 'Obsidian Black',
              colorHex: '#000000',
              quantity: 1,
            },
          ],
          paymentMethod: 'cod',
        }),
      });
      assert.equal(res.status, 201);
      return (await res.json()) as { id: string; orderNumber: string };
    };

    const order1 = await placeOrder(urlA, 'First Customer', 'first@example.com');
    const order2 = await placeOrder(urlB, 'Second Customer', 'second@example.com');

    assert.notEqual(order1.id, order2.id);
    assert.match(order1.orderNumber, /^AVR-\d{6}$/);
    assert.match(order2.orderNumber, /^AVR-\d{6}$/);

    const loginRes = await fetch(`${urlA}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'nostore-test-2026' }),
    });
    const { token } = (await loginRes.json()) as { token: string };

    const ownerStoreRes = await fetch(`${urlA}/api/owner/store`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(ownerStoreRes.status, 200);
    assert.match(ownerStoreRes.headers.get('cache-control') || '', /no-store/);
    const ownerStoreJson = (await ownerStoreRes.json()) as {
      storageMode?: string;
      orders: Array<{ id: string; createdAt: string }>;
    };
    assert.equal(ownerStoreJson.storageMode, 'ephemeral');
    assert.ok(ownerStoreJson.orders.length >= 2);
    for (let i = 1; i < ownerStoreJson.orders.length; i++) {
      const prevTs = Date.parse(ownerStoreJson.orders[i - 1].createdAt);
      const currTs = Date.parse(ownerStoreJson.orders[i].createdAt);
      assert.ok(prevTs >= currTs, 'Orders in /api/owner/store must be sorted newest-first');
    }
  } finally {
    await Promise.all([
      new Promise<void>((resolve) => srvA.close(() => resolve())),
      new Promise<void>((resolve) => srvB.close(() => resolve())),
    ]);
    if (fs.existsSync(tmpDbPath)) {
      fs.unlinkSync(tmpDbPath);
    }
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
  }
});
test('resolveImageMeta and upload endpoints support all image formats, chunked up to 100 MB, and /uploads serving', async () => {
  assert.deepEqual(resolveImageMeta('banner.avif', 'application/octet-stream'), {
    ext: 'avif',
    contentType: 'image/avif',
  });
  assert.deepEqual(resolveImageMeta('hero.heic', ''), {
    ext: 'heic',
    contentType: 'image/heic',
  });
  assert.deepEqual(resolveImageMeta('photo.svg', 'image/svg+xml'), {
    ext: 'svg',
    contentType: 'image/svg+xml',
  });
  assert.equal(resolveImageMeta('evil.html', 'text/html'), null);
  assert.equal(sanitizeImageUrl('uploads/banner-123.webp'), '/uploads/banner-123.webp');
  assert.ok(sanitizeImageUrl('data:image/avif;base64,AAAA'));

  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'upload-test-2026!';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const fs = await import('node:fs');
  const path = await import('node:path');
  const { getStoragePaths } = await import('./storeData');
  const createdFiles: string[] = [];

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'upload-test-2026!' }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };

    // 1. Compact raw binary upload (<= 520 KB, e.g., AVIF banner) embeds durably as base64 data URI
    const sampleBytes = Buffer.from('AVIF-BANNER-PAYLOAD-TEST-123456');
    const rawRes = await fetch(`${baseUrl}/api/owner/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Name': encodeURIComponent('Spring Banner 2026.avif'),
        'X-Mime-Type': 'image/avif',
        Authorization: `Bearer ${token}`,
      },
      body: sampleBytes,
    });
    assert.equal(rawRes.status, 201);
    const rawJson = (await rawRes.json()) as { url: string; mimeType: string; size: number };
    assert.equal(rawJson.url, `data:image/avif;base64,${sampleBytes.toString('base64')}`);
    assert.equal(rawJson.size, sampleBytes.byteLength);

    // 2. Reject files > 100 MB in chunked upload init
    const overLimitRes = await fetch(`${baseUrl}/api/owner/upload/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        filename: 'huge-banner.png',
        mimeType: 'image/png',
        totalSize: 100 * 1024 * 1024 + 1,
      }),
    });
    assert.equal(overLimitRes.status, 413);

    // 3. Multi-chunk binary upload (> 520 KB) serves via /uploads/:filename and /api/uploads/:filename
    const partA = Buffer.alloc(1024 * 320, 0x41);
    const partB = Buffer.alloc(1024 * 240, 0x42);
    const totalExpected = Buffer.concat([partA, partB]);

    const initRes = await fetch(`${baseUrl}/api/owner/upload/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        filename: 'flagship-hero.webp',
        mimeType: 'image/webp',
        totalSize: totalExpected.byteLength,
      }),
    });
    assert.equal(initRes.status, 201);
    const { uploadId } = (await initRes.json()) as { uploadId: string };

    const chunk1Res = await fetch(`${baseUrl}/api/owner/upload/chunk?uploadId=${uploadId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        Authorization: `Bearer ${token}`,
      },
      body: partA,
    });
    assert.equal(chunk1Res.status, 200);

    const chunk2Res = await fetch(`${baseUrl}/api/owner/upload/chunk?uploadId=${uploadId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        Authorization: `Bearer ${token}`,
      },
      body: partB,
    });
    assert.equal(chunk2Res.status, 200);

    const completeRes = await fetch(`${baseUrl}/api/owner/upload/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ uploadId }),
    });
    assert.equal(completeRes.status, 201);
    const completeJson = (await completeRes.json()) as { url: string; size: number };
    assert.ok(completeJson.url.startsWith('/uploads/') && completeJson.url.endsWith('.webp'));
    assert.equal(completeJson.size, totalExpected.byteLength);
    createdFiles.push(path.basename(completeJson.url));

    const fetchAssembled = await fetch(`${baseUrl}${completeJson.url}`);
    assert.equal(fetchAssembled.status, 200);
    assert.equal(fetchAssembled.headers.get('content-type'), 'image/webp');
    assert.deepEqual(Buffer.from(await fetchAssembled.arrayBuffer()), totalExpected);

    const fetchApiUploaded = await fetch(`${baseUrl}/api${completeJson.url}`);
    assert.equal(fetchApiUploaded.status, 200);
    assert.deepEqual(Buffer.from(await fetchApiUploaded.arrayBuffer()), totalExpected);

    // 4. Save durable uploaded data URI into heroSlides via PATCH /api/settings and verify GET /api/store
    const preStoreRes = await fetch(`${baseUrl}/api/store`);
    const preStoreJson = (await preStoreRes.json()) as {
      settings: { heroSlides: Array<{ id: string; image: string; title: string; subtitle: string; ctaLabel: string }> };
    };
    const originalHeroSlides = preStoreJson.settings.heroSlides;
    const updatedSlides = originalHeroSlides.map((s, idx) =>
      idx === 0 ? { ...s, image: rawJson.url } : s
    );
    const patchSettingsRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ heroSlides: updatedSlides }),
    });
    assert.equal(patchSettingsRes.status, 200);
    const postStoreRes = await fetch(`${baseUrl}/api/store`);
    const postStoreJson = (await postStoreRes.json()) as {
      settings: { heroSlides: Array<{ image: string }>; settingsUpdatedAt?: string };
    };
    assert.equal(postStoreJson.settings.heroSlides[0].image, rawJson.url);
    assert.ok(postStoreJson.settings.settingsUpdatedAt);

    // Restore original heroSlides
    await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ heroSlides: originalHeroSlides }),
    });

    // 5. Missing upload returns clean 404 JSON instead of HTML fallback
    const missingRes = await fetch(`${baseUrl}/uploads/nonexistent-image-999.png`);
    assert.equal(missingRes.status, 404);
  } finally {
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    const uploadDir = getStoragePaths().uploadDir;
    for (const f of createdFiles) {
      const p = path.join(uploadDir, f);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('Product image validation, data-URI gallery preservation, banner settings updates, and deterministic passcode token signing work end-to-end', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  const prevSecret = process.env.OWNER_SESSION_SECRET;
  process.env.OWNER_PASSCODE = 'DeterministicTestPass#2026';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';
  delete process.env.OWNER_SESSION_SECRET;

  const appA = createApiApp();
  const appB = createApiApp();
  const srvA = http.createServer(appA);
  const srvB = http.createServer(appB);
  await Promise.all([
    new Promise<void>((resolve) => srvA.listen(0, '127.0.0.1', resolve)),
    new Promise<void>((resolve) => srvB.listen(0, '127.0.0.1', resolve)),
  ]);

  let createdProductId: string | null = null;
  let originalSettings: Record<string, unknown> | null = null;
  let ownerToken = '';

  try {
    const urlA = `http://127.0.0.1:${(srvA.address() as AddressInfo).port}`;
    const urlB = `http://127.0.0.1:${(srvB.address() as AddressInfo).port}`;

    // Login on instance A and verify token works on separate instance B even without OWNER_SESSION_SECRET
    const loginRes = await fetch(`${urlA}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'avorclo252@gmail.com',
        passcode: 'DeterministicTestPass#2026',
      }),
    });
    assert.equal(loginRes.status, 200);
    ownerToken = ((await loginRes.json()) as { token: string }).token;

    const verifyOnB = await fetch(`${urlB}/api/owner/store`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.equal(verifyOnB.status, 200);

    const storePre = (await verifyOnB.json()) as {
      settings: {
        categoryStripItems: Array<{ label: string; subCategory: string; image: string }>;
        sectionImages: { focusBanner: string; moodKnits: string; footwearBanner: string };
      };
    };
    originalSettings = JSON.parse(JSON.stringify(storePre.settings));

    // Reject invalid product image URL with HTTP 400
    const badProdRes = await fetch(`${urlB}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        title: 'INVALID IMAGE PROD',
        price: 4900,
        image: 'ftp://invalid-scheme/photo.png',
      }),
    });
    assert.equal(badProdRes.status, 400);

    // Create product with valid data:image/png;base64 main + gallery images
    const tinyPngDataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const goodProdRes = await fetch(`${urlB}/api/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        title: 'TEST UPLOADED DATAURI SUIT',
        category: 'Stitched',
        subCategory: '3-Piece Stitched',
        price: 7990,
        image: tinyPngDataUri,
        galleryImages: [tinyPngDataUri, '/uploads/sample-angle-2.webp'],
      }),
    });
    assert.equal(goodProdRes.status, 201);
    const created = (await goodProdRes.json()) as {
      id: string;
      image: string;
      galleryImages?: string[];
    };
    createdProductId = created.id;
    assert.equal(created.image, tinyPngDataUri);
    assert.deepEqual(created.galleryImages, [tinyPngDataUri, '/uploads/sample-angle-2.webp']);

    // Reject invalid banner image URL with HTTP 400 in PATCH /api/settings
    const badBannerRes = await fetch(`${urlB}/api/settings`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        sectionImages: { focusBanner: 'javascript:alert(1)' },
      }),
    });
    assert.equal(badBannerRes.status, 400);

    // Update categoryStripItems and sectionImages cleanly and verify GET /api/store reflects them
    const updatedCats = storePre.settings.categoryStripItems.map((c, i) =>
      i === 0 ? { ...c, image: tinyPngDataUri } : c
    );
    const goodSettingsRes = await fetch(`${urlB}/api/settings`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        categoryStripItems: updatedCats,
        sectionImages: { focusBanner: tinyPngDataUri },
      }),
    });
    assert.equal(goodSettingsRes.status, 200);

    const publicStoreRes = await fetch(`${urlA}/api/store`);
    const publicStoreJson = (await publicStoreRes.json()) as {
      settings: {
        categoryStripItems: Array<{ image: string }>;
        sectionImages: { focusBanner: string };
      };
    };
    assert.equal(publicStoreJson.settings.categoryStripItems[0].image, tinyPngDataUri);
    assert.equal(publicStoreJson.settings.sectionImages.focusBanner, tinyPngDataUri);
  } finally {
    const portA = (srvA.address() as AddressInfo | null)?.port;
    if (portA && ownerToken) {
      if (createdProductId) {
        await fetch(`http://127.0.0.1:${portA}/api/products/${createdProductId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${ownerToken}` },
        }).catch(() => {});
      }
      if (originalSettings) {
        await fetch(`http://127.0.0.1:${portA}/api/settings`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${ownerToken}`,
          },
          body: JSON.stringify(originalSettings),
        }).catch(() => {});
      }
    }
    await Promise.all([
      new Promise<void>((resolve) => srvA.close(() => resolve())),
      new Promise<void>((resolve) => srvB.close(() => resolve())),
    ]);
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
    if (prevSecret === undefined) delete process.env.OWNER_SESSION_SECRET;
    else process.env.OWNER_SESSION_SECRET = prevSecret;
  }
});

test('Bank Account IBAN settings, bank_transfer checkout with paymentReference, and SEO/AEO/GEO endpoints work end-to-end', async () => {
  const prevPass = process.env.OWNER_PASSCODE;
  const prevEmail = process.env.OWNER_EMAIL;
  process.env.OWNER_PASSCODE = 'BankSeoTest#2027!';
  process.env.OWNER_EMAIL = 'avorclo252@gmail.com';

  const app = createApiApp();
  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));

  let originalSettings: Record<string, unknown> | null = null;
  let createdOrderId: string | null = null;
  let ownerToken = '';

  try {
    const port = (srv.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // Verify /robots.txt, /sitemap.xml, and /llms.txt SEO/AEO/GEO endpoints
    const [robotsRes, sitemapRes, llmsRes] = await Promise.all([
      fetch(`${baseUrl}/robots.txt`),
      fetch(`${baseUrl}/sitemap.xml`),
      fetch(`${baseUrl}/llms.txt`),
    ]);
    assert.equal(robotsRes.status, 200);
    assert.equal(sitemapRes.status, 200);
    assert.equal(llmsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    const sitemapXml = await sitemapRes.text();
    const llmsTxt = await llmsRes.text();
    assert.ok(robotsTxt.includes('Sitemap:'));
    assert.ok(robotsTxt.includes('GPTBot'));
    assert.ok(sitemapXml.includes('<urlset'));
    assert.ok(llmsTxt.includes("AVOR Women's Fashion Pakistan"));

    const loginRes = await fetch(`${baseUrl}/api/owner/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'avorclo252@gmail.com', passcode: 'BankSeoTest#2027!' }),
    });
    assert.equal(loginRes.status, 200);
    ownerToken = ((await loginRes.json()) as { token: string }).token;

    const storePreRes = await fetch(`${baseUrl}/api/owner/store`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const storePre = (await storePreRes.json()) as {
      settings: Record<string, unknown>;
      products: Array<{ id: string; sku: string; title: string; price: number; image: string }>;
    };
    originalSettings = JSON.parse(JSON.stringify(storePre.settings));

    const saveBankRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        bankAccount: {
          enabled: true,
          bankName: 'Meezan Bank Limited',
          accountTitle: 'AVOR Atelier Pakistan',
          accountNumber: '0102-0109887766',
          iban: 'pk36mezn0002810109887766',
          instructions: 'Send receipt screenshot or Ref ID after transfer.',
        },
      }),
    });
    assert.equal(saveBankRes.status, 200);
    const savedSettings = (await saveBankRes.json()) as {
      bankAccount: { iban: string; bankName: string; accountNumber: string };
      settingsUpdatedAt?: string;
    };
    assert.equal(savedSettings.bankAccount.bankName, 'Meezan Bank Limited');
    assert.equal(savedSettings.bankAccount.iban, 'PK36MEZN0002810109887766');
    assert.ok(savedSettings.settingsUpdatedAt);

    const sampleProd = storePre.products[0];
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          fullName: 'Fatima Zahra',
          email: 'fatima@example.com',
          phone: '',
          address: 'Street 9, Cavalry Ground',
          city: 'Lahore',
          postalCode: '54810',
          country: 'Pakistan',
        },
        items: [
          {
            productId: sampleProd.id,
            sku: sampleProd.sku,
            title: sampleProd.title,
            price: sampleProd.price,
            costPrice: 0,
            image: sampleProd.image,
            size: 'S',
            colorName: 'Ivory Cream',
            colorHex: '#F9F7F3',
            quantity: 1,
          },
        ],
        paymentMethod: 'bank_transfer',
        paymentReference: 'RAAST-9988123',
      }),
    });
    assert.equal(orderRes.status, 201);
    const orderJson = (await orderRes.json()) as {
      id: string;
      paymentMethod: string;
      paymentStatus: string;
      paymentReference?: string;
    };
    createdOrderId = orderJson.id;
    assert.equal(orderJson.paymentMethod, 'bank_transfer');
    assert.equal(orderJson.paymentStatus, 'pending_transfer');
    assert.equal(orderJson.paymentReference, 'RAAST-9988123');

    // Card and wallet payment methods must be rejected (COD + IBAN Bank Transfer only)
    for (const disallowedMethod of ['card', 'wallet']) {
      const rejectedRes = await fetch(`${baseUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: 'Hira Bilal',
            email: 'hira@example.com',
            phone: '+92 321 5550199',
            address: 'Block 4 Gulshan',
            city: 'Karachi',
            postalCode: '75300',
            country: 'Pakistan',
          },
          items: [
            {
              productId: sampleProd.id,
              sku: sampleProd.sku,
              title: sampleProd.title,
              price: sampleProd.price,
              costPrice: 0,
              image: sampleProd.image,
              size: 'S',
              colorName: 'Ivory Cream',
              colorHex: '#F9F7F3',
              quantity: 1,
            },
          ],
          paymentMethod: disallowedMethod,
        }),
      });
      assert.equal(rejectedRes.status, 400);
    }
  } finally {
    const port = (srv.address() as AddressInfo | null)?.port;
    if (port && ownerToken && originalSettings) {
      await fetch(`http://127.0.0.1:${port}/api/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${ownerToken}`,
        },
        body: JSON.stringify(originalSettings),
      }).catch(() => {});
    }
    if (createdOrderId) {
      const { readStoreData, writeStoreData } = await import('./storeData');
      const db = readStoreData();
      db.orders = db.orders.filter((o) => o.id !== createdOrderId);
      writeStoreData(db);
    }
    await new Promise<void>((resolve) => srv.close(() => resolve()));
    if (prevPass === undefined) delete process.env.OWNER_PASSCODE;
    else process.env.OWNER_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.OWNER_EMAIL;
    else process.env.OWNER_EMAIL = prevEmail;
  }
});

test('resolveVideoMeta, resolveMediaMeta, and sanitizeVideoUrl accept safe hero videos and reject unsafe URLs', () => {
  assert.deepEqual(resolveVideoMeta('hero-campaign.mp4', ''), {
    ext: 'mp4',
    contentType: 'video/mp4',
    isVideo: true,
  });
  assert.deepEqual(resolveVideoMeta('clip', 'video/webm'), {
    ext: 'webm',
    contentType: 'video/webm',
    isVideo: true,
  });
  assert.equal(resolveVideoMeta('banner.png', 'image/png'), null);
  assert.equal(resolveMediaMeta('lookbook.mov', 'video/quicktime')?.isVideo, true);
  assert.equal(resolveMediaMeta('lookbook.webp', 'image/webp')?.ext, 'webp');

  assert.equal(sanitizeVideoUrl('/uploads/hero-123.mp4'), '/uploads/hero-123.mp4');
  assert.equal(sanitizeVideoUrl('https://cdn.example.com/hero.webm'), 'https://cdn.example.com/hero.webm');
  assert.equal(sanitizeVideoUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeVideoUrl('data:video/mp4;base64,AAAA'), undefined);
});

test('extractUploadFilename and collectReferencedUploadFilenames track active media safely', () => {
  assert.equal(extractUploadFilename('/uploads/hero-123.mp4'), 'hero-123.mp4');
  assert.equal(extractUploadFilename('/api/uploads/banner-99.webp?v=2'), 'banner-99.webp');
  assert.equal(extractUploadFilename('/src/assets/images/stitched_luxury_pret_1797526561347.jpg'), null);
  assert.equal(extractUploadFilename('/uploads/../secret.txt'), null);
  assert.equal(extractUploadFilename('https://cdn.example.com/photo.jpg'), null);

  const refs = collectReferencedUploadFilenames(
    {
      heroSlides: [
        { id: 's1', image: '/uploads/hero.jpg', videoUrl: '/uploads/hero.mp4' },
      ],
      categoryStripItems: [{ id: 'c1', image: '/uploads/cat.webp' }],
      sectionImages: { focusBanner: '/uploads/focus.png' },
    } as never,
    [
      {
        id: 'p1',
        image: '/uploads/prod-main.jpg',
        galleryImages: ['/uploads/prod-alt.jpg', 'https://example.com/ext.jpg'],
      } as never,
    ]
  );
  assert.deepEqual(
    Array.from(refs).sort(),
    ['cat.webp', 'focus.png', 'hero.jpg', 'hero.mp4', 'prod-alt.jpg', 'prod-main.jpg']
  );
});
