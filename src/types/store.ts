export type ProductCategory =
  | 'New Arrivals'
  | 'Stitched'
  | 'Unstitched'
  | 'Luxury Pret'
  | 'Formals'
  | 'Accessories';
export type StoreCategoryFilter = ProductCategory | 'All' | 'Clothing' | 'Sale';

export type ProductSubCategory =
  | '3-Piece Stitched'
  | '2-Piece Stitched'
  | '3-Piece Unstitched'
  | '2-Piece Unstitched'
  | 'Luxury Pret'
  | 'Festive Formals'
  | 'Co-Ords & Kurtis'
  | 'Lawn & Cotton'
  | 'Silk & Organza'
  | 'Velvet'
  | 'Dupattas & Shawls';

export type ProductGender = 'WOMEN';

export type SupportedCurrency = 'PKR' | 'USD' | 'GBP' | 'AED' | 'SAR' | 'CAD';

export type CountryCode = 'PK' | 'US' | 'GB' | 'AE' | 'SA' | 'CA';

export interface CountryOption {
  code: CountryCode;
  name: string;
  currencyCode: SupportedCurrency;
  currencySymbol: string;
  rateFromPKR: number;
}

export interface ProductColor {
  name: string;
  hex: string;
  stock: number;
}

export interface ProductSizeChartRow {
  size: string;
  chest?: string;
  length?: string;
  shoulder?: string;
  waist?: string;
  hip?: string;
  sleeve?: string;
  footLength?: string;
  shirtCut?: string;
  trouserCut?: string;
  dupattaCut?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  subCategory?: ProductSubCategory;
  gender?: ProductGender;
  collection: string;
  price: number;
  compareAtPrice?: number;
  costPrice: number;
  description: string;
  fabric: string;
  fit: string;
  modelInfo: string;
  careInstructions: string[];
  sizes: string[];
  colors: ProductColor[];
  stockBySize: Record<string, number>;
  sizeChart?: ProductSizeChartRow[];
  sizeChartNote?: string;
  image: string;
  galleryImages?: string[];
  badgeText?: string;
  featured: boolean;
  active: boolean;
  dropshipperId?: string;
  supplierName?: string;
  supplierSku?: string;
  createdAt: string;
}

export interface DropshipperCatalogItem {
  supplierSku: string;
  title: string;
  category: ProductCategory;
  subCategory?: ProductSubCategory;
  gender?: ProductGender;
  collection: string;
  supplierCost: number;
  suggestedRetail: number;
  fabric: string;
  fit: string;
  sizes: string[];
  colors: ProductColor[];
  image: string;
  stockAvailable: number;
}

export interface DropshipperProvider {
  id: string;
  name: string;
  region: string;
  specialty: string;
  status: 'connected' | 'disconnected';
  apiEndpoint: string;
  apiKeyMasked: string;
  markupPercent: number;
  autoSyncInventory: boolean;
  shippingDays: string;
  lastSyncedAt: string | null;
  catalogFeed: DropshipperCatalogItem[];
}

export interface CartItem {
  productId: string;
  sku: string;
  title: string;
  price: number;
  costPrice: number;
  image: string;
  size: string;
  colorName: string;
  colorHex: string;
  quantity: number;
  supplierName?: string;
}

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export type PaymentMethod = 'cod' | 'bank_transfer' | 'card' | 'wallet';
export type FulfillmentStatus =
  | 'pending'
  | 'processing'
  | 'sent_to_dropshipper'
  | 'in_transit'
  | 'delivered';

export interface BankAccountSettings {
  enabled: boolean;
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
  instructions: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: CustomerInfo;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  discountCode?: string;
  discountAmount: number;
  total: number;
  totalCost: number;
  grossProfit: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'paid' | 'pending_cod' | 'pending_transfer';
  paymentReference?: string;
  fulfillmentStatus: FulfillmentStatus;
  emailDelivery?: {
    configured: boolean;
    provider: string;
    ownerEmail: string;
    customerEmailSent: boolean;
    ownerEmailSent: boolean;
    error?: string;
  };
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  videoUrl?: string;
  targetFilter?: string;
}

export interface CategoryStripItem {
  label: string;
  subCategory: ProductSubCategory;
  targetCategory?: StoreCategoryFilter;
  image: string;
}

export interface SectionImages {
  focusBanner: string;
  denimBanner: string;
  moodBasics: string;
  moodKnits: string;
  footwearBanner: string;
  promoBannerBg: string;
  womenSplit: string;
  juniorsSplit: string;
}

export interface StoreSectionVisibility {
  categoryStrip: boolean;
  categoriesInFocus: boolean;
  denimDrop: boolean;
  shopTheMood: boolean;
  footwearCapsule: boolean;
  mustHaves: boolean;
  promoBanner: boolean;
  communityGrid: boolean;
  genderSplit: boolean;
  newsletter: boolean;
}

export interface StoreSettings {
  storeName: string;
  announcementEnabled: boolean;
  announcementText: string;
  currencyCode: SupportedCurrency;
  currencySymbol: string;
  freeShippingThreshold: number;
  standardShippingRate: number;
  codEnabled: boolean;
  bankAccount?: BankAccountSettings;
  settingsUpdatedAt?: string;
  promoCode: string;
  promoDiscountPercent: number;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaLabel: string;
  accentColor: '#8B6F63' | '#3A2C26' | '#D9A7A7' | '#D7C2A8';
  ownerEmail: string;
  supportEmail: string;
  orderAlertsEnabled: boolean;
  newsletterWelcomeEnabled: boolean;
  heroSlides: HeroSlide[];
  categoryStripItems: CategoryStripItem[];
  sectionImages: SectionImages;
  promoBanner: {
    enabled: boolean;
    headline: string;
    subheadline: string;
    badgeText: string;
  };
  sectionTitles: {
    categoriesInFocus: string;
    denimDrop: string;
    denimSubtitle: string;
    shopTheMood: string;
    footwear: string;
    mustHaves: string;
    community: string;
  };
  sectionVisibility: StoreSectionVisibility;
}

export interface StoreDataPayload {
  products: Product[];
  dropshippers: DropshipperProvider[];
  orders: Order[];
  settings: StoreSettings;
  newsletterSubscribers?: string[];
  storageMode?: 'cloud_kv' | 'persistent' | 'ephemeral';
}

export interface OwnerAuthStatus {
  source: 'env' | 'claimed' | 'unclaimed' | 'locked';
  authenticated: boolean;
  setupAllowed?: boolean;
  storageMode?: 'cloud_kv' | 'persistent' | 'ephemeral';
}
