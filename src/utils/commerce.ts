import type {
  CartItem,
  CountryCode,
  CountryOption,
  CustomerInfo,
  StoreSettings,
  SupportedCurrency,
} from '../types/store';

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: 'PK', name: 'Pakistan', currencyCode: 'PKR', currencySymbol: 'Rs. ', rateFromPKR: 1 },
  { code: 'AE', name: 'United Arab Emirates', currencyCode: 'AED', currencySymbol: 'AED ', rateFromPKR: 0.0132 },
  { code: 'SA', name: 'Saudi Arabia', currencyCode: 'SAR', currencySymbol: 'SAR ', rateFromPKR: 0.0135 },
  { code: 'GB', name: 'United Kingdom', currencyCode: 'GBP', currencySymbol: '£', rateFromPKR: 0.00285 },
  { code: 'US', name: 'United States', currencyCode: 'USD', currencySymbol: '$', rateFromPKR: 0.0036 },
  { code: 'CA', name: 'Canada', currencyCode: 'CAD', currencySymbol: 'CA$', rateFromPKR: 0.0049 },
];

export const PAKISTAN_MAJOR_CITIES: string[] = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
  'Sukkur',
  'Sargodha',
  'Mardan',
  'Swat (Mingora)',
  'Larkana',
  'Mirpur (AJK)',
  'Muzaffarabad',
  'Gilgit',
  'Gwadar',
];

export function getCountryByCode(code?: string): CountryOption {
  return COUNTRY_OPTIONS.find((c) => c.code === code) || COUNTRY_OPTIONS[0];
}

export function getCountryByCurrency(currencyCode: SupportedCurrency): CountryOption {
  return COUNTRY_OPTIONS.find((c) => c.currencyCode === currencyCode) || COUNTRY_OPTIONS[0];
}

export function convertCurrencyAmount(
  amount: number,
  fromCurrency: SupportedCurrency,
  toCurrency: SupportedCurrency
): number {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (fromCurrency === toCurrency) return safe;
  const fromRate = getCountryByCurrency(fromCurrency).rateFromPKR;
  const toRate = getCountryByCurrency(toCurrency).rateFromPKR;
  const inPKR = fromRate > 0 ? safe / fromRate : safe;
  const converted = inPKR * toRate;
  if (toCurrency === 'PKR') {
    return Math.round(converted);
  }
  return Number(converted.toFixed(2));
}

export interface MarginCalculation {
  profit: number;
  marginPercent: number;
  markupPercent: number;
}

export function calculateMargin(retailPrice: number, costPrice: number): MarginCalculation {
  const safeRetail = Math.max(0, Number.isFinite(retailPrice) ? retailPrice : 0);
  const safeCost = Math.max(0, Number.isFinite(costPrice) ? costPrice : 0);
  const profit = Number((safeRetail - safeCost).toFixed(2));
  const marginPercent = safeRetail > 0 ? Number(((profit / safeRetail) * 100).toFixed(1)) : 0;
  const markupPercent = safeCost > 0 ? Number(((profit / safeCost) * 100).toFixed(1)) : 0;

  return { profit, marginPercent, markupPercent };
}

export function applyMarkupRule(
  costPrice: number,
  markupPercent: number,
  currencyCode: SupportedCurrency = 'PKR'
): number {
  const safeCost = Math.max(0, Number.isFinite(costPrice) ? costPrice : 0);
  const safeMarkup = Math.max(0, Number.isFinite(markupPercent) ? markupPercent : 0);
  const raw = safeCost * (1 + safeMarkup / 100);

  if (currencyCode === 'PKR') {
    const rounded = Math.ceil(raw / 50) * 50;
    return Math.max(0, rounded >= 100 ? rounded - 10 : rounded);
  }
  return Number(raw.toFixed(2));
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  discountApplied: boolean;
  shippingFee: number;
  total: number;
  totalCost: number;
  grossProfit: number;
  qualifiesForFreeShipping: boolean;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

export function calculateCartTotals(
  items: CartItem[],
  settings: StoreSettings,
  promoCodeInput?: string
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * Math.max(0, item.quantity), 0).toFixed(2)
  );
  const totalCost = Number(
    items.reduce((sum, item) => sum + item.costPrice * Math.max(0, item.quantity), 0).toFixed(2)
  );

  const normalizedInput = (promoCodeInput || '').trim().toUpperCase();
  const activePromo = settings.promoCode.trim().toUpperCase();
  const discountApplied =
    Boolean(normalizedInput) &&
    Boolean(activePromo) &&
    normalizedInput === activePromo &&
    subtotal > 0;

  const discountAmount = discountApplied
    ? Number(((subtotal * settings.promoDiscountPercent) / 100).toFixed(2))
    : 0;

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const qualifiesForFreeShipping =
    discountedSubtotal >= settings.freeShippingThreshold || items.length === 0;
  const shippingFee = items.length === 0 ? 0 : qualifiesForFreeShipping ? 0 : settings.standardShippingRate;
  const total = Number((discountedSubtotal + shippingFee).toFixed(2));
  const grossProfit = Number((discountedSubtotal - totalCost).toFixed(2));

  const freeShippingRemaining = Math.max(0, Number((settings.freeShippingThreshold - discountedSubtotal).toFixed(2)));
  const freeShippingProgress =
    settings.freeShippingThreshold > 0
      ? Math.min(100, Math.round((discountedSubtotal / settings.freeShippingThreshold) * 100))
      : 100;

  return {
    itemCount,
    subtotal,
    discountAmount,
    discountApplied,
    shippingFee,
    total,
    totalCost,
    grossProfit,
    qualifiesForFreeShipping,
    freeShippingRemaining,
    freeShippingProgress,
  };
}

export type CheckoutValidationErrors = Partial<Record<keyof CustomerInfo, string>>;

export function validateCheckoutForm(customer: CustomerInfo): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};

  if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!customer.email.trim() || !emailRegex.test(customer.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (customer.phone && customer.phone.trim()) {
    const digits = customer.phone.replace(/\D/g, '');
    if (digits.length < 7) {
      errors.phone = 'Please enter a valid contact number or leave blank.';
    }
  }
  if (!customer.address.trim() || customer.address.trim().length < 6) {
    errors.address = 'Please enter your complete street address.';
  }
  if (!customer.city.trim()) {
    errors.city = 'City is required for dispatch.';
  }

  return errors;
}

export function isBankTransferConfigured(settings?: Partial<StoreSettings>): boolean {
  const bank = settings?.bankAccount;
  if (!bank || !bank.enabled) return false;
  return Boolean(
    (bank.accountNumber && bank.accountNumber.trim().length >= 4) ||
      (bank.iban && bank.iban.trim().length >= 8)
  );
}

export function formatMoney(
  amount: number,
  symbol = 'Rs. ',
  currencyCode: SupportedCurrency = 'PKR'
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currencyCode === 'PKR') {
    return `${symbol}${Math.round(safe).toLocaleString('en-US')}`;
  }
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDisplayPrice(
  baseAmount: number,
  baseCurrency: SupportedCurrency,
  activeCountryCode: CountryCode
): string {
  const target = getCountryByCode(activeCountryCode);
  const converted = convertCurrencyAmount(baseAmount, baseCurrency, target.currencyCode);
  return formatMoney(converted, target.currencySymbol, target.currencyCode);
}

export function validateNewsletterEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export interface CatalogFilterInput {
  category?: string;
  subCategory?: string;
  gender?: string;
  query?: string;
  sortBy?: 'featured' | 'price-asc' | 'price-desc';
}

export function filterCatalogProducts<
  T extends {
    active: boolean;
    title: string;
    subtitle?: string;
    collection: string;
    sku: string;
    fabric: string;
    category: string;
    subCategory?: string;
    gender?: string;
    sizes?: string[];
    price: number;
    compareAtPrice?: number;
  }
>(products: T[], filters: CatalogFilterInput): T[] {
  let result = products.filter((p) => p.active);

  if (filters.category && filters.category !== 'All') {
    const targetCat = filters.category.toLowerCase();
    if (targetCat === 'sale') {
      result = result.filter(
        (p) => Boolean(p.compareAtPrice) && (p.compareAtPrice ?? 0) > p.price
      );
    } else if (targetCat === 'clothing') {
      result = result.filter(
        (p) =>
          p.category.toLowerCase() !== 'accessories' &&
          (p.subCategory || '').toLowerCase() !== 'dupattas & shawls'
      );
    } else if (targetCat === 'stitched') {
      result = result.filter((p) => {
        const cat = p.category.toLowerCase();
        const sub = (p.subCategory || '').toLowerCase();
        const isExplicitUnstitched =
          cat === 'unstitched' ||
          sub.includes('unstitched') ||
          sub === 'lawn & cotton';
        if (isExplicitUnstitched) return false;
        return (
          cat === 'stitched' ||
          cat === 'luxury pret' ||
          cat === 'formals' ||
          sub.includes('stitched') ||
          ['luxury pret', 'festive formals', 'co-ords & kurtis', 'velvet'].includes(sub)
        );
      });
    } else if (targetCat === 'unstitched') {
      result = result.filter((p) => {
        const cat = p.category.toLowerCase();
        const sub = (p.subCategory || '').toLowerCase();
        const hasUnstitchedSize = Array.isArray(p.sizes)
          ? p.sizes.some((s) => s.toUpperCase().includes('UNSTITCHED'))
          : false;
        return (
          cat === 'unstitched' ||
          sub.includes('unstitched') ||
          sub === 'lawn & cotton' ||
          hasUnstitchedSize
        );
      });
    } else {
      result = result.filter((p) => {
        const cat = p.category.toLowerCase();
        const sub = (p.subCategory || '').toLowerCase();
        if (cat === targetCat || sub === targetCat) return true;
        if (targetCat === 'formals' && sub === 'festive formals') return true;
        if (targetCat === 'accessories' && sub === 'dupattas & shawls') return true;
        return false;
      });
    }
  }

  if (filters.subCategory && filters.subCategory !== 'All') {
    const targetSub = filters.subCategory.toLowerCase();
    result = result.filter((p) => (p.subCategory || '').toLowerCase() === targetSub);
  }

  if (filters.gender && filters.gender !== 'All') {
    const g = filters.gender.toUpperCase();
    result = result.filter((p) => !p.gender || p.gender === g);
  }

  const q = (filters.query || '').trim().toLowerCase();
  if (q) {
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subCategory || '').toLowerCase().includes(q)
    );
  }

  if (filters.sortBy === 'price-asc') {
    return [...result].sort((a, b) => a.price - b.price);
  }
  if (filters.sortBy === 'price-desc') {
    return [...result].sort((a, b) => b.price - a.price);
  }
  return result;
}
