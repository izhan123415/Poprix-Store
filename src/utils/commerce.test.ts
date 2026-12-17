import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PAKISTAN_MAJOR_CITIES,
  applyMarkupRule,
  calculateCartTotals,
  calculateMargin,
  convertCurrencyAmount,
  filterCatalogProducts,
  formatDisplayPrice,
  formatMoney,
  validateCheckoutForm,
  validateNewsletterEmail,
} from './commerce';
import type { CartItem, StoreSettings } from '../types/store';

const mockSettings: StoreSettings = {
  storeName: 'AVOR',
  announcementEnabled: true,
  announcementText: 'Complimentary shipping over Rs. 10,000',
  currencyCode: 'PKR',
  currencySymbol: 'Rs. ',
  freeShippingThreshold: 10000,
  standardShippingRate: 350,
  codEnabled: true,
  promoCode: 'AVOR10',
  promoDiscountPercent: 10,
  heroEyebrow: 'Festive & Pret Edit 2026',
  heroTitle: 'Refined Pakistani Couture',
  heroSubtitle: 'Stitched luxury pret and embroidered unstitched three-piece ensembles.',
  heroCtaLabel: 'Explore Collection',
  accentColor: '#8B6F63',
  ownerEmail: 'avorclo252@gmail.com',
  supportEmail: 'avorclo252@gmail.com',
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  heroSlides: [],
  categoryStripItems: [],
  sectionImages: {
    focusBanner: '',
    denimBanner: '',
    moodBasics: '',
    moodKnits: '',
    footwearBanner: '',
    promoBannerBg: '',
    womenSplit: '',
    juniorsSplit: '',
  },
  promoBanner: {
    enabled: true,
    headline: 'FESTIVE SEASONAL PRIVILEGES',
    subheadline: 'FLAT 30% & 20% OFF',
    badgeText: 'LIMITED OFFER',
  },
  sectionTitles: {
    categoriesInFocus: 'Stitched Pret & Formals',
    denimDrop: 'Unstitched Edit',
    denimSubtitle: 'Three-piece embroidered Swiss lawn, chiffon, and organza ensembles.',
    shopTheMood: 'Shop The Aesthetic',
    footwear: 'Dupattas & Shawls',
    mustHaves: 'Signature Suites',
    community: 'COMMUNITY',
  },
  sectionVisibility: {
    categoryStrip: true,
    categoriesInFocus: true,
    denimDrop: true,
    shopTheMood: true,
    footwearCapsule: true,
    mustHaves: true,
    promoBanner: true,
    communityGrid: true,
    genderSplit: true,
    newsletter: true,
  },
};

const sampleItems: CartItem[] = [
  {
    productId: 'p1',
    sku: 'AVR-ST-101',
    title: 'NOOR IVORY 3-PC RAW SILK PRET',
    price: 5990,
    costPrice: 2400,
    image: '/img1.jpg',
    size: 'M',
    colorName: 'Ivory Cream',
    colorHex: '#F9F7F3',
    quantity: 1,
  },
];

test('calculateMargin computes profit, margin %, and markup % accurately', () => {
  const res = calculateMargin(6000, 2400);
  assert.equal(res.profit, 3600);
  assert.equal(res.marginPercent, 60);
  assert.equal(res.markupPercent, 150);
});

test('applyMarkupRule produces clean retail pricing', () => {
  assert.equal(applyMarkupRule(2000, 120, 'PKR'), 4390);
  assert.equal(applyMarkupRule(30, 100, 'USD'), 60);
});

test('calculateCartTotals handles shipping threshold and promo discount', () => {
  const withoutPromo = calculateCartTotals(sampleItems, mockSettings);
  assert.equal(withoutPromo.subtotal, 5990);
  assert.equal(withoutPromo.shippingFee, 350);
  assert.equal(withoutPromo.total, 6340);
  assert.equal(withoutPromo.qualifiesForFreeShipping, false);

  const withPromo = calculateCartTotals(
    [{ ...sampleItems[0], quantity: 2 }],
    mockSettings,
    'avor10'
  );
  assert.equal(withPromo.subtotal, 11980);
  assert.equal(withPromo.discountApplied, true);
  assert.equal(withPromo.discountAmount, 1198);
  assert.equal(withPromo.qualifiesForFreeShipping, true);
  assert.equal(withPromo.shippingFee, 0);
  assert.equal(withPromo.total, 10782);
});

test('validateCheckoutForm rejects invalid inputs and accepts complete form', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    email: 'not-an-email',
    phone: '123',
    address: 'abc',
    city: '',
    postalCode: '',
    country: 'Pakistan',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);
  assert.ok(invalid.city);
  assert.equal(invalid.postalCode, undefined);

  const validEmailOnly = validateCheckoutForm({
    fullName: 'Ayesha Siddiqui',
    email: 'client@avor.pk',
    phone: '',
    address: 'House 14, Street 6, Sector F-7/2',
    city: 'Islamabad',
    postalCode: '',
    country: 'Pakistan',
  });
  assert.deepEqual(validEmailOnly, {});
  assert.ok(PAKISTAN_MAJOR_CITIES.includes('Karachi'));
  assert.ok(PAKISTAN_MAJOR_CITIES.includes('Islamabad'));
  assert.ok(PAKISTAN_MAJOR_CITIES.includes('Peshawar'));
  assert.ok(PAKISTAN_MAJOR_CITIES.includes('Quetta'));
});

test('formatMoney renders PKR and USD cleanly', () => {
  assert.equal(formatMoney(8990, 'Rs. ', 'PKR'), 'Rs. 8,990');
  assert.equal(formatMoney(95.5, '$', 'USD'), '$95.50');
});

test('validateNewsletterEmail validates standard email strings', () => {
  assert.equal(validateNewsletterEmail('client@avor.pk'), true);
  assert.equal(validateNewsletterEmail('invalid-email'), false);
});

test('filterCatalogProducts filters Stitched, Unstitched, Formals, Sale, search query, and sort order cleanly', () => {
  const sampleCatalog = [
    {
      active: true,
      title: 'ZARIYA BLUSH CHIFFON 3-PC',
      collection: 'Festive Formals',
      sku: 'AVR-ST-1',
      fabric: 'Pure Crinkle Chiffon',
      category: 'Stitched',
      subCategory: '3-Piece Stitched',
      gender: 'WOMEN',
      sizes: ['XS', 'S', 'M', 'L'],
      price: 14990,
      compareAtPrice: 17990,
    },
    {
      active: true,
      title: 'MEHER SWISS LAWN 3-PC UNSTITCHED',
      collection: 'Summer Lawn',
      sku: 'AVR-UN-1',
      fabric: '100% Swiss Voile Lawn',
      category: 'Unstitched',
      subCategory: '3-Piece Unstitched',
      gender: 'WOMEN',
      sizes: ['3-PC UNSTITCHED'],
      price: 6990,
    },
    {
      active: false,
      title: 'HIDDEN DRAFT',
      collection: 'Draft',
      sku: 'AVR-999',
      fabric: 'Cotton',
      category: 'Stitched',
      subCategory: '2-Piece Stitched',
      gender: 'WOMEN',
      price: 1000,
    },
  ];

  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Stitched' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Unstitched' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Clothing' }).length, 2);
  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Sale' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { query: 'swiss lawn' }).length, 1);
  const sorted = filterCatalogProducts(sampleCatalog, { sortBy: 'price-desc' });
  assert.equal(sorted[0].sku, 'AVR-ST-1');
});

test('convertCurrencyAmount and formatDisplayPrice convert PKR across supported countries', () => {
  const usd = convertCurrencyAmount(10000, 'PKR', 'USD');
  assert.equal(usd, 36);
  assert.equal(formatDisplayPrice(10000, 'PKR', 'US'), '$36.00');
  assert.equal(formatDisplayPrice(10000, 'PKR', 'PK'), 'Rs. 10,000');
  assert.equal(formatDisplayPrice(10000, 'PKR', 'GB'), '£28.50');
});
