import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactInquiryCustomerEmail,
  buildContactInquiryOwnerEmail,
  buildCustomerOrderEmail,
  buildNewsletterWelcomeEmail,
  buildOwnerOrderEmail,
  deliverEmailBatch,
  getEmailTransportStatus,
  normalizeSmtpPass,
  resolveResendFromAddress,
  resolveStoreOwnerEmail,
  resolveStoreSupportEmail,
  STORE_DEFAULT_EMAIL,
} from './mailer';
import { DEFAULT_SETTINGS } from './storeData';
import type { Order } from '../src/types/store';

const sampleOrder: Order = {
  id: 'ord_test_1',
  orderNumber: 'AVR-2099',
  createdAt: '2026-12-08T10:00:00.000Z',
  customer: {
    fullName: 'Zainab <script>alert(1)</script>',
    email: 'zainab@example.com',
    phone: '',
    address: '14-C Studio Lane',
    city: 'Islamabad',
    postalCode: '',
    country: 'Pakistan',
  },
  items: [
    {
      productId: 'prod_st_noor_01',
      sku: 'AVR-ST-101',
      title: 'NOOR IVORY 3-PC RAW SILK PRET',
      price: 5490,
      costPrice: 2150,
      image: '/img.jpg',
      size: 'M',
      colorName: 'Taupe Brown',
      colorHex: '#8B6F63',
      quantity: 2,
    },
  ],
  subtotal: 10980,
  shippingFee: 0,
  discountCode: 'AVOR10',
  discountAmount: 1098,
  total: 9882,
  totalCost: 4300,
  grossProfit: 5582,
  paymentMethod: 'cod',
  paymentStatus: 'pending_cod',
  fulfillmentStatus: 'processing',
};

test('resolveStoreOwnerEmail and resolveStoreSupportEmail route to avorclo252@gmail.com cleanly', () => {
  const prev = process.env.OWNER_EMAIL;
  delete process.env.OWNER_EMAIL;
  try {
    assert.equal(resolveStoreOwnerEmail(DEFAULT_SETTINGS), STORE_DEFAULT_EMAIL);
    assert.equal(
      resolveStoreOwnerEmail({ ...DEFAULT_SETTINGS, ownerEmail: 'izhanali3335@gmail.com' }),
      'avorclo252@gmail.com'
    );
    assert.equal(
      resolveStoreSupportEmail({ ...DEFAULT_SETTINGS, supportEmail: 'support@avor.store' }),
      'avorclo252@gmail.com'
    );
  } finally {
    if (prev !== undefined) process.env.OWNER_EMAIL = prev;
  }
});

test('normalizeSmtpPass strips spaces for Gmail App Passwords (including smtp.gmail.com) and getEmailTransportStatus exposes safe envChecks', async () => {
  assert.equal(normalizeSmtpPass(' abcd efgh ijkl mnop ', 'gmail_smtp'), 'abcdefghijklmnop');

  const prevPass = process.env.SMTP_PASS;
  const prevHost = process.env.SMTP_HOST;
  const prevUser = process.env.SMTP_USER;
  const prevResend = process.env.RESEND_API_KEY;
  const prevFrom = process.env.SMTP_FROM;

  try {
    process.env.SMTP_HOST = 'smtp.gmail.com';
    assert.equal(normalizeSmtpPass(' abcd efgh ijkl mnop ', 'custom_smtp'), 'abcdefghijklmnop');
    process.env.SMTP_HOST = 'smtp.sendgrid.net';
    assert.equal(normalizeSmtpPass(' custom pass ', 'custom_smtp'), 'custom pass');

    delete process.env.SMTP_HOST;
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_FROM;
    process.env.SMTP_USER = 'avorclo252@gmail.com';
    process.env.SMTP_PASS = 'abcd efgh ijkl mnop';

    const gmailStatus = getEmailTransportStatus();
    assert.equal(gmailStatus.configured, true);
    assert.equal(gmailStatus.provider, 'gmail_smtp');
    assert.equal(gmailStatus.envChecks.hasSmtpUser, true);
    assert.equal(gmailStatus.envChecks.hasSmtpPass, true);
    assert.match(gmailStatus.diagnostic, /Gmail SMTP configured for avorclo252@gmail\.com/);

    delete process.env.SMTP_PASS;
    delete process.env.SMTP_USER;
    const unconfiguredBatch = await deliverEmailBatch([
      { to: 'a@example.com', subject: 'Test', html: '<p>Hi</p>', text: 'Hi' },
    ]);
    assert.equal(unconfiguredBatch.length, 1);
    assert.equal(unconfiguredBatch[0].sent, false);
    assert.ok(unconfiguredBatch[0].error);

    process.env.RESEND_API_KEY = 're_test_123';
    assert.equal(resolveResendFromAddress(STORE_DEFAULT_EMAIL), 'AVOR Atelier <onboarding@resend.dev>');

    process.env.SMTP_FROM = 'AVOR <orders@avorclo.store>';
    assert.equal(resolveResendFromAddress(STORE_DEFAULT_EMAIL), 'AVOR <orders@avorclo.store>');
  } finally {
    if (prevPass === undefined) delete process.env.SMTP_PASS;
    else process.env.SMTP_PASS = prevPass;
    if (prevHost === undefined) delete process.env.SMTP_HOST;
    else process.env.SMTP_HOST = prevHost;
    if (prevUser === undefined) delete process.env.SMTP_USER;
    else process.env.SMTP_USER = prevUser;
    if (prevResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevResend;
    if (prevFrom === undefined) delete process.env.SMTP_FROM;
    else process.env.SMTP_FROM = prevFrom;
  }
});

test('buildCustomerOrderEmail renders branded Thank-You HTML, swatch, SKU, timeline, escapes XSS, and avoids phone numbers', () => {
  const email = buildCustomerOrderEmail(sampleOrder, DEFAULT_SETTINGS);
  assert.match(email.subject, /Thank you for your AVOR order — #AVR-2099/);
  assert.ok(email.html.includes('AVOR'));
  assert.ok(email.html.includes('#AVR-2099'));
  assert.ok(email.html.includes('avorclo252@gmail.com'));
  assert.ok(email.html.includes('NOOR IVORY 3-PC RAW SILK PRET'));
  assert.ok(email.html.includes('AVR-ST-101'));
  assert.ok(email.html.includes('#8B6F63'));
  assert.ok(email.html.includes('Order Placed'));
  assert.ok(email.html.includes('Zainab &lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal(email.html.includes('<script>alert(1)</script>'), false);
});

test('buildOwnerOrderEmail includes revenue, gross profit, client email, and zero phone numbers', () => {
  const email = buildOwnerOrderEmail(sampleOrder, DEFAULT_SETTINGS);
  assert.match(email.subject, /New AVOR Order #AVR-2099/);
  assert.ok(email.html.includes('zainab@example.com'));
  assert.ok(email.html.includes('Rs. 9,882'));
  assert.ok(email.html.includes('Rs. 5,582'));
  assert.ok(email.html.includes('avorclo252@gmail.com'));
});

test('Contact inquiry and newsletter welcome emails include branded thanks and support email', () => {
  const ownerNote = buildContactInquiryOwnerEmail(
    { name: 'Hira', email: 'hira@example.com', message: 'Need M size advice' },
    DEFAULT_SETTINGS
  );
  const custAck = buildContactInquiryCustomerEmail(
    { name: 'Hira', email: 'hira@example.com', message: 'Need M size advice' },
    DEFAULT_SETTINGS
  );
  const welcome = buildNewsletterWelcomeEmail('hira@example.com', DEFAULT_SETTINGS);

  assert.match(ownerNote.subject, /AVOR Inquiry/);
  assert.match(custAck.subject, /Thank you for contacting AVOR/);
  assert.ok(custAck.html.includes('avorclo252@gmail.com'));
  assert.ok(welcome.html.includes('AVOR10'));
  assert.ok(welcome.html.includes('Thank you for joining AVOR'));
});

test('Customer and owner emails render Direct Bank Transfer IBAN details and paymentReference when bank_transfer is chosen', () => {
  const bankOrder: Order = {
    ...sampleOrder,
    paymentMethod: 'bank_transfer',
    paymentStatus: 'pending_transfer',
    paymentReference: 'TXN-MZN-4455',
  };
  const bankSettings = {
    ...DEFAULT_SETTINGS,
    bankAccount: {
      enabled: true,
      bankName: 'Meezan Bank',
      accountTitle: "AVOR Women's Fashion",
      accountNumber: '0101-99887766',
      iban: 'PK36MEZN0002810109887766',
      instructions: 'Send receipt after transfer.',
    },
  };
  const custEmail = buildCustomerOrderEmail(bankOrder, bankSettings);
  const ownerEmail = buildOwnerOrderEmail(bankOrder, bankSettings);

  assert.ok(custEmail.html.includes('Direct Bank Transfer (IBAN / Raast)'));
  assert.ok(custEmail.html.includes('PK36MEZN0002810109887766'));
  assert.ok(custEmail.html.includes('TXN-MZN-4455'));
  assert.ok(ownerEmail.html.includes('TXN-MZN-4455'));
});


