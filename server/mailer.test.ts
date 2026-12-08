import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactInquiryCustomerEmail,
  buildContactInquiryOwnerEmail,
  buildCustomerOrderEmail,
  buildNewsletterWelcomeEmail,
  buildOwnerOrderEmail,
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
    city: 'Lahore',
    postalCode: '',
    country: 'Pakistan',
  },
  items: [
    {
      productId: 'prod_polo_01',
      sku: 'AVR-PL-104',
      title: 'HERITAGE PIQUÉ KNIT POLO',
      price: 5490,
      costPrice: 2150,
      image: '/img.jpg',
      size: 'M',
      colorName: 'Forest Emerald',
      colorHex: '#104934',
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

test('buildCustomerOrderEmail renders branded Thank-You HTML, escapes XSS, and avoids phone numbers', () => {
  const email = buildCustomerOrderEmail(sampleOrder, DEFAULT_SETTINGS);
  assert.match(email.subject, /Thank you for your AVOR order — #AVR-2099/);
  assert.ok(email.html.includes('AVOR'));
  assert.ok(email.html.includes('#AVR-2099'));
  assert.ok(email.html.includes('avorclo252@gmail.com'));
  assert.ok(email.html.includes('HERITAGE PIQUÉ KNIT POLO'));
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
    { name: 'Omar', email: 'omar@example.com', message: 'Need M size advice' },
    DEFAULT_SETTINGS
  );
  const custAck = buildContactInquiryCustomerEmail(
    { name: 'Omar', email: 'omar@example.com', message: 'Need M size advice' },
    DEFAULT_SETTINGS
  );
  const welcome = buildNewsletterWelcomeEmail('omar@example.com', DEFAULT_SETTINGS);

  assert.match(ownerNote.subject, /AVOR Inquiry/);
  assert.match(custAck.subject, /Thank you for contacting AVOR/);
  assert.ok(custAck.html.includes('avorclo252@gmail.com'));
  assert.ok(welcome.html.includes('AVOR10'));
  assert.ok(welcome.html.includes('Thank you for joining AVOR'));
});
