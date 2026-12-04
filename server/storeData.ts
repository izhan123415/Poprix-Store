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
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'AVOR',
  announcementEnabled: true,
  announcementText: 'Complimentary Express Shipping on Prepaid Orders · Code AVOR10 for 10% Off',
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
  accentColor: '#252720',
  ownerEmail: 'izhanali3335@gmail.com',
  supportEmail: 'support@avor.store',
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
      { name: 'Obsidian Black', hex: '#141414', stock: 18 },
      { name: 'Warm Charcoal', hex: '#3D3D3A', stock: 12 },
    ],
    stockBySize: { XS: 0, S: 7, M: 11, L: 8, XL: 4 },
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
      { name: 'Obsidian Black', hex: '#151515', stock: 21 },
      { name: 'Olive Slate', hex: '#4B5043', stock: 17 },
    ],
    stockBySize: { XS: 6, S: 10, M: 12, L: 6, XL: 4 },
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
      { name: 'Midnight Noir', hex: '#141414', stock: 16 },
      { name: 'Taupe Stone', hex: '#8F877B', stock: 10 },
    ],
    stockBySize: { XS: 6, S: 9, M: 8, L: 5, XL: 0 },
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
      { name: 'Washed Slate', hex: '#3D4249', stock: 40 },
      { name: 'Jet Charcoal', hex: '#1C1D20', stock: 22 },
      { name: 'Stone Ash', hex: '#C7C2B8', stock: 15 },
    ],
    stockBySize: { XS: 6, S: 18, M: 22, L: 20, XL: 11 },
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
      { name: 'Oatmeal Melange', hex: '#CFC5B4', stock: 24 },
      { name: 'Warm Stone', hex: '#9E9689', stock: 18 },
      { name: 'Forest Emerald', hex: '#104934', stock: 12 },
    ],
    stockBySize: { XS: 10, S: 16, M: 18, L: 10, XL: 0 },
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
      { name: 'Obsidian Black', hex: '#141414', stock: 26 },
      { name: 'Chalk Ivory', hex: '#F2EFE9', stock: 19 },
    ],
    stockBySize: { XS: 8, S: 16, M: 24, L: 18, XL: 13 },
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
      { name: 'Washed Graphite', hex: '#3A3E44', stock: 16 },
    ],
    stockBySize: { XS: 5, S: 11, M: 14, L: 9, XL: 6 },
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
      { name: 'Coal Wash', hex: '#2B2D30', stock: 14 },
    ],
    stockBySize: { XS: 0, S: 10, M: 16, L: 14, XL: 8 },
    image: '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
    galleryImages: [
      '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
      '/src/assets/images/product_denim_cargo_1796288218944.jpg',
      '/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg',
      '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    ],
    featured: true,
    active: true,
    supplierName: 'Lahore Export Knitwear Hub',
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
      'Roomy through the seat and thigh with a clean fall over sneakers or Chelsea boots. Enzyme-washed charcoal finish.',
    fabric: '99% Cotton, 1% Comfort Elastane Twill',
    fit: 'Relaxed Fit · Slight Taper',
    modelInfo: 'Model height 183cm / Wears Size 32',
    careInstructions: ['Machine wash cold', 'Do not bleach'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Washed Charcoal', hex: '#393C40', stock: 20 },
      { name: 'Raw Indigo', hex: '#233142', stock: 15 },
    ],
    stockBySize: { XS: 0, S: 8, M: 14, L: 12, XL: 6 },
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
      { name: 'Ecru Natural', hex: '#E5E0D5', stock: 12 },
    ],
    stockBySize: { XS: 7, S: 12, M: 10, L: 7, XL: 0 },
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
      { name: 'Espresso Brown', hex: '#4B2D23', stock: 20 },
      { name: 'Obsidian Black', hex: '#141414', stock: 25 },
    ],
    stockBySize: { '40': 6, '41': 10, '42': 14, '43': 10, '44': 5 },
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
      'Court-inspired paneled trainers crafted with tonal suede overlays, perforated vamp, and cupsole rubber traction.',
    fabric: 'Nubuck & Smooth Vegan Leather Upper · Rubber Cupsole',
    fit: 'True to size · Wide toe box comfort',
    modelInfo: 'Includes tonal & cream spare laces',
    careInstructions: ['Use suede eraser on overlays', 'Air dry only'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Chalk / Olive', hex: '#D8D4C9', stock: 26 },
      { name: 'Triple Black', hex: '#181818', stock: 20 },
    ],
    stockBySize: { '40': 8, '41': 12, '42': 14, '43': 8, '44': 4 },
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
      { name: 'Oxblood Espresso', hex: '#3B231E', stock: 18 },
      { name: 'Jet Black', hex: '#121212', stock: 22 },
    ],
    stockBySize: { '40': 5, '41': 9, '42': 12, '43': 9, '44': 5 },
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
      'Heritage moc-toe derby finished in sand brushed suede with waxed tonal laces and cushioned gum-rubber outsole.',
    fabric: 'Brushed Split Suede Upper · Natural Gum Sole',
    fit: 'Relaxed Everyday Fit',
    modelInfo: 'Contrast stitched apron collar',
    careInstructions: ['Spray with suede protector before wear'],
    sizes: ['40', '41', '42', '43', '44'],
    colors: [
      { name: 'Sandstone Tan', hex: '#B99A77', stock: 19 },
      { name: 'Tobacco Brown', hex: '#6E4E34', stock: 15 },
    ],
    stockBySize: { '40': 4, '41': 8, '42': 11, '43': 7, '44': 4 },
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
      { name: 'Chalk White', hex: '#F3F2EE', stock: 42 },
      { name: 'Jet Black', hex: '#141414', stock: 50 },
      { name: 'Forest Pine', hex: '#104934', stock: 30 },
    ],
    stockBySize: { XS: 12, S: 25, M: 35, L: 28, XL: 15 },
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
    supplierName: 'Lahore Export Knitwear Hub',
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
      { name: 'Warm Stone', hex: '#B4AA99', stock: 28 },
      { name: 'Obsidian Black', hex: '#141414', stock: 32 },
    ],
    stockBySize: { XS: 8, S: 14, M: 16, L: 12, XL: 6 },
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
      { name: 'Matte Black', hex: '#141414', stock: 45 },
      { name: 'Espresso Brown', hex: '#4A3124', stock: 38 },
    ],
    stockBySize: { XS: 0, S: 15, M: 25, L: 20, XL: 12 },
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
      { name: 'Slate Navy', hex: '#2E3A4B', stock: 24 },
      { name: 'Forest Emerald', hex: '#104934', stock: 18 },
    ],
    stockBySize: { XS: 0, S: 10, M: 14, L: 12, XL: 6 },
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
          { name: 'Obsidian Black', hex: '#141414', stock: 18 },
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
          { name: 'Matte Black', hex: '#141414', stock: 45 },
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
          { name: 'Charcoal Wash', hex: '#383B40', stock: 60 },
          { name: 'Chalk White', hex: '#F3F2EE', stock: 55 },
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
          { name: 'Optic White', hex: '#F4F4F2', stock: 34 },
          { name: 'Obsidian Black', hex: '#141414', stock: 42 },
        ],
        image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
        stockAvailable: 76,
      },
    ],
  },
  {
    id: 'ds_local_lahore',
    name: 'Lahore Export Knitwear Hub',
    region: 'Pakistan Domestic Express',
    specialty: 'Same-Day COD Dispatch · Export Surplus Denim & Polos',
    status: 'connected',
    apiEndpoint: 'https://hub.exportknit.pk/v1/inventory',
    apiKeyMasked: 'lhr_exp_••••••310b',
    markupPercent: 145,
    autoSyncInventory: true,
    shippingDays: '1–3 Working Days (COD Ready)',
    lastSyncedAt: '2026-12-03T06:15:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'LHR-PL-330',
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
          { name: 'Ivory Cream', hex: '#F0ECE3', stock: 30 },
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
      phone: '+92 321 4567890',
      address: '24-B Main Boulevard, DHA Phase 5',
      city: 'Lahore',
      postalCode: '54792',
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
      phone: '+92 300 9876543',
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
        colorName: 'Obsidian Black',
        colorHex: '#111111',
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
    const record: PersistedStoreRecord = {
      products: Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS,
      dropshippers: Array.isArray(parsed.dropshippers) ? parsed.dropshippers : SEED_DROPSHIPPERS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : SEED_ORDERS,
      settings: parsed.settings
        ? {
            ...DEFAULT_SETTINGS,
            ...parsed.settings,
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
    };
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
