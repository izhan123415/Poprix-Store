import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  DropshipperProvider,
  Order,
  Product,
  StoreDataPayload,
  StoreSettings,
} from '../src/types/store';

export interface StoragePaths {
  dbDir: string;
  dbFile: string;
  uploadDir: string;
  isEphemeral: boolean;
}

function isDirWritable(dir: string): boolean {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const probe = path.join(dir, `.probe-${process.pid}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

export function getStoragePaths(): StoragePaths {
  const preferTmp = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;
  const localDir = path.resolve(process.cwd(), 'data');
  if (!preferTmp && isDirWritable(localDir)) {
    const uploadDir = path.join(localDir, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    return {
      dbDir: localDir,
      dbFile: path.join(localDir, 'avor-db.json'),
      uploadDir,
      isEphemeral: false,
    };
  }
  const tmpBase = path.join(os.tmpdir(), 'avor-data');
  const tmpUpload = path.join(tmpBase, 'uploads');
  try {
    fs.mkdirSync(tmpUpload, { recursive: true });
  } catch {
    // Ignore if tmpdir creation fails; readStoreData falls back to seed in memory
  }
  return {
    dbDir: tmpBase,
    dbFile: path.join(tmpBase, 'avor-db.json'),
    uploadDir: tmpUpload,
    isEphemeral: true,
  };
}

export interface PersistedStoreRecord extends StoreDataPayload {
  ownerAuthHash?: string;
  ownerSessionVersion?: number;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'AVOR',
  announcementEnabled: true,
  announcementText: 'All-Pakistan Express & COD (150+ Cities) · Complimentary Shipping Above Rs. 10,000 · Code AVOR10',
  currencyCode: 'PKR',
  currencySymbol: 'Rs. ',
  freeShippingThreshold: 10000,
  standardShippingRate: 350,
  codEnabled: true,
  promoCode: 'AVOR10',
  promoDiscountPercent: 10,
  heroEyebrow: 'Autumn / Winter 2026',
  heroTitle: 'Artisanal Tailoring',
  heroSubtitle:
    'Contemporary silhouettes crafted in combed cotton, merino wool, and raw indigo denim.',
  heroCtaLabel: 'SHOP NOW',
  accentColor: '#104934',
  ownerEmail: 'avorclo252@gmail.com',
  supportEmail: 'avorclo252@gmail.com',
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  heroSlides: [
    {
      id: 'slide_1',
      title: 'Artisanal Tailoring',
      subtitle: 'Contemporary silhouettes crafted in combed cotton, merino wool, and raw indigo denim.',
      ctaLabel: 'SHOP NOW',
      image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      targetFilter: 'All',
    },
    {
      id: 'slide_2',
      title: 'The Winter Knitwear Edit',
      subtitle: 'Fine-gauge merino wool & architectural outerwear.',
      ctaLabel: 'SHOP NOW',
      image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      targetFilter: 'Sweaters',
    },
  ],
  categoryStripItems: [
    {
      label: "Men's Collection",
      subCategory: 'Polos',
      targetCategory: 'Men',
      image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
    },
    {
      label: "Women's Collection",
      subCategory: 'Sweaters',
      targetCategory: 'Women',
      image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
    },
    {
      label: 'New Arrivals',
      subCategory: 'Shirts',
      targetCategory: 'New Arrivals',
      image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
    },
    {
      label: 'Casual Wear',
      subCategory: 'Sweatshirts & Hoodies',
      image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    },
    {
      label: 'Winter Collection',
      subCategory: 'Outerwear',
      image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
    },
    {
      label: 'Accessories',
      subCategory: 'Accessories',
      targetCategory: 'Accessories',
      image: '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    },
  ],
  sectionImages: {
    focusBanner: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
    denimBanner: '/src/assets/images/product_denim_cargo_1796288218944.jpg',
    moodBasics: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    moodKnits: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
    footwearBanner: '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    promoBannerBg: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
    womenSplit: '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
    juniorsSplit: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
  },
  promoBanner: {
    enabled: true,
    headline: 'NEW STYLES AT SPECIAL PRICES',
    subheadline: 'FLAT 50% & 30% OFF',
    badgeText: 'LIMITED SEASONAL MARKDOWN',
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

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_jacket_03',
    slug: 'suede-overlay-jacket',
    sku: 'AVR-OW-301',
    title: 'SUEDE OVERLAY JACKET',
    subtitle: 'RELAXED FIT | MEN',
    category: 'Men',
    subCategory: 'Outerwear',
    gender: 'MEN',
    collection: 'Artisanal Outerwear',
    price: 21990,
    compareAtPrice: 24990,
    costPrice: 9400,
    description:
      'Cut in a clean boxy silhouette with tonal suede shoulder overlays, matte gunmetal hardware, and satin cupro lining for transitional weather.',
    fabric: '65% Virgin Wool Melton, 35% Brushed Micro-Suede Trim',
    fit: 'Relaxed Fit · Model is 6\'1" wearing size M',
    modelInfo: 'Model height 186cm / Chest 98cm / Wears Size M',
    careInstructions: [
      'Specialist dry clean only',
      'Brush suede panels gently with soft garment brush',
      'Store on wide-shouldered wooden hanger',
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 18 },
      { name: 'Forest Emerald', hex: '#104934', stock: 12 },
    ],
    stockBySize: { XS: 0, S: 7, M: 11, L: 8, XL: 4 },
    sizeChartNote: 'Garment flat measurements in inches (relaxed boxy cut)',
    sizeChart: [
      { size: 'S', chest: '42"', length: '26.5"', shoulder: '19.0"', sleeve: '24.5"' },
      { size: 'M', chest: '44"', length: '27.5"', shoulder: '19.8"', sleeve: '25.0"' },
      { size: 'L', chest: '46"', length: '28.5"', shoulder: '20.5"', sleeve: '25.5"' },
      { size: 'XL', chest: '49"', length: '29.5"', shoulder: '21.5"', sleeve: '26.2"' },
    ],
    image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
    galleryImages: [
      '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
    ],
    badgeText: 'In Focus',
    featured: true,
    active: true,
    supplierName: 'Spocket EU Atelier',
    dropshipperId: 'ds_spocket',
    supplierSku: 'SPK-BLZ-908',
    createdAt: '2026-11-22T10:00:00.000Z',
  },
  {
    id: 'prod_overshirt_06',
    slug: 'textured-wool-shacket',
    sku: 'AVR-OW-601',
    title: 'TEXTURED WOOL SHACKET',
    subtitle: 'RELAXED FIT | MEN',
    category: 'Men',
    subCategory: 'Outerwear',
    gender: 'MEN',
    collection: 'Court Heritage',
    price: 10990,
    compareAtPrice: 12990,
    costPrice: 4300,
    description:
      'Structured day-to-evening overshirt featuring dual bellowed chest pockets, horn-finish matte buttons, and crisp topstitching.',
    fabric: '70% Brushed Cotton Twill, 30% Carded Wool',
    fit: 'Relaxed Layering Fit · Easy over knits',
    modelInfo: 'Model height 180cm / Wears Size M',
    careInstructions: [
      'Dry clean or cold delicate hand wash',
      'Steam press on medium wool setting',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 21 },
      { name: 'Forest Emerald', hex: '#104934', stock: 17 },
    ],
    stockBySize: { XS: 6, S: 10, M: 12, L: 6, XL: 4 },
    sizeChartNote: 'Garment flat measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '39"', length: '27.0"', shoulder: '17.8"', sleeve: '24.0"' },
      { size: 'S', chest: '41"', length: '28.0"', shoulder: '18.5"', sleeve: '24.5"' },
      { size: 'M', chest: '43"', length: '29.0"', shoulder: '19.3"', sleeve: '25.2"' },
      { size: 'L', chest: '45"', length: '30.0"', shoulder: '20.0"', sleeve: '25.8"' },
      { size: 'XL', chest: '48"', length: '31.0"', shoulder: '21.0"', sleeve: '26.5"' },
    ],
    image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
    galleryImages: [
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
      '/src/assets/images/product_polo_emerald_1796288216364.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-26T10:00:00.000Z',
  },
  {
    id: 'prod_jacket_faux_07',
    slug: 'faux-fur-collared-bomber',
    sku: 'AVR-OW-318',
    title: 'FAUX-FUR COLLARED BOMBER',
    subtitle: 'RELAXED FIT | WOMEN',
    category: 'Women',
    subCategory: 'Outerwear',
    gender: 'WOMEN',
    collection: 'Winter Tailoring',
    price: 16990,
    compareAtPrice: 19990,
    costPrice: 6900,
    description:
      'Cropped architectural flight jacket with detachable plush collar, dropped sleeves, and storm-flap front closure.',
    fabric: '100% Brushed Matte Twill Shell · Quilted Lining',
    fit: 'Relaxed Cropped Fit · True to size',
    modelInfo: 'Model height 174cm / Wears Size S',
    careInstructions: [
      'Spot clean or dry clean only',
      'Remove collar before steaming',
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 16 },
      { name: 'Pure White', hex: '#FFFFFF', stock: 10 },
    ],
    stockBySize: { XS: 6, S: 9, M: 8, L: 5, XL: 0 },
    sizeChartNote: 'Cropped outerwear measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '38"', length: '21.5"', shoulder: '17.0"', sleeve: '23.0"' },
      { size: 'S', chest: '40"', length: '22.2"', shoulder: '17.8"', sleeve: '23.5"' },
      { size: 'M', chest: '42"', length: '23.0"', shoulder: '18.5"', sleeve: '24.0"' },
      { size: 'L', chest: '44.5"', length: '24.0"', shoulder: '19.3"', sleeve: '24.5"' },
    ],
    image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
    galleryImages: [
      '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
      '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
    ],
    badgeText: 'New',
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-27T10:00:00.000Z',
  },
  {
    id: 'prod_hoodie_02',
    slug: 'heavyweight-boxy-fleece-hoodie',
    sku: 'AVR-HD-209',
    title: 'HEAVYWEIGHT BOXY FLEECE HOODIE',
    subtitle: 'BOXY FIT | UNISEX',
    category: 'New Arrivals',
    subCategory: 'Sweatshirts & Hoodies',
    gender: 'UNISEX',
    collection: 'Monolith Street',
    price: 7490,
    compareAtPrice: 8990,
    costPrice: 2950,
    description:
      'Engineered for structure and warmth with 480gsm enzyme-washed brushed fleece. Features a double-lined architectural hood without metal aglets.',
    fabric: '85% Organic Ring-Spun Cotton, 15% Recycled Poly Fleece (480 GSM)',
    fit: 'Boxy Oversized Fit · Drop Shoulder',
    modelInfo: 'Model height 183cm / Chest 94cm / Wears Size L',
    careInstructions: [
      'Cold gentle wash with mild detergent',
      'Dry flat on towel to preserve boxy shoulder shape',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 40 },
      { name: 'Forest Emerald', hex: '#104934', stock: 22 },
      { name: 'Pure White', hex: '#FFFFFF', stock: 15 },
    ],
    stockBySize: { XS: 6, S: 18, M: 22, L: 20, XL: 11 },
    sizeChartNote: 'Unisex boxy drop-shoulder measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '42"', length: '25.5"', shoulder: '20.5"', sleeve: '22.5"' },
      { size: 'S', chest: '44"', length: '26.5"', shoulder: '21.5"', sleeve: '23.0"' },
      { size: 'M', chest: '46"', length: '27.5"', shoulder: '22.5"', sleeve: '23.8"' },
      { size: 'L', chest: '48"', length: '28.5"', shoulder: '23.5"', sleeve: '24.5"' },
      { size: 'XL', chest: '51"', length: '29.5"', shoulder: '24.5"', sleeve: '25.2"' },
    ],
    image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    galleryImages: [
      '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    ],
    badgeText: 'Best Seller',
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'prod_knit_05',
    slug: 'merino-ribbed-crewneck-knit',
    sku: 'AVR-KN-518',
    title: 'MERINO RIBBED CREWNECK KNIT',
    subtitle: 'RELAXED FIT | WOMEN',
    category: 'Women',
    subCategory: 'Sweaters',
    gender: 'WOMEN',
    collection: 'Atelier Knitwear',
    price: 8990,
    compareAtPrice: 10990,
    costPrice: 3650,
    description:
      'Ultra-soft fine-gauge merino wool crewneck designed for effortless layering across seasons with saddle shoulders.',
    fabric: '100% Extra-Fine Australian Merino Wool (12-Gauge Knit)',
    fit: 'Relaxed Tailored Fit · Architectural drape',
    modelInfo: 'Model height 175cm / Bust 84cm / Wears Size S',
    careInstructions: [
      'Hand wash cold with wool detergent',
      'Dry flat away from heat',
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Optic White', hex: '#FFFFFF', stock: 24 },
      { name: 'Forest Emerald', hex: '#104934', stock: 18 },
      { name: 'Jet Black', hex: '#000000', stock: 12 },
    ],
    stockBySize: { XS: 10, S: 16, M: 18, L: 10, XL: 0 },
    sizeChartNote: 'Knitwear flat measurements in inches (natural stretch)',
    sizeChart: [
      { size: 'XS', chest: '37"', length: '24.0"', shoulder: '16.5"', sleeve: '23.0"' },
      { size: 'S', chest: '39"', length: '24.8"', shoulder: '17.2"', sleeve: '23.5"' },
      { size: 'M', chest: '41"', length: '25.6"', shoulder: '18.0"', sleeve: '24.0"' },
      { size: 'L', chest: '43.5"', length: '26.5"', shoulder: '18.8"', sleeve: '24.6"' },
    ],
    image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
    galleryImages: [
      '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
    ],
    badgeText: 'New Season',
    featured: true,
    active: true,
    supplierName: 'Spocket EU Atelier',
    dropshipperId: 'ds_spocket',
    supplierSku: 'SPK-MRN-412',
    createdAt: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'prod_polo_01',
    slug: 'heritage-pique-knit-polo',
    sku: 'AVR-PL-104',
    title: 'HERITAGE PIQUÉ KNIT POLO',
    subtitle: 'TAILORED FIT | MEN',
    category: 'Men',
    subCategory: 'Polos',
    gender: 'MEN',
    collection: 'Court Heritage',
    price: 5490,
    compareAtPrice: 6990,
    costPrice: 2150,
    description:
      'Cut in a crisp structured silhouette from breathable 240gsm double-knit petit piqué cotton. Finished with mother-of-pearl two-hole buttons.',
    fabric: '100% Combed Long-Staple Egyptian Cotton (240 GSM)',
    fit: 'Tailored Regular Fit · Model is 6\'1" wearing size M',
    modelInfo: 'Model height 185cm / Chest 96cm / Wears Size M',
    careInstructions: [
      'Machine wash cold (30°C) on gentle cycle',
      'Reshape while damp and dry flat',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Forest Emerald', hex: '#104934', stock: 34 },
      { name: 'Jet Black', hex: '#000000', stock: 26 },
      { name: 'Pure White', hex: '#FFFFFF', stock: 19 },
    ],
    stockBySize: { XS: 8, S: 16, M: 24, L: 18, XL: 13 },
    sizeChartNote: 'Tailored piqué shirt measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '37"', length: '26.5"', shoulder: '16.8"' },
      { size: 'S', chest: '39"', length: '27.5"', shoulder: '17.5"' },
      { size: 'M', chest: '41"', length: '28.5"', shoulder: '18.3"' },
      { size: 'L', chest: '43.5"', length: '29.5"', shoulder: '19.1"' },
      { size: 'XL', chest: '46"', length: '30.5"', shoulder: '20.0"' },
    ],
    image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
    galleryImages: [
      '/src/assets/images/product_polo_emerald_1796288216364.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
    ],
    badgeText: 'Signature Drop',
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-18T10:00:00.000Z',
  },
  {
    id: 'prod_denim_04',
    slug: 'baggy-fit-utility-jeans',
    sku: 'AVR-DN-405',
    title: 'BAGGY FIT JEANS',
    subtitle: 'BAGGY FIT | MEN',
    category: 'New Arrivals',
    subCategory: 'Denim',
    gender: 'MEN',
    collection: 'New Denim Drop',
    price: 6990,
    compareAtPrice: 8490,
    costPrice: 2800,
    description:
      'Relaxed baggy-leg denim cut from 13.5oz indigo twill with enzyme stone-wash fading, reinforced carpenter stitching, and steel tack buttons.',
    fabric: '100% Rope-Dyed Indigo Cotton Denim (13.5 oz)',
    fit: 'Baggy Fit · Mid-rise waist',
    modelInfo: 'Model height 182cm / Waist 31" / Wears Size M (32)',
    careInstructions: [
      'Wash cold sparingly inside out',
      'Hang dry in shade to retain indigo depth',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Vintage Indigo', hex: '#284566', stock: 29 },
      { name: 'Jet Black', hex: '#000000', stock: 16 },
    ],
    stockBySize: { XS: 5, S: 11, M: 14, L: 9, XL: 6 },
    sizeChartNote: 'Denim waist & outseam measurements in inches',
    sizeChart: [
      { size: 'XS', waist: '28"', length: '40.5"' },
      { size: 'S', waist: '30"', length: '41.0"' },
      { size: 'M', waist: '32"', length: '41.5"' },
      { size: 'L', waist: '34"', length: '42.0"' },
      { size: 'XL', waist: '36"', length: '42.5"' },
    ],
    image: '/src/assets/images/product_denim_cargo_1796288218944.jpg',
    galleryImages: [
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-24T10:00:00.000Z',
  },
  {
    id: 'prod_denim_straight',
    slug: 'straight-fit-vintage-jeans',
    sku: 'AVR-DN-412',
    title: 'STRAIGHT FIT JEANS',
    subtitle: 'STRAIGHT FIT | MEN',
    category: 'Men',
    subCategory: 'Denim',
    gender: 'MEN',
    collection: 'New Denim Drop',
    price: 6990,
    costPrice: 2700,
    description:
      'Classic straight-cut rigid denim washed down to an authentic mid-blue patina with tonal five-pocket rivets.',
    fabric: '100% Ring-Spun Rigid Cotton Denim (13 oz)',
    fit: 'Straight Fit · Regular Rise',
    modelInfo: 'Model height 184cm / Wears Size 32',
    careInstructions: ['Wash inside out cold', 'Line dry'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Mid Stone Blue', hex: '#4B6B8A', stock: 22 },
      { name: 'Deep Indigo', hex: '#1F3047', stock: 18 },
      { name: 'Jet Black', hex: '#000000', stock: 14 },
    ],
    stockBySize: { XS: 0, S: 10, M: 16, L: 14, XL: 8 },
    sizeChartNote: 'Denim waist & outseam measurements in inches',
    sizeChart: [
      { size: 'S', waist: '30"', length: '40.5"' },
      { size: 'M', waist: '32"', length: '41.0"' },
      { size: 'L', waist: '34"', length: '41.5"' },
      { size: 'XL', waist: '36"', length: '42.0"' },
    ],
    image: '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
    galleryImages: [
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'Pakistan National Express Hub',
    createdAt: '2026-11-28T10:00:00.000Z',
  },
  {
    id: 'prod_denim_relaxed',
    slug: 'relaxed-fit-charcoal-jeans',
    sku: 'AVR-DN-418',
    title: 'RELAXED FIT JEANS',
    subtitle: 'RELAXED FIT | MEN',
    category: 'Men',
    subCategory: 'Denim',
    gender: 'MEN',
    collection: 'New Denim Drop',
    price: 6990,
    costPrice: 2750,
    description:
      'Roomy through the seat and thigh with a clean fall over sneakers or Chelsea boots. Enzyme-washed finish.',
    fabric: '99% Cotton, 1% Comfort Elastane Twill',
    fit: 'Relaxed Fit · Slight Taper',
    modelInfo: 'Model height 183cm / Wears Size 32',
    careInstructions: ['Machine wash cold', 'Do not bleach'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 20 },
      { name: 'Raw Indigo', hex: '#233142', stock: 15 },
    ],
    stockBySize: { XS: 0, S: 8, M: 14, L: 12, XL: 6 },
    sizeChartNote: 'Denim waist & outseam measurements in inches',
    sizeChart: [
      { size: 'S', waist: '30"', length: '41.0"' },
      { size: 'M', waist: '32"', length: '41.5"' },
      { size: 'L', waist: '34"', length: '42.0"' },
      { size: 'XL', waist: '36"', length: '42.5"' },
    ],
    image: '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
    galleryImages: [
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-28T11:00:00.000Z',
  },
  {
    id: 'prod_denim_balloon',
    slug: 'balloon-fit-wide-jeans',
    sku: 'AVR-DN-424',
    title: 'BALLOON FIT JEANS',
    subtitle: 'BALLOON FIT | WOMEN',
    category: 'Women',
    subCategory: 'Denim',
    gender: 'WOMEN',
    collection: 'New Denim Drop',
    price: 7290,
    costPrice: 2900,
    description:
      'High-waisted architectural balloon silhouette with curved side seams and tapered ankle hem in light vintage wash.',
    fabric: '100% Organic Cotton Denim (12.5 oz)',
    fit: 'Balloon Fit · High Rise',
    modelInfo: 'Model height 173cm / Wears Size S',
    careInstructions: ['Cold wash inside out', 'Dry flat'],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Ice Vintage Blue', hex: '#7D9AB5', stock: 24 },
      { name: 'Pure White', hex: '#FFFFFF', stock: 12 },
    ],
    stockBySize: { XS: 7, S: 12, M: 10, L: 7, XL: 0 },
    sizeChartNote: 'High-rise women denim measurements in inches',
    sizeChart: [
      { size: 'XS', waist: '25"', length: '39.5"' },
      { size: 'S', waist: '27"', length: '40.0"' },
      { size: 'M', waist: '29"', length: '40.5"' },
      { size: 'L', waist: '31"', length: '41.0"' },
    ],
    image: '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
    galleryImages: [
      '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-28T12:00:00.000Z',
  },
  {
    id: 'prod_foot_chelsea',
    slug: 'faux-leather-chelsea-boots',
    sku: 'AVR-FT-701',
    title: 'FAUX LEATHER CHELSEA BOOTS',
    subtitle: 'MEN | FOOTWEAR',
    category: 'Accessories',
    subCategory: 'Footwear',
    gender: 'MEN',
    collection: 'Footwear Capsule',
    price: 8990,
    compareAtPrice: 10990,
    costPrice: 3600,
    description:
      'Sleek almond-toe Chelsea boots featuring elastic side gussets, cushioned memory foam footbed, and lugged crepe rubber outsole.',
    fabric: 'Matte Grain Faux Leather · Vulcanized Lug Sole',
    fit: 'True to EU/UK Sizing',
    modelInfo: 'Heel height 3.2cm · Pull-tab entry',
    careInstructions: ['Wipe clean with damp cloth', 'Store with shoe trees'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 25 },
      { name: 'Forest Emerald', hex: '#104934', stock: 12 },
    ],
    stockBySize: { '40': 6, '41': 10, '42': 14, '43': 10, '44': 5 },
    sizeChartNote: 'European footwear insole length (CM)',
    sizeChart: [
      { size: '40', footLength: '25.5 cm' },
      { size: '41', footLength: '26.2 cm' },
      { size: '42', footLength: '26.9 cm' },
      { size: '43', footLength: '27.6 cm' },
      { size: '44', footLength: '28.3 cm' },
    ],
    image: '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    galleryImages: [
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
    ],
    badgeText: 'New Drop',
    featured: true,
    active: true,
    supplierName: 'AVOR Footwear Lab',
    createdAt: '2026-11-29T09:00:00.000Z',
  },
  {
    id: 'prod_foot_sneaker',
    slug: 'multi-piece-low-top-sneakers',
    sku: 'AVR-FT-702',
    title: 'MULTI-PIECE LOW-TOP SNEAKERS',
    subtitle: 'MEN | FOOTWEAR',
    category: 'Accessories',
    subCategory: 'Footwear',
    gender: 'UNISEX',
    collection: 'Footwear Capsule',
    price: 9490,
    costPrice: 3900,
    description:
      'Court-inspired paneled trainers crafted with tonal overlays, perforated vamp, and cupsole rubber traction.',
    fabric: 'Nubuck & Smooth Vegan Leather Upper · Rubber Cupsole',
    fit: 'True to size · Wide toe box comfort',
    modelInfo: 'Includes tonal & white spare laces',
    careInstructions: ['Use suede eraser on overlays', 'Air dry only'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Pure White', hex: '#FFFFFF', stock: 26 },
      { name: 'Jet Black', hex: '#000000', stock: 20 },
      { name: 'Forest Emerald', hex: '#104934', stock: 14 },
    ],
    stockBySize: { '40': 8, '41': 12, '42': 14, '43': 8, '44': 4 },
    sizeChartNote: 'European footwear insole length (CM)',
    sizeChart: [
      { size: '40', footLength: '25.5 cm' },
      { size: '41', footLength: '26.2 cm' },
      { size: '42', footLength: '26.9 cm' },
      { size: '43', footLength: '27.6 cm' },
      { size: '44', footLength: '28.3 cm' },
    ],
    image: '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    galleryImages: [
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Footwear Lab',
    createdAt: '2026-11-29T10:00:00.000Z',
  },
  {
    id: 'prod_foot_loafer',
    slug: 'faux-leather-penny-loafers',
    sku: 'AVR-FT-703',
    title: 'FAUX LEATHER LOAFERS',
    subtitle: 'MEN | FOOTWEAR',
    category: 'Accessories',
    subCategory: 'Footwear',
    gender: 'MEN',
    collection: 'Footwear Capsule',
    price: 7990,
    costPrice: 3100,
    description:
      'Minimalist penny loafer with hand-stitched apron toe and stacked contrast welt sole designed for tailored trousers or relaxed denim.',
    fabric: 'Polished Faux Calfskin · Breathable Microfiber Lining',
    fit: 'True to size',
    modelInfo: 'Slip-on construction · Stacked 2.5cm heel',
    careInstructions: ['Buff with dry microfiber cloth'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 22 },
      { name: 'Oxblood Espresso', hex: '#3B231E', stock: 18 },
    ],
    stockBySize: { '40': 5, '41': 9, '42': 12, '43': 9, '44': 5 },
    sizeChartNote: 'European footwear insole length (CM)',
    sizeChart: [
      { size: '40', footLength: '25.5 cm' },
      { size: '41', footLength: '26.2 cm' },
      { size: '42', footLength: '26.9 cm' },
      { size: '43', footLength: '27.6 cm' },
      { size: '44', footLength: '28.3 cm' },
    ],
    image: '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
    galleryImages: [
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/product_polo_emerald_1796288216364.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Footwear Lab',
    createdAt: '2026-11-29T11:00:00.000Z',
  },
  {
    id: 'prod_foot_moctoe',
    slug: 'suede-moc-toe-boots',
    sku: 'AVR-FT-704',
    title: 'SUEDE MOC-TOE SHOES',
    subtitle: 'MEN | FOOTWEAR',
    category: 'Accessories',
    subCategory: 'Footwear',
    gender: 'MEN',
    collection: 'Footwear Capsule',
    price: 9290,
    costPrice: 3750,
    description:
      'Heritage moc-toe derby finished in brushed suede with waxed tonal laces and cushioned gum-rubber outsole.',
    fabric: 'Brushed Split Suede Upper · Natural Gum Sole',
    fit: 'Relaxed Everyday Fit',
    modelInfo: 'Contrast stitched apron collar',
    careInstructions: ['Spray with suede protector before wear'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 19 },
      { name: 'Forest Emerald', hex: '#104934', stock: 15 },
    ],
    stockBySize: { '40': 4, '41': 8, '42': 11, '43': 7, '44': 4 },
    sizeChartNote: 'European footwear insole length (CM)',
    sizeChart: [
      { size: '40', footLength: '25.5 cm' },
      { size: '41', footLength: '26.2 cm' },
      { size: '42', footLength: '26.9 cm' },
      { size: '43', footLength: '27.6 cm' },
      { size: '44', footLength: '28.3 cm' },
    ],
    image: '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    featured: false,
    active: false,
    supplierName: 'AVOR Footwear Lab',
    createdAt: '2026-11-29T12:00:00.000Z',
  },
  {
    id: 'prod_tee_08',
    slug: 'heavyweight-boxy-crew-tee',
    sku: 'AVR-TS-108',
    title: 'HEAVYWEIGHT BOXY CREW TEE',
    subtitle: 'RELAXED FIT | MEN',
    category: 'New Arrivals',
    subCategory: 'T-Shirts',
    gender: 'UNISEX',
    collection: 'Fall Basics',
    price: 2990,
    compareAtPrice: 3690,
    costPrice: 1050,
    description:
      'Essential 280gsm heavyweight jersey t-shirt featuring a thick 1-inch ribbed crew collar and slightly dropped shoulder.',
    fabric: '100% Combed Ring-Spun Cotton (280 GSM)',
    fit: 'Boxy Relaxed Fit',
    modelInfo: 'Model height 182cm / Wears Size M',
    careInstructions: ['Machine wash cold', 'Tumble dry low'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Pure White', hex: '#FFFFFF', stock: 42 },
      { name: 'Jet Black', hex: '#000000', stock: 50 },
      { name: 'Forest Emerald', hex: '#104934', stock: 30 },
    ],
    stockBySize: { XS: 12, S: 25, M: 35, L: 28, XL: 15 },
    sizeChartNote: 'Boxy heavy cotton tee measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '40"', length: '26.0"', shoulder: '19.0"' },
      { size: 'S', chest: '42"', length: '27.0"', shoulder: '19.8"' },
      { size: 'M', chest: '44"', length: '28.0"', shoulder: '20.5"' },
      { size: 'L', chest: '46.5"', length: '29.0"', shoulder: '21.3"' },
      { size: 'XL', chest: '49"', length: '30.0"', shoulder: '22.0"' },
    ],
    image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    galleryImages: [
      '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
      '/src/assets/images/product_polo_emerald_1796288216364.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    ],
    badgeText: 'Essential',
    featured: true,
    active: true,
    supplierName: 'Pakistan National Express Hub',
    createdAt: '2026-11-30T08:00:00.000Z',
  },
  {
    id: 'prod_trouser_09',
    slug: 'pleated-wide-tailored-trousers',
    sku: 'AVR-TR-502',
    title: 'PLEATED WIDE TAILORED TROUSERS',
    subtitle: 'RELAXED FIT | WOMEN',
    category: 'Women',
    subCategory: 'Trousers',
    gender: 'UNISEX',
    collection: 'Must-Haves',
    price: 6490,
    costPrice: 2550,
    description:
      'Double-pleated tailored trousers in fluid wrinkle-resistant suiting twill with concealed hook-and-bar waist closure.',
    fabric: '64% Recycled Poly, 32% Viscose, 4% Elastane',
    fit: 'Relaxed Wide Leg · Clean front drape',
    modelInfo: 'Model height 176cm / Wears Size S',
    careInstructions: ['Cold gentle wash', 'Steam press'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 32 },
      { name: 'Pure White', hex: '#FFFFFF', stock: 28 },
    ],
    stockBySize: { XS: 8, S: 14, M: 16, L: 12, XL: 6 },
    sizeChartNote: 'Tailored trouser waist & length in inches',
    sizeChart: [
      { size: 'XS', waist: '27"', length: '40.0"' },
      { size: 'S', waist: '29"', length: '40.5"' },
      { size: 'M', waist: '31"', length: '41.0"' },
      { size: 'L', waist: '33"', length: '41.5"' },
      { size: 'XL', waist: '35"', length: '42.0"' },
    ],
    image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
    galleryImages: [
      '/src/assets/images/product_knit_sweater_1796288219661.jpg',
      '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
      '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-30T09:00:00.000Z',
  },
  {
    id: 'prod_belt_10',
    slug: 'full-grain-bridle-leather-belt',
    sku: 'AVR-AC-901',
    title: 'FULL-GRAIN BRIDLE LEATHER BELT',
    subtitle: 'UNISEX | ACCESSORIES',
    category: 'Accessories',
    subCategory: 'Accessories',
    gender: 'UNISEX',
    collection: 'Must-Haves',
    price: 3490,
    costPrice: 1250,
    description:
      'Hand-finished 32mm vegetable-tanned leather belt fitted with a brushed solid brass roller buckle.',
    fabric: '100% Full-Grain Bridle Leather',
    fit: 'Standard Waist Sizing',
    modelInfo: 'Width 3.2cm · 5 adjustment holes',
    careInstructions: ['Condition periodically with leather balm'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Jet Black', hex: '#000000', stock: 45 },
      { name: 'Espresso Brown', hex: '#4A3124', stock: 38 },
    ],
    stockBySize: { XS: 0, S: 15, M: 25, L: 20, XL: 12 },
    sizeChartNote: 'Recommended waist fit by belt size (inches)',
    sizeChart: [
      { size: 'S', waist: '28–30"', length: '38.0"' },
      { size: 'M', waist: '31–33"', length: '40.0"' },
      { size: 'L', waist: '34–36"', length: '42.0"' },
      { size: 'XL', waist: '37–39"', length: '44.0"' },
    ],
    image: '/src/assets/images/product_denim_cargo_1796288218944.jpg',
    galleryImages: [
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
      '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'Spocket EU Atelier',
    createdAt: '2026-11-30T10:00:00.000Z',
  },
  {
    id: 'prod_junior_11',
    slug: 'junior-varsity-fleece-hoodie',
    sku: 'AVR-JR-801',
    title: 'JUNIOR VARSITY FLEECE HOODIE',
    subtitle: 'RELAXED FIT | JUNIORS',
    category: 'Juniors',
    subCategory: 'Sweatshirts & Hoodies',
    gender: 'JUNIORS',
    collection: 'Juniors Drop',
    price: 4490,
    costPrice: 1650,
    description:
      'Soft brushed cotton-fleece hoodie sized specifically for Juniors with reinforced elbows and kangaroo pocket.',
    fabric: '80% Combed Cotton, 20% Polyester Fleece (360 GSM)',
    fit: 'Relaxed Youth Fit (Ages 8–14)',
    modelInfo: 'Ages 10–12 wearing Size M',
    careInstructions: ['Machine wash cold', 'Tumble dry low'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Forest Emerald', hex: '#104934', stock: 18 },
      { name: 'Jet Black', hex: '#000000', stock: 24 },
    ],
    stockBySize: { XS: 0, S: 10, M: 14, L: 12, XL: 6 },
    sizeChartNote: 'Juniors sizing in inches (ages 8–14)',
    sizeChart: [
      { size: 'S', chest: '34"', length: '21.5"', shoulder: '15.0"' },
      { size: 'M', chest: '36"', length: '22.5"', shoulder: '16.0"' },
      { size: 'L', chest: '38"', length: '24.0"', shoulder: '17.0"' },
      { size: 'XL', chest: '40"', length: '25.5"', shoulder: '18.0"' },
    ],
    image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    galleryImages: [
      '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
      '/src/assets/images/product_polo_emerald_1796288216364.jpg',
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/footwear_court_sneakers_1796292611873.jpg',
    ],
    badgeText: 'Juniors',
    featured: true,
    active: true,
    supplierName: 'AVOR Atelier Direct',
    createdAt: '2026-11-30T11:00:00.000Z',
  },
];

export const SEED_DROPSHIPPERS: DropshipperProvider[] = [
  {
    id: 'ds_spocket',
    name: 'Spocket EU & US Luxury',
    region: 'Europe & North America',
    specialty: 'Tailored Outerwear, Merino Knitwear & Boutique Basics',
    status: 'connected',
    apiEndpoint: 'https://api.spocket.co/v2/avor-sync',
    apiKeyMasked: 'spk_live_••••••94a2',
    markupPercent: 135,
    autoSyncInventory: true,
    shippingDays: '3–5 Business Days',
    lastSyncedAt: '2026-12-02T18:40:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'SPK-TRN-771',
        title: 'DOUBLE-BREASTED TECHNICAL TRENCH',
        category: 'Women',
        subCategory: 'Outerwear',
        gender: 'WOMEN',
        collection: 'Winter Tailoring',
        supplierCost: 7800,
        suggestedRetail: 18490,
        fabric: 'Water-Repellent Gabardine Cotton',
        fit: 'Relaxed Draped Tailoring',
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Sandstone Khaki', hex: '#C2B39B', stock: 25 },
          { name: 'Jet Black', hex: '#000000', stock: 18 },
        ],
        image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
        stockAvailable: 43,
      },
      {
        supplierSku: 'SPK-LTH-224',
        title: 'HERITAGE TWILL DAD CAP',
        category: 'Accessories',
        subCategory: 'Accessories',
        gender: 'UNISEX',
        collection: 'Court Heritage',
        supplierCost: 950,
        suggestedRetail: 2490,
        fabric: '100% Brushed Chino Cotton Twill',
        fit: 'Adjustable Strap One-Size',
        sizes: ['ONE SIZE'],
        colors: [
          { name: 'Forest Emerald', hex: '#104934', stock: 50 },
          { name: 'Jet Black', hex: '#000000', stock: 45 },
        ],
        image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
        stockAvailable: 95,
      },
    ],
  },
  {
    id: 'ds_cj',
    name: 'CJ Dropshipping Global',
    region: 'Global Express Warehouses',
    specialty: 'High-Street Streetwear, Fleece Hoodies & Cargo Silhouettes',
    status: 'disconnected',
    apiEndpoint: 'https://developers.cjdropshipping.com/api2.0/v1',
    apiKeyMasked: '',
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: '5–8 Business Days',
    lastSyncedAt: null,
    catalogFeed: [
      {
        supplierSku: 'CJ-STR-501',
        title: 'ACID-WASH HEAVY BOXY TEE',
        category: 'New Arrivals',
        subCategory: 'T-Shirts',
        gender: 'UNISEX',
        collection: 'Monolith Street',
        supplierCost: 1350,
        suggestedRetail: 3490,
        fabric: '280gsm Heavyweight Combed Jersey',
        fit: 'Oversized Drop-Shoulder',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Jet Black', hex: '#000000', stock: 60 },
          { name: 'Crisp White', hex: '#FFFFFF', stock: 55 },
        ],
        image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
        stockAvailable: 115,
      },
      {
        supplierSku: 'CJ-CRG-812',
        title: 'CRISP POPLIN ARCHITECTURAL SHIRT',
        category: 'Men',
        subCategory: 'Shirts',
        gender: 'MEN',
        collection: 'Winter Tailoring',
        supplierCost: 2400,
        suggestedRetail: 5990,
        fabric: '100% Mercerized Long-Staple Poplin',
        fit: 'Relaxed Tailored Fit',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Crisp White', hex: '#FFFFFF', stock: 34 },
          { name: 'Jet Black', hex: '#000000', stock: 42 },
        ],
        image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
        stockAvailable: 76,
      },
    ],
  },
  {
    id: 'ds_daraz',
    name: 'Daraz.pk Seller Center & Mall Sync',
    region: 'All-Pakistan Marketplace & DEX (150+ Cities)',
    specialty: 'Sync AVOR Catalog with Daraz.pk Seller Center & Nationwide Daraz Express COD',
    status: 'connected',
    apiEndpoint: 'https://api.sellercenter.daraz.pk/rest',
    apiKeyMasked: 'drz_pk_••••••882c',
    markupPercent: 125,
    autoSyncInventory: true,
    shippingDays: '1–3 Working Days (All Pakistan COD)',
    lastSyncedAt: '2026-12-10T09:15:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'DRZ-KN-401',
        title: 'MERINO BLEND FINE KNIT CREWNECK',
        category: 'Men',
        subCategory: 'Sweaters',
        gender: 'MEN',
        collection: 'Winter Tailoring',
        supplierCost: 2650,
        suggestedRetail: 5990,
        fabric: '60% Combed Cotton, 40% Fine Merino Wool',
        fit: 'Tailored Regular Fit',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Jet Black', hex: '#000000', stock: 38 },
          { name: 'Forest Emerald', hex: '#104934', stock: 26 },
        ],
        image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
        stockAvailable: 64,
      },
      {
        supplierSku: 'DRZ-DN-408',
        title: 'SELVEDGE TAPERED WORK DENIM',
        category: 'Men',
        subCategory: 'Denim',
        gender: 'MEN',
        collection: 'New Denim Drop',
        supplierCost: 2850,
        suggestedRetail: 6490,
        fabric: '13.5oz Rope-Dyed Indigo Selvedge Denim',
        fit: 'Relaxed Tapered Fit',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Raw Indigo', hex: '#233142', stock: 32 },
          { name: 'Jet Black', hex: '#000000', stock: 28 },
        ],
        image: '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
        stockAvailable: 60,
      },
    ],
  },
  {
    id: 'ds_alibaba',
    name: 'Alibaba.com Wholesale & Dropship',
    region: 'Global Factory Direct (Alibaba Trade Assurance)',
    specialty: 'Verified Apparel Factories · Bulk & Dropship Sourcing with Auto PKR Margin',
    status: 'connected',
    apiEndpoint: 'https://open-api.alibaba.com/router/rest',
    apiKeyMasked: 'alb_trd_••••••419f',
    markupPercent: 145,
    autoSyncInventory: true,
    shippingDays: '5–9 Business Days (Air Express)',
    lastSyncedAt: '2026-12-10T11:30:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'ALB-OW-902',
        title: 'TECHNICAL CROPPED FIELD JACKET',
        category: 'New Arrivals',
        subCategory: 'Outerwear',
        gender: 'UNISEX',
        collection: 'Artisanal Outerwear',
        supplierCost: 4900,
        suggestedRetail: 11990,
        fabric: '3-Layer Matte Nylon Cotton Canvas',
        fit: 'Boxy Architectural Cut',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Jet Black', hex: '#000000', stock: 45 },
          { name: 'Forest Emerald', hex: '#104934', stock: 30 },
        ],
        image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
        stockAvailable: 75,
      },
      {
        supplierSku: 'ALB-FW-915',
        title: 'MINIMALIST WELTED LEATHER DERBY',
        category: 'Accessories',
        subCategory: 'Footwear',
        gender: 'MEN',
        collection: 'Footwear Capsule',
        supplierCost: 3600,
        suggestedRetail: 8990,
        fabric: 'Full-Grain Matte Leather · Stacked Crepe Sole',
        fit: 'True to EU/UK Sizing',
        sizes: ['40', '41', '42', '43', '44'],
        colors: [
          { name: 'Jet Black', hex: '#000000', stock: 32 },
        ],
        image: '/src/assets/images/footwear_penny_loafers_1796292610944.jpg',
        stockAvailable: 32,
      },
    ],
  },
  {
    id: 'ds_local_pakistan',
    name: 'Pakistan National Express Hub',
    region: 'All-Pakistan Nationwide Express (150+ Cities)',
    specialty: 'Nationwide COD Dispatch · Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities',
    status: 'connected',
    apiEndpoint: 'https://hub.pakexpress-knit.pk/v1/inventory',
    apiKeyMasked: 'pak_exp_••••••310b',
    markupPercent: 145,
    autoSyncInventory: true,
    shippingDays: '1–3 Working Days (All Pakistan COD)',
    lastSyncedAt: '2026-12-03T06:15:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'PAK-PL-330',
        title: 'RIBBED COLLAR COURT POLO',
        category: 'Men',
        subCategory: 'Polos',
        gender: 'MEN',
        collection: 'Court Heritage',
        supplierCost: 1950,
        suggestedRetail: 4990,
        fabric: '100% Mercerized Piqué Cotton',
        fit: 'Smart Regular Fit',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Forest Emerald', hex: '#104934', stock: 45 },
          { name: 'Crisp White', hex: '#FFFFFF', stock: 30 },
        ],
        image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
        stockAvailable: 75,
      },
    ],
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord_1001',
    orderNumber: 'AVR-1042',
    createdAt: '2026-12-02T14:22:00.000Z',
    customer: {
      fullName: 'Hamza Tariq',
      email: 'hamza.tariq@example.com',
      phone: '',
      address: 'House 14, Street 6, Sector F-7/2',
      city: 'Islamabad',
      postalCode: '44000',
      country: 'Pakistan',
    },
    items: [
      {
        productId: 'prod_polo_01',
        sku: 'AVR-PL-104',
        title: 'HERITAGE PIQUÉ KNIT POLO',
        price: 5490,
        costPrice: 2150,
        image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
        size: 'M',
        colorName: 'Forest Emerald',
        colorHex: '#104934',
        quantity: 2,
        supplierName: 'AVOR Atelier Direct',
      },
    ],
    subtotal: 10980,
    shippingFee: 0,
    discountAmount: 0,
    total: 10980,
    totalCost: 4300,
    grossProfit: 6680,
    paymentMethod: 'cod',
    paymentStatus: 'pending_cod',
    fulfillmentStatus: 'processing',
  },
  {
    id: 'ord_1002',
    orderNumber: 'AVR-1041',
    createdAt: '2026-12-01T19:05:00.000Z',
    customer: {
      fullName: 'Ayesha Siddiqui',
      email: 'ayesha.s@example.com',
      phone: '',
      address: 'Plot 18, Clifton Block 4',
      city: 'Karachi',
      postalCode: '75600',
      country: 'Pakistan',
    },
    items: [
      {
        productId: 'prod_jacket_03',
        sku: 'AVR-OW-301',
        title: 'SUEDE OVERLAY JACKET',
        price: 21990,
        costPrice: 9400,
        image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
        size: 'S',
        colorName: 'Jet Black',
        colorHex: '#000000',
        quantity: 1,
        supplierName: 'Spocket EU Atelier',
      },
    ],
    subtotal: 21990,
    shippingFee: 0,
    discountCode: 'AVOR10',
    discountAmount: 2199,
    total: 19791,
    totalCost: 9400,
    grossProfit: 10391,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    fulfillmentStatus: 'sent_to_dropshipper',
  },
];

let memoryFallbackRecord: PersistedStoreRecord | null = null;

function buildSeedRecord(): PersistedStoreRecord {
  return {
    products: SEED_PRODUCTS,
    dropshippers: SEED_DROPSHIPPERS,
    orders: SEED_ORDERS,
    settings: DEFAULT_SETTINGS,
    newsletterSubscribers: [],
  };
}

function normalizePersistedProduct(product: Product): Product {
  const seedMatch = SEED_PRODUCTS.find((s) => s.id === product.id);
  const normalizedColors = Array.isArray(product.colors)
    ? product.colors.map((c) => {
        const lower = (c.hex || '').toLowerCase();
        if (['#111111', '#141414', '#252720', '#2b2d30', '#383b40', '#22231f'].includes(lower)) {
          return { ...c, hex: '#000000' };
        }
        if (['#f4f4f2', '#f3f2ee', '#f0ece3', '#f7f5f0'].includes(lower)) {
          return { ...c, hex: '#FFFFFF' };
        }
        return c;
      })
    : [];

  return {
    ...product,
    colors: normalizedColors,
    sizeChart:
      Array.isArray(product.sizeChart) && product.sizeChart.length > 0
        ? product.sizeChart
        : seedMatch?.sizeChart,
    sizeChartNote: product.sizeChartNote || seedMatch?.sizeChartNote,
  };
}

function normalizeAccentColor(hex?: string): StoreSettings['accentColor'] {
  if (hex === '#000000' || hex === '#104934') return hex;
  if (hex === '#111111') return '#000000';
  return '#104934';
}

const STORE_KV_KEY = 'avor:store:v1';

interface CloudKvConfig {
  url: string;
  token: string;
}

export function getCloudKvConfig(): CloudKvConfig | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

export function hasCloudKvConfigured(): boolean {
  return getCloudKvConfig() !== null;
}

function normalizePersistedStoreRecord(parsed: Partial<PersistedStoreRecord>): PersistedStoreRecord {
  const rawProducts = Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS;
  const rawDropshippers = Array.isArray(parsed.dropshippers)
    ? parsed.dropshippers
    : SEED_DROPSHIPPERS;
  const upgradedDropshippers = rawDropshippers.map((d) =>
    d.id === 'ds_local_lahore' || d.name === 'Lahore Export Knitwear Hub'
      ? {
          ...d,
          id: 'ds_local_pakistan',
          name: 'Pakistan National Express Hub',
          region: 'All-Pakistan Nationwide Express (150+ Cities)',
          specialty:
            'Nationwide COD Dispatch · Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities',
          shippingDays: '1–3 Working Days (All Pakistan COD)',
        }
      : d
  );
  for (const requiredProvider of SEED_DROPSHIPPERS) {
    if (!upgradedDropshippers.some((d) => d.id === requiredProvider.id)) {
      upgradedDropshippers.push(requiredProvider);
    }
  }
  return {
    products: rawProducts.map((prod) =>
      normalizePersistedProduct(
        prod.supplierName === 'Lahore Export Knitwear Hub'
          ? { ...prod, supplierName: 'Pakistan National Express Hub' }
          : prod
      )
    ),
    dropshippers: upgradedDropshippers,
    orders: Array.isArray(parsed.orders) ? parsed.orders : SEED_ORDERS,
    settings: parsed.settings
      ? {
          ...DEFAULT_SETTINGS,
          ...parsed.settings,
          ownerEmail:
            !parsed.settings.ownerEmail ||
            parsed.settings.ownerEmail === 'izhanali3335@gmail.com'
              ? DEFAULT_SETTINGS.ownerEmail
              : parsed.settings.ownerEmail,
          supportEmail:
            !parsed.settings.supportEmail ||
            parsed.settings.supportEmail === 'support@avor.store' ||
            parsed.settings.supportEmail === 'concierge@avor.store'
              ? DEFAULT_SETTINGS.supportEmail
              : parsed.settings.supportEmail,
          accentColor: normalizeAccentColor(parsed.settings.accentColor),
          sectionImages: {
            ...DEFAULT_SETTINGS.sectionImages,
            ...(parsed.settings.sectionImages || {}),
          },
          categoryStripItems:
            Array.isArray(parsed.settings.categoryStripItems) &&
            parsed.settings.categoryStripItems.length > 0
              ? parsed.settings.categoryStripItems
              : DEFAULT_SETTINGS.categoryStripItems,
          promoBanner: {
            ...DEFAULT_SETTINGS.promoBanner,
            ...(parsed.settings.promoBanner || {}),
          },
          sectionTitles: {
            ...DEFAULT_SETTINGS.sectionTitles,
            ...(parsed.settings.sectionTitles || {}),
          },
          sectionVisibility: {
            ...DEFAULT_SETTINGS.sectionVisibility,
            ...(parsed.settings.sectionVisibility || {}),
          },
          heroSlides:
            Array.isArray(parsed.settings.heroSlides) && parsed.settings.heroSlides.length > 0
              ? parsed.settings.heroSlides
              : DEFAULT_SETTINGS.heroSlides,
        }
      : DEFAULT_SETTINGS,
    newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
      ? parsed.newsletterSubscribers
      : [],
    ownerAuthHash: typeof parsed.ownerAuthHash === 'string' ? parsed.ownerAuthHash : undefined,
    ownerSessionVersion:
      typeof parsed.ownerSessionVersion === 'number' && parsed.ownerSessionVersion >= 1
        ? Math.floor(parsed.ownerSessionVersion)
        : 1,
  };
}

export function readStoreData(): PersistedStoreRecord {
  const { dbDir, dbFile } = getStoragePaths();
  try {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    if (!fs.existsSync(dbFile)) {
      if (memoryFallbackRecord) {
        return memoryFallbackRecord;
      }
      const seed = buildSeedRecord();
      try {
        fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), 'utf8');
      } catch {
        // Fallback to in-memory seed when host filesystem is read-only
      }
      memoryFallbackRecord = seed;
      return seed;
    }
    const raw = fs.readFileSync(dbFile, 'utf8');
    const parsed = JSON.parse(raw) as PersistedStoreRecord;
    const record = normalizePersistedStoreRecord(parsed);
    memoryFallbackRecord = record;
    return record;
  } catch {
    if (memoryFallbackRecord) {
      return memoryFallbackRecord;
    }
    const seed = buildSeedRecord();
    memoryFallbackRecord = seed;
    return seed;
  }
}

export function writeStoreData(data: PersistedStoreRecord): void {
  memoryFallbackRecord = data;
  const { dbDir, dbFile } = getStoragePaths();
  try {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Keep memoryFallbackRecord updated even if serverless filesystem rejects writes
  }
}

export async function readStoreDataAsync(): Promise<PersistedStoreRecord> {
  const kv = getCloudKvConfig();
  if (!kv) {
    return readStoreData();
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(kv.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['GET', STORE_KV_KEY]),
      signal: ctrl.signal,
    });
    if (res.ok) {
      const json = (await res.json()) as { result?: unknown };
      if (typeof json.result === 'string' && json.result.trim()) {
        const parsed = JSON.parse(json.result) as Partial<PersistedStoreRecord>;
        const record = normalizePersistedStoreRecord(parsed);
        writeStoreData(record);
        return record;
      }
      const seed = readStoreData();
      await writeStoreDataAsync(seed);
      return seed;
    }
  } catch {
    // Fall back to local/tmp storage if Cloud KV is transiently unreachable
  } finally {
    clearTimeout(timer);
  }
  return readStoreData();
}

export async function writeStoreDataAsync(data: PersistedStoreRecord): Promise<void> {
  writeStoreData(data);
  const kv = getCloudKvConfig();
  if (!kv) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    await fetch(kv.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', STORE_KV_KEY, JSON.stringify(data)]),
      signal: ctrl.signal,
    });
  } catch {
    // Local/memory fallback already updated above
  } finally {
    clearTimeout(timer);
  }
}

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_KV_ASSET_BYTES = 24 * 1024 * 1024; // Upstash KV asset mirror cap (24 MB per file)
const KV_ASSET_CHUNK_BYTES = 512 * 1024; // 512 KB raw (~683 KB base64) per KV key
const memoryAssetFallback = new Map<string, { data: Buffer; contentType: string }>();

function cacheAssetInMemory(filename: string, data: Buffer, contentType: string): void {
  if (data.byteLength > 25 * 1024 * 1024) return;
  if (memoryAssetFallback.size >= 24) {
    const oldest = memoryAssetFallback.keys().next().value;
    if (oldest) memoryAssetFallback.delete(oldest);
  }
  memoryAssetFallback.set(filename, { data, contentType });
}

async function kvCommand<T = unknown>(args: unknown[], timeoutMs = 4500): Promise<T | null> {
  const kv = getCloudKvConfig();
  if (!kv) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(kv.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: T };
    return json.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function saveUploadedAssetAsync(
  filename: string,
  filePath: string,
  contentType: string,
  fileSize: number
): Promise<void> {
  const kv = getCloudKvConfig();
  if (fileSize <= 25 * 1024 * 1024) {
    try {
      const buf = fs.readFileSync(filePath);
      cacheAssetInMemory(filename, buf, contentType);
      if (!kv || fileSize > MAX_KV_ASSET_BYTES) return;
      const chunkCount = Math.max(1, Math.ceil(buf.byteLength / KV_ASSET_CHUNK_BYTES));
      const writePromises: Promise<unknown>[] = [];
      for (let i = 0; i < chunkCount; i++) {
        const slice = buf.subarray(i * KV_ASSET_CHUNK_BYTES, (i + 1) * KV_ASSET_CHUNK_BYTES);
        writePromises.push(
          kvCommand(['SET', `avor:upload:${filename}:c:${i}`, slice.toString('base64')], 8000)
        );
      }
      await Promise.all(writePromises);
      await kvCommand([
        'SET',
        `avor:upload:${filename}:meta`,
        JSON.stringify({ contentType, chunkCount, size: buf.byteLength }),
      ]);
    } catch {
      // Disk file already persisted
    }
  }
}

export async function readUploadedAssetAsync(
  filename: string
): Promise<{ data: Buffer; contentType: string } | null> {
  const memHit = memoryAssetFallback.get(filename);
  if (memHit) return memHit;

  const kv = getCloudKvConfig();
  if (!kv) return null;

  const metaRaw = await kvCommand<string>(['GET', `avor:upload:${filename}:meta`]);
  if (typeof metaRaw !== 'string' || !metaRaw.trim()) return null;

  try {
    const meta = JSON.parse(metaRaw) as { contentType?: string; chunkCount?: number };
    const chunkCount = Math.max(1, Number(meta.chunkCount) || 1);
    const chunkResults = await Promise.all(
      Array.from({ length: chunkCount }, (_, i) =>
        kvCommand<string>(['GET', `avor:upload:${filename}:c:${i}`], 8000)
      )
    );
    const parts: Buffer[] = [];
    for (const chunkB64 of chunkResults) {
      if (typeof chunkB64 !== 'string') return null;
      parts.push(Buffer.from(chunkB64, 'base64'));
    }
    const combined = Buffer.concat(parts);
    const contentType = meta.contentType || 'application/octet-stream';
    cacheAssetInMemory(filename, combined, contentType);

    // Warm local/tmp uploadDir cache
    try {
      const uploadDir = getStoragePaths().uploadDir;
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const target = path.resolve(uploadDir, filename);
      if (target.startsWith(uploadDir + path.sep)) {
        fs.writeFileSync(target, combined);
      }
    } catch {
      // Ignore if tmp write fails
    }

    return { data: combined, contentType };
  } catch {
    return null;
  }
}

