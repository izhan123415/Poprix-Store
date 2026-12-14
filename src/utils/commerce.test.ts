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
  heroEyebrow: 'Autumn / Winter',
  heroTitle: 'Artisanal Collection',
  heroSubtitle: 'Precision essentials crafted for movement.',
  heroCtaLabel: 'Explore Collection',
  accentColor: '#111111',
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
    headline: 'NEW STYLES AT SPECIAL PRICES',
    subheadline: 'FLAT 50% & 30% OFF',
    badgeText: 'LIMITED OFFER',
  },
  sectionTitles: {
    categoriesInFocus: 'Categories in Focus',
    denimDrop: 'New Denim Drop',
    denimSubtitle: 'New fits and fresh washes to switch up your rotation.',
    shopTheMood: 'Shop The Mood',
    footwear: 'Footwear',
    mustHaves: 'Must-Haves',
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
    sku: 'AVR-POLO-01',
    title: 'Heritage Piqué Knit Polo',
    price: 5990,
    costPrice: 2400,
    image: '/img1.jpg',
    size: 'M',
    colorName: 'Forest Emerald',
    colorHex: '#104934',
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
    fullName: 'Aarav Khan',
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

test('filterCatalogProducts filters by subCategory, gender, clothing, sale, search query, and sort order', () => {
  const sampleCatalog = [
    {
      active: true,
      title: 'BAGGY FIT JEANS',
      collection: 'New Denim Drop',
      sku: 'AVR-DN-1',
      fabric: '13.5oz Denim',
      category: 'Men',
      subCategory: 'Denim',
      gender: 'MEN',
      price: 6990,
      compareAtPrice: 8490,
    },
    {
      active: true,
      title: 'FAUX LEATHER CHELSEA BOOTS',
      collection: 'Footwear',
      sku: 'AVR-FT-1',
      fabric: 'Faux Leather',
      category: 'Accessories',
      subCategory: 'Footwear',
      gender: 'MEN',
      price: 8990,
    },
    {
      active: false,
      title: 'HIDDEN DRAFT',
      collection: 'Draft',
      sku: 'AVR-999',
      fabric: 'Cotton',
      category: 'Men',
      subCategory: 'Denim',
      gender: 'MEN',
      price: 1000,
    },
  ];

  assert.equal(filterCatalogProducts(sampleCatalog, { subCategory: 'Denim' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Clothing' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { category: 'Sale' }).length, 1);
  assert.equal(filterCatalogProducts(sampleCatalog, { query: 'chelsea' }).length, 1);
  const sorted = filterCatalogProducts(sampleCatalog, { sortBy: 'price-desc' });
  assert.equal(sorted[0].sku, 'AVR-FT-1');
});

test('convertCurrencyAmount and formatDisplayPrice convert PKR across supported countries', () => {
  const usd = convertCurrencyAmount(10000, 'PKR', 'USD');
  assert.equal(usd, 36);
  assert.equal(formatDisplayPrice(10000, 'PKR', 'US'), '$36.00');
  assert.equal(formatDisplayPrice(10000, 'PKR', 'PK'), 'Rs. 10,000');
  assert.equal(formatDisplayPrice(10000, 'PKR', 'GB'), '£28.50');
});

