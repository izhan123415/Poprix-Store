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

const IMG_HERO = '/src/assets/images/hero_womens_couture_1797526561879.jpg';
const IMG_STITCHED_IVORY = '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
const IMG_STITCHED_BLUSH = '/src/assets/images/stitched_blush_formal_1797526563596.jpg';
const IMG_STITCHED_TAUPE = '/src/assets/images/stitched_taupe_coord_1797526562394.jpg';
const IMG_UNSTITCHED_LAWN = '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg';
const IMG_UNSTITCHED_CHIFFON = '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg';

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'AVOR',
  announcementEnabled: true,
  announcementText:
    'Stitched Pret · Bridal Formals · Unstitched 3-Pc · Nationwide COD & Bank Transfer · Code AVOR10',
  currencyCode: 'PKR',
  currencySymbol: 'Rs. ',
  freeShippingThreshold: 10000,
  standardShippingRate: 350,
  codEnabled: true,
  bankAccount: {
    enabled: true,
    bankName: '',
    accountTitle: "AVOR Women's Fashion",
    accountNumber: '',
    iban: '',
    instructions:
      'Transfer your exact order total via IBAN or Raast and enter your Transaction ID below or reply to your order confirmation email.',
  },
  promoCode: 'AVOR10',
  promoDiscountPercent: 10,
  heroEyebrow: "Women's Couture 2027",
  heroTitle: 'Grace in Every Thread',
  heroSubtitle:
    'Hand-finished stitched luxury pret, bridal & festive chiffon formals, and three-piece embroidered unstitched lawn suites tailored across Pakistan.',
  heroCtaLabel: 'EXPLORE COLLECTION',
  accentColor: '#8B6F63',
  ownerEmail: 'avorclo252@gmail.com',
  supportEmail: 'avorclo252@gmail.com',
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  settingsUpdatedAt: '2026-12-01T00:00:00.000Z',
  heroSlides: [
    {
      id: 'slide_1',
      title: 'Grace in Every Thread',
      subtitle:
        'Hand-finished stitched three-piece raw silk pret and delicate zari embroidery tailored for the modern Pakistani wardrobe.',
      ctaLabel: 'SHOP STITCHED PRET',
      image: IMG_HERO,
      targetFilter: '3-Piece Stitched',
    },
    {
      id: 'slide_2',
      title: 'Bridal & Festive Formals',
      subtitle:
        'Luminous blush chiffon peshwas cuts, zardozi motifs, and woven zari organza dupattas crafted for walima, nikah, and evening soirées.',
      ctaLabel: 'SHOP FESTIVE FORMALS',
      image: IMG_STITCHED_BLUSH,
      targetFilter: 'Festive Formals',
    },
    {
      id: 'slide_3',
      title: 'The Unstitched Lawn Edit',
      subtitle:
        'Three-piece embroidered Swiss voile lawn and pure chiffon dupatta suites ready for your signature bespoke silhouette.',
      ctaLabel: 'SHOP UNSTITCHED',
      image: IMG_UNSTITCHED_LAWN,
      targetFilter: '3-Piece Unstitched',
    },
  ],
  categoryStripItems: [
    {
      label: 'Stitched Suits',
      subCategory: '3-Piece Stitched',
      targetCategory: 'Stitched',
      image: IMG_STITCHED_IVORY,
    },
    {
      label: 'Unstitched 3-Pc',
      subCategory: '3-Piece Unstitched',
      targetCategory: 'Unstitched',
      image: IMG_UNSTITCHED_LAWN,
    },
    {
      label: 'Luxury Pret',
      subCategory: 'Luxury Pret',
      targetCategory: 'Luxury Pret',
      image: IMG_HERO,
    },
    {
      label: 'Festive Formals',
      subCategory: 'Festive Formals',
      targetCategory: 'Formals',
      image: IMG_STITCHED_BLUSH,
    },
    {
      label: 'Co-Ords & Kurtis',
      subCategory: 'Co-Ords & Kurtis',
      targetCategory: 'Stitched',
      image: IMG_STITCHED_TAUPE,
    },
    {
      label: 'Dupattas & Shawls',
      subCategory: 'Dupattas & Shawls',
      targetCategory: 'Accessories',
      image: IMG_UNSTITCHED_CHIFFON,
    },
  ],
  sectionImages: {
    focusBanner: IMG_STITCHED_BLUSH,
    denimBanner: IMG_UNSTITCHED_LAWN,
    moodBasics: IMG_STITCHED_TAUPE,
    moodKnits: IMG_UNSTITCHED_LAWN,
    footwearBanner: IMG_UNSTITCHED_CHIFFON,
    promoBannerBg: IMG_HERO,
    womenSplit: IMG_STITCHED_IVORY,
    juniorsSplit: IMG_STITCHED_TAUPE,
  },
  promoBanner: {
    enabled: true,
    headline: 'SEASONAL STITCHED & UNSTITCHED PRIVILEGES',
    subheadline: 'UP TO 20% OFF',
    badgeText: "AVOR WOMEN'S ATELIER EDIT",
  },
  sectionTitles: {
    categoriesInFocus: 'Stitched Pret & Formals',
    denimDrop: 'Unstitched 3-Piece Edit',
    denimSubtitle: 'Embroidered Swiss lawn, silk, and pure chiffon suites crafted for tailored perfection.',
    shopTheMood: 'Artisanal Craft',
    footwear: 'Chiffon & Organza Suits',
    mustHaves: 'Signature Wardrobe',
    community: 'ATELIER JOURNAL',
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
    id: 'prod_st_noor_01',
    slug: 'noor-ivory-raw-silk-3pc-pret',
    sku: 'AVR-ST-101',
    title: 'NOOR IVORY 3-PC RAW SILK PRET',
    subtitle: '3-PIECE STITCHED | WOMEN',
    category: 'Stitched',
    subCategory: '3-Piece Stitched',
    gender: 'WOMEN',
    collection: 'Luxury Pret',
    price: 14990,
    compareAtPrice: 17990,
    costPrice: 6400,
    description:
      'Finely tailored ivory pure raw silk kameez with champagne tilla and pearl resham neckline embroidery, paired with a straight flared trouser and gold-bordered organza dupatta.',
    fabric: '100% Pure Raw Silk Shirt & Trouser · Woven Organza Dupatta',
    fit: 'Tailored A-Line Stitched Kameez · Ready to Wear',
    modelInfo: 'Model is 5\'7" (170cm) wearing size S',
    careInstructions: [
      'Dry clean recommended for silk and metallic zari work',
      'Steam press on reverse side using low silk setting',
      'Store folded in breathable cotton garment bag',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 22 },
      { name: 'Champagne Beige', hex: '#D7C2A8', stock: 16 },
    ],
    stockBySize: { XS: 6, S: 12, M: 10, L: 6, XL: 4 },
    sizeChartNote: 'Ready-to-wear Stitched garment measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '36"', length: '41.0"', shoulder: '13.8"', waist: '28"', sleeve: '20.5"' },
      { size: 'S', chest: '38"', length: '42.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.0"' },
      { size: 'M', chest: '40"', length: '43.0"', shoulder: '14.8"', waist: '32"', sleeve: '21.5"' },
      { size: 'L', chest: '43"', length: '44.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.0"' },
      { size: 'XL', chest: '46"', length: '44.5"', shoulder: '16.2"', waist: '38"', sleeve: '22.5"' },
    ],
    image: IMG_STITCHED_IVORY,
    galleryImages: [IMG_STITCHED_IVORY, IMG_HERO, IMG_STITCHED_BLUSH, IMG_UNSTITCHED_CHIFFON],
    badgeText: 'New Arrival',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    dropshipperId: 'ds_local_pakistan',
    supplierSku: 'PAK-ST-101',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'prod_st_zariya_02',
    slug: 'zariya-blush-chiffon-3pc-formal',
    sku: 'AVR-FM-204',
    title: 'ZARIYA BLUSH CHIFFON 3-PC FORMAL',
    subtitle: '3-PIECE STITCHED | FESTIVE FORMAL',
    category: 'Formals',
    subCategory: 'Festive Formals',
    gender: 'WOMEN',
    collection: 'Festive Edit 26',
    price: 18490,
    compareAtPrice: 21990,
    costPrice: 8200,
    description:
      'Dusty blush crinkle chiffon peshwas-cut shirt embellished with delicate sequin vines, silk lining, matching raw silk culottes, and a scalloped embroidered chiffon dupatta.',
    fabric: 'Pure Crinkle Chiffon · Silk Undershirt · Raw Silk Trouser',
    fit: 'Flared Festive Fit · Ready to Wear',
    modelInfo: 'Model is 5\'8" (173cm) wearing size S',
    careInstructions: [
      'Specialist dry clean only',
      'Do not wring or tumble dry over hand-worked sequins',
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Blush Pink', hex: '#D9A7A7', stock: 18 },
      { name: 'Taupe Brown', hex: '#8B6F63', stock: 10 },
    ],
    stockBySize: { XS: 4, S: 9, M: 8, L: 5, XL: 2 },
    sizeChartNote: 'Stitched formal dress flat measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '36"', length: '44.0"', shoulder: '13.8"', waist: '28"', sleeve: '21.0"' },
      { size: 'S', chest: '38"', length: '45.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: 'M', chest: '40"', length: '46.0"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: 'L', chest: '43"', length: '46.5"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: 'XL', chest: '46"', length: '47.0"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' },
    ],
    image: IMG_STITCHED_BLUSH,
    galleryImages: [IMG_STITCHED_BLUSH, IMG_HERO, IMG_STITCHED_IVORY, IMG_UNSTITCHED_CHIFFON],
    badgeText: 'Festive Edit',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    dropshipperId: 'ds_local_pakistan',
    supplierSku: 'PAK-FM-204',
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: 'prod_un_mahira_03',
    slug: 'mahira-swiss-lawn-3pc-unstitched',
    sku: 'AVR-UN-305',
    title: 'MAHIRA SWISS LAWN 3-PC UNSTITCHED',
    subtitle: '3-PIECE UNSTITCHED | EMBROIDERED LAWN',
    category: 'Unstitched',
    subCategory: '3-Piece Unstitched',
    gender: 'WOMEN',
    collection: 'Summer & Festive Lawn',
    price: 6990,
    compareAtPrice: 8490,
    costPrice: 2850,
    description:
      'Air-jet woven ivory Swiss lawn unstitched dress length featuring botanical neckline and daman embroidery, dyed cambric trouser, and a contrasting blush chiffon dupatta.',
    fabric: '100% Extra-Fine Swiss Voile Lawn · Pure Chiffon Dupatta',
    fit: 'Unstitched 3-Piece Dress Material (Tailorable XS–XXL)',
    modelInfo: 'Full 8.0-meter three-piece unstitched fabric suite',
    careInstructions: [
      'Wash cold separately before stitching',
      'Dry in shade to protect pastel resham dyes',
    ],
    sizes: ['3-PC UNSTITCHED'],
    colors: [
      { name: 'Ivory & Blush', hex: '#F9F7F3', stock: 34 },
      { name: 'Blush Rose', hex: '#D9A7A7', stock: 24 },
    ],
    stockBySize: { '3-PC UNSTITCHED': 58 },
    sizeChartNote: 'Unstitched fabric lengths & cut specifications (meters)',
    sizeChart: [
      {
        size: '3-PC UNSTITCHED',
        shirtCut: '3.0m Embroidered Front & Printed Back',
        trouserCut: '2.5m Dyed Cotton Cambric',
        dupattaCut: '2.5m Embroidered Crinkle Chiffon',
      },
    ],
    image: IMG_UNSTITCHED_LAWN,
    galleryImages: [IMG_UNSTITCHED_LAWN, IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY, IMG_HERO],
    badgeText: 'New Arrival',
    featured: true,
    active: true,
    supplierName: "Daraz.pk Women's Fashion & Unstitched",
    dropshipperId: 'ds_daraz',
    supplierSku: 'DRZ-WM-305',
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 'prod_st_mehar_04',
    slug: 'mehar-taupe-2pc-coord-kurti',
    sku: 'AVR-ST-114',
    title: 'MEHAR TAUPE 2-PC CO-ORD KURTI',
    subtitle: '2-PIECE STITCHED | EVERYDAY PRET',
    category: 'Stitched',
    subCategory: 'Co-Ords & Kurtis',
    gender: 'WOMEN',
    collection: 'Contemporary Pret',
    price: 7490,
    compareAtPrice: 8990,
    costPrice: 3100,
    description:
      'Elevated warm-taupe two-piece cotton jacquard co-ord featuring pintuck cuff sleeves, mother-of-pearl placket buttons, and wide-leg cropped trousers.',
    fabric: '100% Breathable Jacquard Cambric Cotton',
    fit: 'Relaxed Everyday Pret Fit · Ready to Wear',
    modelInfo: 'Model is 5\'6" (168cm) wearing size S',
    careInstructions: ['Cold machine wash gentle cycle', 'Warm iron on reverse'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Taupe Brown', hex: '#8B6F63', stock: 26 },
      { name: 'Espresso Ink', hex: '#3A2C26', stock: 18 },
    ],
    stockBySize: { XS: 6, S: 12, M: 14, L: 8, XL: 4 },
    sizeChartNote: '2-Piece Stitched Kurti & Trouser measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '36"', length: '36.5"', shoulder: '13.8"', waist: '27"', sleeve: '20.0"' },
      { size: 'S', chest: '38"', length: '37.5"', shoulder: '14.3"', waist: '29"', sleeve: '20.5"' },
      { size: 'M', chest: '40"', length: '38.5"', shoulder: '14.8"', waist: '31"', sleeve: '21.0"' },
      { size: 'L', chest: '43"', length: '39.5"', shoulder: '15.5"', waist: '34"', sleeve: '21.5"' },
      { size: 'XL', chest: '46"', length: '40.0"', shoulder: '16.2"', waist: '37"', sleeve: '22.0"' },
    ],
    image: IMG_STITCHED_TAUPE,
    galleryImages: [IMG_STITCHED_TAUPE, IMG_STITCHED_IVORY, IMG_HERO, IMG_UNSTITCHED_LAWN],
    badgeText: 'Best Seller',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 'prod_un_alizeh_05',
    slug: 'alizeh-organza-zari-3pc-unstitched',
    sku: 'AVR-UN-410',
    title: 'ALIZEH ORGANZA & ZARI 3-PC UNSTITCHED',
    subtitle: '3-PIECE UNSTITCHED | LUXURY FORMAL',
    category: 'Unstitched',
    subCategory: 'Silk & Organza',
    gender: 'WOMEN',
    collection: 'Festive Unstitched',
    price: 11490,
    compareAtPrice: 13490,
    costPrice: 4800,
    description:
      'Champagne taupe embroidered silk organza three-piece unstitched ensemble complete with antique kora border patti, raw silk trouser length, and jacquard zari dupatta.',
    fabric: 'Pure Silk Organza Shirt & Dupatta · Raw Silk Trouser',
    fit: 'Unstitched 3-Piece Formal Suite',
    modelInfo: 'Includes embroidered front, back, sleeves & organza borders',
    careInstructions: ['Dry clean recommended after stitching', 'Steam lightly on low heat'],
    sizes: ['3-PC UNSTITCHED'],
    colors: [
      { name: 'Champagne Beige', hex: '#D7C2A8', stock: 22 },
      { name: 'Taupe Brown', hex: '#8B6F63', stock: 16 },
    ],
    stockBySize: { '3-PC UNSTITCHED': 38 },
    sizeChartNote: 'Formal Unstitched suite fabric lengths',
    sizeChart: [
      {
        size: '3-PC UNSTITCHED',
        shirtCut: '3.25m Embroidered Organza + Borders',
        trouserCut: '2.5m Pure Raw Silk',
        dupattaCut: '2.5m Woven Zari Organza',
      },
    ],
    image: IMG_UNSTITCHED_CHIFFON,
    galleryImages: [IMG_UNSTITCHED_CHIFFON, IMG_UNSTITCHED_LAWN, IMG_STITCHED_BLUSH, IMG_HERO],
    badgeText: 'Festive Edit',
    featured: true,
    active: true,
    supplierName: "Alibaba Luxury Silk & Pret Sourcing",
    dropshipperId: 'ds_alibaba',
    supplierSku: 'ALB-WM-410',
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 'prod_st_sahira_06',
    slug: 'sahira-champagne-atelier-pret',
    sku: 'AVR-LP-122',
    title: 'SAHIRA CHAMPAGNE 3-PC LUXURY PRET',
    subtitle: '3-PIECE STITCHED | LUXURY PRET',
    category: 'Luxury Pret',
    subCategory: 'Luxury Pret',
    gender: 'WOMEN',
    collection: 'Couture 26',
    price: 16490,
    costPrice: 7100,
    description:
      'Signature ivory and champagne heritage long kameez tailored with cutwork lace inserts, wide-cut draped trousers, and hand-tasseled net-organza dupatta.',
    fabric: 'Katan Silk Shirt & Trouser · Silk Organza Dupatta',
    fit: 'Classic Longline Pret Silhouette',
    modelInfo: 'Model is 5\'7" wearing size S',
    careInstructions: ['Specialist dry clean only', 'Store hanging or neatly folded in tissue'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Champagne Beige', hex: '#D7C2A8', stock: 16 },
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 18 },
    ],
    stockBySize: { XS: 4, S: 10, M: 10, L: 6, XL: 4 },
    sizeChartNote: 'Luxury Pret long kameez flat measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '36"', length: '44.5"', shoulder: '13.8"', waist: '28"', sleeve: '21.0"' },
      { size: 'S', chest: '38"', length: '45.5"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: 'M', chest: '40"', length: '46.5"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: 'L', chest: '43"', length: '47.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: 'XL', chest: '46"', length: '47.5"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' },
    ],
    image: IMG_HERO,
    galleryImages: [IMG_HERO, IMG_STITCHED_IVORY, IMG_STITCHED_BLUSH, IMG_UNSTITCHED_CHIFFON],
    badgeText: 'Signature',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: '2026-12-06T10:00:00.000Z',
  },
  {
    id: 'prod_st_ayesha_07',
    slug: 'ayesha-rose-silk-2pc-stitched',
    sku: 'AVR-ST-135',
    title: 'AYESHA ROSE SILK 2-PC STITCHED',
    subtitle: '2-PIECE STITCHED | WOMEN',
    category: 'New Arrivals',
    subCategory: '2-Piece Stitched',
    gender: 'WOMEN',
    collection: 'Contemporary Pret',
    price: 9490,
    compareAtPrice: 11490,
    costPrice: 3900,
    description:
      'Fluid dusty rose viscose silk shirt adorned with tonal resham sleeve cuffs and straight cropped trousers tailored for intimate dinners and Eid gatherings.',
    fabric: 'Viscose Raw Silk Blend · Soft Breathable Finish',
    fit: 'Straight Classic Kameez Fit',
    modelInfo: 'Model is 5\'6" wearing size S',
    careInstructions: ['Hand wash cold with mild silk wash or dry clean'],
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [
      { name: 'Blush Pink', hex: '#D9A7A7', stock: 22 },
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 14 },
    ],
    stockBySize: { XS: 6, S: 12, M: 10, L: 8 },
    sizeChartNote: 'Stitched 2-Piece measurements in inches',
    sizeChart: [
      { size: 'XS', chest: '36"', length: '39.5"', shoulder: '13.8"', waist: '28"', sleeve: '20.5"' },
      { size: 'S', chest: '38"', length: '40.5"', shoulder: '14.3"', waist: '30"', sleeve: '21.0"' },
      { size: 'M', chest: '40"', length: '41.5"', shoulder: '14.8"', waist: '32"', sleeve: '21.5"' },
      { size: 'L', chest: '43"', length: '42.5"', shoulder: '15.5"', waist: '35"', sleeve: '22.0"' },
    ],
    image: IMG_STITCHED_BLUSH,
    galleryImages: [IMG_STITCHED_BLUSH, IMG_STITCHED_TAUPE, IMG_STITCHED_IVORY, IMG_UNSTITCHED_LAWN],
    badgeText: 'New Arrival',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: '2026-12-07T10:00:00.000Z',
  },
  {
    id: 'prod_un_gul_08',
    slug: 'gul-rose-cambric-2pc-unstitched',
    sku: 'AVR-UN-320',
    title: 'GUL ROSE CAMBRIC 2-PC UNSTITCHED',
    subtitle: '2-PIECE UNSTITCHED | PRINTED LAWN & CAMBRIC',
    category: 'Unstitched',
    subCategory: '2-Piece Unstitched',
    gender: 'WOMEN',
    collection: 'Daily Luxe',
    price: 4990,
    compareAtPrice: 5990,
    costPrice: 1950,
    description:
      'Refined botanical floral printed lawn shirt fabric paired with matching dyed cambric trouser length and embroidered neckline motif patti.',
    fabric: '100% Combed Fine Cotton Lawn & Cambric',
    fit: 'Unstitched 2-Piece Suit (Shirt + Trouser)',
    modelInfo: '5.5 meters unstitched crisp summer cotton',
    careInstructions: ['Machine wash cold before tailoring', 'Iron on medium cotton setting'],
    sizes: ['2-PC UNSTITCHED'],
    colors: [
      { name: 'Blush Pink', hex: '#D9A7A7', stock: 30 },
      { name: 'Ivory Cream', hex: '#F9F7F3', stock: 25 },
    ],
    stockBySize: { '2-PC UNSTITCHED': 55 },
    sizeChartNote: 'Unstitched 2-Piece fabric cut length',
    sizeChart: [
      {
        size: '2-PC UNSTITCHED',
        shirtCut: '3.0m Printed & Embroidered Shirt',
        trouserCut: '2.5m Dyed Cotton Trouser',
      },
    ],
    image: IMG_UNSTITCHED_LAWN,
    galleryImages: [IMG_UNSTITCHED_LAWN, IMG_STITCHED_TAUPE, IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY],
    badgeText: 'Daily Luxe',
    featured: true,
    active: true,
    supplierName: "Daraz.pk Women's Fashion & Unstitched",
    createdAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 'prod_st_hoor_09',
    slug: 'hoor-espresso-embroidered-velvet',
    sku: 'AVR-FM-220',
    title: 'HOOR ESPRESSO EMBROIDERED VELVET 3-PC',
    subtitle: '3-PIECE STITCHED | WINTER FORMAL',
    category: 'Formals',
    subCategory: 'Velvet',
    gender: 'WOMEN',
    collection: 'Evening Couture',
    price: 19990,
    costPrice: 8800,
    description:
      'Opulent micro-velvet espresso and champagne zari embroidered winter suit finished with silk piping, straight trousers, and gossamer zari organza shawl.',
    fabric: '9000 Micro-Velvet Shirt · Raw Silk Trouser · Organza Shawl',
    fit: 'Structured Formal Silhouette · Ready to Wear',
    modelInfo: 'Model is 5\'7" wearing size S',
    careInstructions: ['Dry clean only', 'Steam velvet from the interior side'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Espresso Ink', hex: '#3A2C26', stock: 16 },
      { name: 'Taupe Brown', hex: '#8B6F63', stock: 12 },
    ],
    stockBySize: { S: 8, M: 10, L: 6, XL: 4 },
    sizeChartNote: 'Stitched velvet dress flat measurements in inches',
    sizeChart: [
      { size: 'S', chest: '38"', length: '43.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: 'M', chest: '40"', length: '44.0"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: 'L', chest: '43"', length: '45.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: 'XL', chest: '46"', length: '45.5"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' },
    ],
    image: IMG_STITCHED_TAUPE,
    galleryImages: [IMG_STITCHED_TAUPE, IMG_UNSTITCHED_CHIFFON, IMG_HERO, IMG_STITCHED_BLUSH],
    badgeText: 'Couture',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: '2026-12-09T10:00:00.000Z',
  },
  {
    id: 'prod_acc_shawl_10',
    slug: 'zari-weave-organza-dupatta',
    sku: 'AVR-AC-501',
    title: 'ZARI WEAVE ORGANZA DUPATTA',
    subtitle: '2.5 METERS | DUPATTAS & SHAWLS',
    category: 'Accessories',
    subCategory: 'Dupattas & Shawls',
    gender: 'WOMEN',
    collection: 'Atelier Finishing',
    price: 3990,
    costPrice: 1550,
    description:
      'Sheer hand-loomed champagne zari organza dupatta edged with blush resham scalloped borders to elevate stitched or unstitched ensembles.',
    fabric: 'Pure Silk Organza with Metallic Zari Border',
    fit: 'Full Generous Drape (2.5m x 1.1m)',
    modelInfo: 'Ready-to-drape hand-finished kiran edging',
    careInstructions: ['Dry clean only', 'Store flat wrapped in tissue'],
    sizes: ['ONE SIZE'],
    colors: [
      { name: 'Champagne Beige', hex: '#D7C2A8', stock: 30 },
      { name: 'Blush Pink', hex: '#D9A7A7', stock: 24 },
    ],
    stockBySize: { 'ONE SIZE': 54 },
    sizeChartNote: 'Generous boutique dupatta dimensions',
    sizeChart: [{ size: 'ONE SIZE', dupattaCut: '2.5m Length × 43" Width' }],
    image: IMG_UNSTITCHED_CHIFFON,
    galleryImages: [IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY, IMG_UNSTITCHED_LAWN, IMG_HERO],
    badgeText: 'Atelier',
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: '2026-12-10T10:00:00.000Z',
  },
];

export const SEED_DROPSHIPPERS: DropshipperProvider[] = [
  {
    id: 'ds_daraz',
    name: "Daraz.pk Women's Fashion & Unstitched",
    region: 'All-Pakistan Marketplace & DEX (150+ Cities)',
    specialty: 'Sync AVOR Women Stitched Pret & Unstitched Lawn Catalog with Nationwide COD',
    status: 'connected',
    apiEndpoint: 'https://api.sellercenter.daraz.pk/rest',
    apiKeyMasked: 'drz_pk_••••••882c',
    markupPercent: 125,
    autoSyncInventory: true,
    shippingDays: '1–3 Working Days (All Pakistan COD)',
    lastSyncedAt: '2026-12-10T09:15:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'DRZ-WM-401',
        title: 'SANA IVORY SWISS LAWN 3-PC UNSTITCHED',
        category: 'Unstitched',
        subCategory: '3-Piece Unstitched',
        gender: 'WOMEN',
        collection: 'Festive Lawn',
        supplierCost: 2750,
        suggestedRetail: 6490,
        fabric: '100% Swiss Voile Lawn · Chiffon Dupatta',
        fit: 'Unstitched 3-Piece (Shirt 3m · Trouser 2.5m · Dupatta 2.5m)',
        sizes: ['3-PC UNSTITCHED'],
        colors: [
          { name: 'Ivory Cream', hex: '#F9F7F3', stock: 42 },
          { name: 'Blush Pink', hex: '#D9A7A7', stock: 28 },
        ],
        image: IMG_UNSTITCHED_LAWN,
        stockAvailable: 70,
      },
      {
        supplierSku: 'DRZ-WM-408',
        title: 'HIRA BLUSH EMBROIDERED 2-PC CO-ORD',
        category: 'Stitched',
        subCategory: '2-Piece Stitched',
        gender: 'WOMEN',
        collection: 'Contemporary Pret',
        supplierCost: 3400,
        suggestedRetail: 7990,
        fabric: 'Cotton Slub Jacquard',
        fit: 'Ready-to-Wear Stitched Fit',
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Blush Pink', hex: '#D9A7A7', stock: 34 },
          { name: 'Taupe Brown', hex: '#8B6F63', stock: 24 },
        ],
        image: IMG_STITCHED_TAUPE,
        stockAvailable: 58,
      },
    ],
  },
  {
    id: 'ds_alibaba',
    name: 'Alibaba Luxury Silk & Pret Sourcing',
    region: 'Global Factory Direct (Alibaba Trade Assurance)',
    specialty: 'Verified Pakistani & Global Women’s Silk, Chiffon & Embroidered Pret Suppliers',
    status: 'connected',
    apiEndpoint: 'https://open-api.alibaba.com/router/rest',
    apiKeyMasked: 'alb_trd_••••••419f',
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: '5–9 Business Days (Air Express)',
    lastSyncedAt: '2026-12-10T11:30:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'ALB-WM-902',
        title: 'FARAH CHAMPAGNE SILK KAFTAN 2-PC PRET',
        category: 'Luxury Pret',
        subCategory: 'Luxury Pret',
        gender: 'WOMEN',
        collection: 'Evening Pret',
        supplierCost: 5200,
        suggestedRetail: 12990,
        fabric: 'Pure Mulberry Katan Silk',
        fit: 'Flowing Draped Pret Fit',
        sizes: ['XS', 'S', 'M', 'L'],
        colors: [
          { name: 'Champagne Beige', hex: '#D7C2A8', stock: 30 },
          { name: 'Ivory Cream', hex: '#F9F7F3', stock: 24 },
        ],
        image: IMG_STITCHED_IVORY,
        stockAvailable: 54,
      },
      {
        supplierSku: 'ALB-WM-915',
        title: 'NARGIS ZARI CHIFFON 3-PC UNSTITCHED',
        category: 'Unstitched',
        subCategory: 'Silk & Organza',
        gender: 'WOMEN',
        collection: 'Wedding Formals',
        supplierCost: 4950,
        suggestedRetail: 11990,
        fabric: 'Pure Crinkle Chiffon · Silk Underslip',
        fit: 'Unstitched 3-Piece Formal Dress Length',
        sizes: ['3-PC UNSTITCHED'],
        colors: [
          { name: 'Blush Pink', hex: '#D9A7A7', stock: 32 },
          { name: 'Champagne Beige', hex: '#D7C2A8', stock: 20 },
        ],
        image: IMG_UNSTITCHED_CHIFFON,
        stockAvailable: 52,
      },
    ],
  },
  {
    id: 'ds_local_pakistan',
    name: "Pakistan National Women's Atelier Hub",
    region: 'All-Pakistan Nationwide Express (150+ Cities)',
    specialty: 'Nationwide COD Dispatch · Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities',
    status: 'connected',
    apiEndpoint: 'https://hub.pakexpress-knit.pk/v1/inventory',
    apiKeyMasked: 'pak_exp_••••••310b',
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: '1–3 Working Days (All Pakistan COD)',
    lastSyncedAt: '2026-12-10T06:15:00.000Z',
    catalogFeed: [
      {
        supplierSku: 'PAK-WM-330',
        title: 'LAILA PEARL ORGANZA 3-PC STITCHED',
        category: 'Formals',
        subCategory: 'Festive Formals',
        gender: 'WOMEN',
        collection: 'Eid Couture',
        supplierCost: 6900,
        suggestedRetail: 16490,
        fabric: 'Pure Silk Organza · Raw Silk Trousers',
        fit: 'Stitched Festive Straight Kameez',
        sizes: ['XS', 'S', 'M', 'L', 'XL'],
        colors: [
          { name: 'Blush Pink', hex: '#D9A7A7', stock: 28 },
          { name: 'Ivory Cream', hex: '#F9F7F3', stock: 22 },
        ],
        image: IMG_STITCHED_BLUSH,
        stockAvailable: 50,
      },
    ],
  },
  {
    id: 'ds_cj',
    name: "CJ Women's Boutique Global",
    region: 'Global Express Warehouses',
    specialty: 'Luxury Satin Hijabs, Evening Bags & Women’s Ready-to-Wear Separates',
    status: 'disconnected',
    apiEndpoint: 'https://developers.cjdropshipping.com/api2.0/v1',
    apiKeyMasked: '',
    markupPercent: 135,
    autoSyncInventory: true,
    shippingDays: '5–8 Business Days',
    lastSyncedAt: null,
    catalogFeed: [
      {
        supplierSku: 'CJ-WM-501',
        title: 'AMINA SILK CHIFFON FORMAL DUPATTA',
        category: 'Accessories',
        subCategory: 'Dupattas & Shawls',
        gender: 'WOMEN',
        collection: 'Atelier Finishing',
        supplierCost: 1600,
        suggestedRetail: 3990,
        fabric: '100% Pure Silk Chiffon',
        fit: '2.5m Scalloped Edge',
        sizes: ['ONE SIZE'],
        colors: [
          { name: 'Ivory Cream', hex: '#F9F7F3', stock: 40 },
          { name: 'Blush Pink', hex: '#D9A7A7', stock: 36 },
        ],
        image: IMG_HERO,
        stockAvailable: 76,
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
      fullName: 'Mahnoor Tariq',
      email: 'mahnoor.tariq@example.com',
      phone: '',
      address: 'House 14, Street 6, Sector F-7/2',
      city: 'Islamabad',
      postalCode: '44000',
      country: 'Pakistan',
    },
    items: [
      {
        productId: 'prod_un_mahira_03',
        sku: 'AVR-UN-305',
        title: 'MAHIRA SWISS LAWN 3-PC UNSTITCHED',
        price: 6990,
        costPrice: 2850,
        image: IMG_UNSTITCHED_LAWN,
        size: '3-PC UNSTITCHED',
        colorName: 'Ivory & Blush',
        colorHex: '#F9F7F3',
        quantity: 2,
        supplierName: "Daraz.pk Women's Fashion & Unstitched",
      },
    ],
    subtotal: 13980,
    shippingFee: 0,
    discountAmount: 0,
    total: 13980,
    totalCost: 5700,
    grossProfit: 8280,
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
        productId: 'prod_st_noor_01',
        sku: 'AVR-ST-101',
        title: 'NOOR IVORY 3-PC RAW SILK PRET',
        price: 14990,
        costPrice: 6400,
        image: IMG_STITCHED_IVORY,
        size: 'S',
        colorName: 'Ivory Cream',
        colorHex: '#F9F7F3',
        quantity: 1,
        supplierName: "Pakistan National Women's Atelier Hub",
      },
    ],
    subtotal: 14990,
    shippingFee: 0,
    discountCode: 'AVOR10',
    discountAmount: 1499,
    total: 13491,
    totalCost: 6400,
    grossProfit: 7091,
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
        if (lower === '#104934') return { ...c, name: 'Taupe Brown', hex: '#8B6F63' };
        if (['#000000', '#111111', '#141414', '#252720'].includes(lower)) {
          return { ...c, hex: '#3A2C26' };
        }
        if (['#ffffff', '#f4f4f2', '#f3f2ee', '#f0ece3'].includes(lower)) {
          return { ...c, hex: '#F9F7F3' };
        }
        return c;
      })
    : [];

  return {
    ...product,
    gender: 'WOMEN',
    colors: normalizedColors,
    sizeChart:
      Array.isArray(product.sizeChart) && product.sizeChart.length > 0
        ? product.sizeChart
        : seedMatch?.sizeChart,
    sizeChartNote: product.sizeChartNote || seedMatch?.sizeChartNote,
  };
}

function normalizeAccentColor(hex?: string): StoreSettings['accentColor'] {
  if (hex === '#8B6F63' || hex === '#3A2C26' || hex === '#D9A7A7' || hex === '#D7C2A8') {
    return hex;
  }
  if (hex === '#000000' || hex === '#111111') return '#3A2C26';
  return '#8B6F63';
}

const STORE_KV_KEY = 'avor:store:v1';

interface CloudKvConfig {
  url: string;
  token: string;
}

export function getCloudKvConfig(): CloudKvConfig | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;
  return { url, token };
}

export function hasCloudKvConfigured(): boolean {
  return getCloudKvConfig() !== null;
}

function isLegacyMenswearCatalog(parsed: Partial<PersistedStoreRecord>): boolean {
  const prods = Array.isArray(parsed.products) ? parsed.products : [];
  if (
    prods.some(
      (p) =>
        p.id === 'prod_polo_01' ||
        (p.gender as string) === 'MEN' ||
        (p.gender as string) === 'JUNIORS' ||
        (p.category as string) === 'Men' ||
        (p.category as string) === 'Juniors' ||
        (p.image || '').includes('product_polo_emerald') ||
        (p.image || '').includes('hero_poprix')
    )
  ) {
    return true;
  }
  const slides = parsed.settings?.heroSlides || [];
  if (slides.some((s) => (s.image || '').includes('hero_poprix'))) {
    return true;
  }
  return false;
}

function normalizePersistedStoreRecord(parsed: Partial<PersistedStoreRecord>): PersistedStoreRecord {
  // Automatically migrate any pre-pivot menswear DB/KV state to the Women's Stitched & Unstitched catalog
  // while preserving customer orders, newsletter subscribers, and owner security credentials.
  if (isLegacyMenswearCatalog(parsed)) {
    const existingOrders = Array.isArray(parsed.orders)
      ? parsed.orders.filter((o) => o.id !== 'ord_1001' && o.id !== 'ord_1002')
      : [];
    return {
      products: SEED_PRODUCTS,
      dropshippers: SEED_DROPSHIPPERS,
      orders: [...existingOrders, ...SEED_ORDERS],
      settings: {
        ...DEFAULT_SETTINGS,
        ownerEmail:
          parsed.settings?.ownerEmail &&
          parsed.settings.ownerEmail !== 'izhanali3335@gmail.com'
            ? parsed.settings.ownerEmail
            : DEFAULT_SETTINGS.ownerEmail,
        supportEmail:
          parsed.settings?.supportEmail &&
          !['support@avor.store', 'concierge@avor.store'].includes(parsed.settings.supportEmail)
            ? parsed.settings.supportEmail
            : DEFAULT_SETTINGS.supportEmail,
        orderAlertsEnabled: parsed.settings?.orderAlertsEnabled ?? DEFAULT_SETTINGS.orderAlertsEnabled,
        newsletterWelcomeEnabled:
          parsed.settings?.newsletterWelcomeEnabled ?? DEFAULT_SETTINGS.newsletterWelcomeEnabled,
      },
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

  const rawProducts = Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS;
  const rawDropshippers = Array.isArray(parsed.dropshippers)
    ? parsed.dropshippers
    : SEED_DROPSHIPPERS;
  const upgradedDropshippers = rawDropshippers.map((d) =>
    d.id === 'ds_local_lahore' || d.name === 'Lahore Export Knitwear Hub'
      ? {
          ...d,
          id: 'ds_local_pakistan',
          name: "Pakistan National Women's Atelier Hub",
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
    products: rawProducts.map((prod) => normalizePersistedProduct(prod)),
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
          bankAccount: {
            enabled:
              typeof parsed.settings.bankAccount?.enabled === 'boolean'
                ? parsed.settings.bankAccount.enabled
                : DEFAULT_SETTINGS.bankAccount?.enabled ?? true,
            bankName:
              typeof parsed.settings.bankAccount?.bankName === 'string'
                ? parsed.settings.bankAccount.bankName
                : DEFAULT_SETTINGS.bankAccount?.bankName ?? '',
            accountTitle:
              typeof parsed.settings.bankAccount?.accountTitle === 'string'
                ? parsed.settings.bankAccount.accountTitle
                : DEFAULT_SETTINGS.bankAccount?.accountTitle ?? "AVOR Women's Fashion",
            accountNumber:
              typeof parsed.settings.bankAccount?.accountNumber === 'string'
                ? parsed.settings.bankAccount.accountNumber
                : DEFAULT_SETTINGS.bankAccount?.accountNumber ?? '',
            iban:
              typeof parsed.settings.bankAccount?.iban === 'string'
                ? parsed.settings.bankAccount.iban
                : DEFAULT_SETTINGS.bankAccount?.iban ?? '',
            instructions:
              typeof parsed.settings.bankAccount?.instructions === 'string'
                ? parsed.settings.bankAccount.instructions
                : DEFAULT_SETTINGS.bankAccount?.instructions ?? '',
          },
          settingsUpdatedAt:
            typeof parsed.settings.settingsUpdatedAt === 'string' &&
            parsed.settings.settingsUpdatedAt.trim()
              ? parsed.settings.settingsUpdatedAt
              : DEFAULT_SETTINGS.settingsUpdatedAt,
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

export async function deleteUploadedAssetAsync(filename: string): Promise<boolean> {
  const safeName = filename.trim();
  if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName) || safeName.includes('..')) {
    return false;
  }
  let removed = false;
  if (memoryAssetFallback.delete(safeName)) {
    removed = true;
  }
  try {
    const uploadDir = getStoragePaths().uploadDir;
    const target = path.resolve(uploadDir, safeName);
    if (target.startsWith(uploadDir + path.sep) && fs.existsSync(target)) {
      fs.unlinkSync(target);
      removed = true;
    }
  } catch {
    // Best-effort disk deletion
  }

  const kv = getCloudKvConfig();
  if (kv) {
    try {
      const metaRaw = await kvCommand<string>(['GET', `avor:upload:${safeName}:meta`]);
      if (typeof metaRaw === 'string' && metaRaw.trim()) {
        const meta = JSON.parse(metaRaw) as { chunkCount?: number };
        const chunkCount = Math.max(1, Number(meta.chunkCount) || 1);
        const delPromises: Promise<unknown>[] = [
          kvCommand(['DEL', `avor:upload:${safeName}:meta`]),
        ];
        for (let i = 0; i < chunkCount; i++) {
          delPromises.push(kvCommand(['DEL', `avor:upload:${safeName}:c:${i}`]));
        }
        await Promise.all(delPromises);
        removed = true;
      }
    } catch {
      // Best-effort Cloud KV cleanup
    }
  }
  return removed;
}

