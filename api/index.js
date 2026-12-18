// server/vercelEntry.ts
import "dotenv/config";

// server/app.ts
import crypto from "node:crypto";
import fs2 from "node:fs";
import path2 from "node:path";
import express from "express";

// server/storeData.ts
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
function isDirWritable(dir) {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const probe = path.join(dir, `.probe-${process.pid}`);
    fs.writeFileSync(probe, "ok", "utf8");
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}
function getStoragePaths() {
  const preferTmp = process.env.VERCEL === "1" || process.env.VERCEL_ENV !== void 0;
  const localDir = path.resolve(process.cwd(), "data");
  if (!preferTmp && isDirWritable(localDir)) {
    const uploadDir = path.join(localDir, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    return {
      dbDir: localDir,
      dbFile: path.join(localDir, "avor-db.json"),
      uploadDir,
      isEphemeral: false
    };
  }
  const tmpBase = path.join(os.tmpdir(), "avor-data");
  const tmpUpload = path.join(tmpBase, "uploads");
  try {
    fs.mkdirSync(tmpUpload, { recursive: true });
  } catch {
  }
  return {
    dbDir: tmpBase,
    dbFile: path.join(tmpBase, "avor-db.json"),
    uploadDir: tmpUpload,
    isEphemeral: true
  };
}
var IMG_HERO = "/src/assets/images/hero_womens_couture_1797526561879.jpg";
var IMG_STITCHED_IVORY = "/src/assets/images/stitched_luxury_pret_1797526561347.jpg";
var IMG_STITCHED_BLUSH = "/src/assets/images/stitched_blush_formal_1797526563596.jpg";
var IMG_STITCHED_TAUPE = "/src/assets/images/stitched_taupe_coord_1797526562394.jpg";
var IMG_UNSTITCHED_LAWN = "/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg";
var IMG_UNSTITCHED_CHIFFON = "/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg";
var DEFAULT_SETTINGS = {
  storeName: "AVOR",
  announcementEnabled: true,
  announcementText: "Stitched Pret \xB7 Bridal Formals \xB7 Unstitched 3-Pc \xB7 Nationwide COD & Bank Transfer \xB7 Code AVOR10",
  currencyCode: "PKR",
  currencySymbol: "Rs. ",
  freeShippingThreshold: 1e4,
  standardShippingRate: 350,
  codEnabled: true,
  bankAccount: {
    enabled: true,
    bankName: "",
    accountTitle: "AVOR Women's Fashion",
    accountNumber: "",
    iban: "",
    instructions: "Transfer your exact order total via IBAN or Raast and enter your Transaction ID below or reply to your order confirmation email."
  },
  promoCode: "AVOR10",
  promoDiscountPercent: 10,
  heroEyebrow: "Women's Couture 2027",
  heroTitle: "Grace in Every Thread",
  heroSubtitle: "Hand-finished stitched luxury pret, bridal & festive chiffon formals, and three-piece embroidered unstitched lawn suites tailored across Pakistan.",
  heroCtaLabel: "EXPLORE COLLECTION",
  accentColor: "#8B6F63",
  ownerEmail: "avorclo252@gmail.com",
  supportEmail: "avorclo252@gmail.com",
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  settingsUpdatedAt: "2026-12-01T00:00:00.000Z",
  heroSlides: [
    {
      id: "slide_1",
      title: "Grace in Every Thread",
      subtitle: "Hand-finished stitched three-piece raw silk pret and delicate zari embroidery tailored for the modern Pakistani wardrobe.",
      ctaLabel: "SHOP STITCHED PRET",
      image: IMG_HERO,
      targetFilter: "3-Piece Stitched"
    },
    {
      id: "slide_2",
      title: "Bridal & Festive Formals",
      subtitle: "Luminous blush chiffon peshwas cuts, zardozi motifs, and woven zari organza dupattas crafted for walima, nikah, and evening soir\xE9es.",
      ctaLabel: "SHOP FESTIVE FORMALS",
      image: IMG_STITCHED_BLUSH,
      targetFilter: "Festive Formals"
    },
    {
      id: "slide_3",
      title: "The Unstitched Lawn Edit",
      subtitle: "Three-piece embroidered Swiss voile lawn and pure chiffon dupatta suites ready for your signature bespoke silhouette.",
      ctaLabel: "SHOP UNSTITCHED",
      image: IMG_UNSTITCHED_LAWN,
      targetFilter: "3-Piece Unstitched"
    }
  ],
  categoryStripItems: [
    {
      label: "Stitched Suits",
      subCategory: "3-Piece Stitched",
      targetCategory: "Stitched",
      image: IMG_STITCHED_IVORY
    },
    {
      label: "Unstitched 3-Pc",
      subCategory: "3-Piece Unstitched",
      targetCategory: "Unstitched",
      image: IMG_UNSTITCHED_LAWN
    },
    {
      label: "Luxury Pret",
      subCategory: "Luxury Pret",
      targetCategory: "Luxury Pret",
      image: IMG_HERO
    },
    {
      label: "Festive Formals",
      subCategory: "Festive Formals",
      targetCategory: "Formals",
      image: IMG_STITCHED_BLUSH
    },
    {
      label: "Co-Ords & Kurtis",
      subCategory: "Co-Ords & Kurtis",
      targetCategory: "Stitched",
      image: IMG_STITCHED_TAUPE
    },
    {
      label: "Dupattas & Shawls",
      subCategory: "Dupattas & Shawls",
      targetCategory: "Accessories",
      image: IMG_UNSTITCHED_CHIFFON
    }
  ],
  sectionImages: {
    focusBanner: IMG_STITCHED_BLUSH,
    denimBanner: IMG_UNSTITCHED_LAWN,
    moodBasics: IMG_STITCHED_TAUPE,
    moodKnits: IMG_UNSTITCHED_LAWN,
    footwearBanner: IMG_UNSTITCHED_CHIFFON,
    promoBannerBg: IMG_HERO,
    womenSplit: IMG_STITCHED_IVORY,
    juniorsSplit: IMG_STITCHED_TAUPE
  },
  promoBanner: {
    enabled: true,
    headline: "SEASONAL STITCHED & UNSTITCHED PRIVILEGES",
    subheadline: "UP TO 20% OFF",
    badgeText: "AVOR WOMEN'S ATELIER EDIT"
  },
  sectionTitles: {
    categoriesInFocus: "Stitched Pret & Formals",
    denimDrop: "Unstitched 3-Piece Edit",
    denimSubtitle: "Embroidered Swiss lawn, silk, and pure chiffon suites crafted for tailored perfection.",
    shopTheMood: "Artisanal Craft",
    footwear: "Chiffon & Organza Suits",
    mustHaves: "Signature Wardrobe",
    community: "ATELIER JOURNAL"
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
    newsletter: true
  }
};
var SEED_PRODUCTS = [
  {
    id: "prod_st_noor_01",
    slug: "noor-ivory-raw-silk-3pc-pret",
    sku: "AVR-ST-101",
    title: "NOOR IVORY 3-PC RAW SILK PRET",
    subtitle: "3-PIECE STITCHED | WOMEN",
    category: "Stitched",
    subCategory: "3-Piece Stitched",
    gender: "WOMEN",
    collection: "Luxury Pret",
    price: 14990,
    compareAtPrice: 17990,
    costPrice: 6400,
    description: "Finely tailored ivory pure raw silk kameez with champagne tilla and pearl resham neckline embroidery, paired with a straight flared trouser and gold-bordered organza dupatta.",
    fabric: "100% Pure Raw Silk Shirt & Trouser \xB7 Woven Organza Dupatta",
    fit: "Tailored A-Line Stitched Kameez \xB7 Ready to Wear",
    modelInfo: `Model is 5'7" (170cm) wearing size S`,
    careInstructions: [
      "Dry clean recommended for silk and metallic zari work",
      "Steam press on reverse side using low silk setting",
      "Store folded in breathable cotton garment bag"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Ivory Cream", hex: "#F9F7F3", stock: 22 },
      { name: "Champagne Beige", hex: "#D7C2A8", stock: 16 }
    ],
    stockBySize: { XS: 6, S: 12, M: 10, L: 6, XL: 4 },
    sizeChartNote: "Ready-to-wear Stitched garment measurements in inches",
    sizeChart: [
      { size: "XS", chest: '36"', length: '41.0"', shoulder: '13.8"', waist: '28"', sleeve: '20.5"' },
      { size: "S", chest: '38"', length: '42.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.0"' },
      { size: "M", chest: '40"', length: '43.0"', shoulder: '14.8"', waist: '32"', sleeve: '21.5"' },
      { size: "L", chest: '43"', length: '44.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.0"' },
      { size: "XL", chest: '46"', length: '44.5"', shoulder: '16.2"', waist: '38"', sleeve: '22.5"' }
    ],
    image: IMG_STITCHED_IVORY,
    galleryImages: [IMG_STITCHED_IVORY, IMG_HERO, IMG_STITCHED_BLUSH, IMG_UNSTITCHED_CHIFFON],
    badgeText: "New Arrival",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    dropshipperId: "ds_local_pakistan",
    supplierSku: "PAK-ST-101",
    createdAt: "2026-12-01T10:00:00.000Z"
  },
  {
    id: "prod_st_zariya_02",
    slug: "zariya-blush-chiffon-3pc-formal",
    sku: "AVR-FM-204",
    title: "ZARIYA BLUSH CHIFFON 3-PC FORMAL",
    subtitle: "3-PIECE STITCHED | FESTIVE FORMAL",
    category: "Formals",
    subCategory: "Festive Formals",
    gender: "WOMEN",
    collection: "Festive Edit 26",
    price: 18490,
    compareAtPrice: 21990,
    costPrice: 8200,
    description: "Dusty blush crinkle chiffon peshwas-cut shirt embellished with delicate sequin vines, silk lining, matching raw silk culottes, and a scalloped embroidered chiffon dupatta.",
    fabric: "Pure Crinkle Chiffon \xB7 Silk Undershirt \xB7 Raw Silk Trouser",
    fit: "Flared Festive Fit \xB7 Ready to Wear",
    modelInfo: `Model is 5'8" (173cm) wearing size S`,
    careInstructions: [
      "Specialist dry clean only",
      "Do not wring or tumble dry over hand-worked sequins"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Blush Pink", hex: "#D9A7A7", stock: 18 },
      { name: "Taupe Brown", hex: "#8B6F63", stock: 10 }
    ],
    stockBySize: { XS: 4, S: 9, M: 8, L: 5, XL: 2 },
    sizeChartNote: "Stitched formal dress flat measurements in inches",
    sizeChart: [
      { size: "XS", chest: '36"', length: '44.0"', shoulder: '13.8"', waist: '28"', sleeve: '21.0"' },
      { size: "S", chest: '38"', length: '45.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: "M", chest: '40"', length: '46.0"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: "L", chest: '43"', length: '46.5"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: "XL", chest: '46"', length: '47.0"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' }
    ],
    image: IMG_STITCHED_BLUSH,
    galleryImages: [IMG_STITCHED_BLUSH, IMG_HERO, IMG_STITCHED_IVORY, IMG_UNSTITCHED_CHIFFON],
    badgeText: "Festive Edit",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    dropshipperId: "ds_local_pakistan",
    supplierSku: "PAK-FM-204",
    createdAt: "2026-12-02T10:00:00.000Z"
  },
  {
    id: "prod_un_mahira_03",
    slug: "mahira-swiss-lawn-3pc-unstitched",
    sku: "AVR-UN-305",
    title: "MAHIRA SWISS LAWN 3-PC UNSTITCHED",
    subtitle: "3-PIECE UNSTITCHED | EMBROIDERED LAWN",
    category: "Unstitched",
    subCategory: "3-Piece Unstitched",
    gender: "WOMEN",
    collection: "Summer & Festive Lawn",
    price: 6990,
    compareAtPrice: 8490,
    costPrice: 2850,
    description: "Air-jet woven ivory Swiss lawn unstitched dress length featuring botanical neckline and daman embroidery, dyed cambric trouser, and a contrasting blush chiffon dupatta.",
    fabric: "100% Extra-Fine Swiss Voile Lawn \xB7 Pure Chiffon Dupatta",
    fit: "Unstitched 3-Piece Dress Material (Tailorable XS\u2013XXL)",
    modelInfo: "Full 8.0-meter three-piece unstitched fabric suite",
    careInstructions: [
      "Wash cold separately before stitching",
      "Dry in shade to protect pastel resham dyes"
    ],
    sizes: ["3-PC UNSTITCHED"],
    colors: [
      { name: "Ivory & Blush", hex: "#F9F7F3", stock: 34 },
      { name: "Blush Rose", hex: "#D9A7A7", stock: 24 }
    ],
    stockBySize: { "3-PC UNSTITCHED": 58 },
    sizeChartNote: "Unstitched fabric lengths & cut specifications (meters)",
    sizeChart: [
      {
        size: "3-PC UNSTITCHED",
        shirtCut: "3.0m Embroidered Front & Printed Back",
        trouserCut: "2.5m Dyed Cotton Cambric",
        dupattaCut: "2.5m Embroidered Crinkle Chiffon"
      }
    ],
    image: IMG_UNSTITCHED_LAWN,
    galleryImages: [IMG_UNSTITCHED_LAWN, IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY, IMG_HERO],
    badgeText: "New Arrival",
    featured: true,
    active: true,
    supplierName: "Daraz.pk Women's Fashion & Unstitched",
    dropshipperId: "ds_daraz",
    supplierSku: "DRZ-WM-305",
    createdAt: "2026-12-03T10:00:00.000Z"
  },
  {
    id: "prod_st_mehar_04",
    slug: "mehar-taupe-2pc-coord-kurti",
    sku: "AVR-ST-114",
    title: "MEHAR TAUPE 2-PC CO-ORD KURTI",
    subtitle: "2-PIECE STITCHED | EVERYDAY PRET",
    category: "Stitched",
    subCategory: "Co-Ords & Kurtis",
    gender: "WOMEN",
    collection: "Contemporary Pret",
    price: 7490,
    compareAtPrice: 8990,
    costPrice: 3100,
    description: "Elevated warm-taupe two-piece cotton jacquard co-ord featuring pintuck cuff sleeves, mother-of-pearl placket buttons, and wide-leg cropped trousers.",
    fabric: "100% Breathable Jacquard Cambric Cotton",
    fit: "Relaxed Everyday Pret Fit \xB7 Ready to Wear",
    modelInfo: `Model is 5'6" (168cm) wearing size S`,
    careInstructions: ["Cold machine wash gentle cycle", "Warm iron on reverse"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Taupe Brown", hex: "#8B6F63", stock: 26 },
      { name: "Espresso Ink", hex: "#3A2C26", stock: 18 }
    ],
    stockBySize: { XS: 6, S: 12, M: 14, L: 8, XL: 4 },
    sizeChartNote: "2-Piece Stitched Kurti & Trouser measurements in inches",
    sizeChart: [
      { size: "XS", chest: '36"', length: '36.5"', shoulder: '13.8"', waist: '27"', sleeve: '20.0"' },
      { size: "S", chest: '38"', length: '37.5"', shoulder: '14.3"', waist: '29"', sleeve: '20.5"' },
      { size: "M", chest: '40"', length: '38.5"', shoulder: '14.8"', waist: '31"', sleeve: '21.0"' },
      { size: "L", chest: '43"', length: '39.5"', shoulder: '15.5"', waist: '34"', sleeve: '21.5"' },
      { size: "XL", chest: '46"', length: '40.0"', shoulder: '16.2"', waist: '37"', sleeve: '22.0"' }
    ],
    image: IMG_STITCHED_TAUPE,
    galleryImages: [IMG_STITCHED_TAUPE, IMG_STITCHED_IVORY, IMG_HERO, IMG_UNSTITCHED_LAWN],
    badgeText: "Best Seller",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: "2026-12-04T10:00:00.000Z"
  },
  {
    id: "prod_un_alizeh_05",
    slug: "alizeh-organza-zari-3pc-unstitched",
    sku: "AVR-UN-410",
    title: "ALIZEH ORGANZA & ZARI 3-PC UNSTITCHED",
    subtitle: "3-PIECE UNSTITCHED | LUXURY FORMAL",
    category: "Unstitched",
    subCategory: "Silk & Organza",
    gender: "WOMEN",
    collection: "Festive Unstitched",
    price: 11490,
    compareAtPrice: 13490,
    costPrice: 4800,
    description: "Champagne taupe embroidered silk organza three-piece unstitched ensemble complete with antique kora border patti, raw silk trouser length, and jacquard zari dupatta.",
    fabric: "Pure Silk Organza Shirt & Dupatta \xB7 Raw Silk Trouser",
    fit: "Unstitched 3-Piece Formal Suite",
    modelInfo: "Includes embroidered front, back, sleeves & organza borders",
    careInstructions: ["Dry clean recommended after stitching", "Steam lightly on low heat"],
    sizes: ["3-PC UNSTITCHED"],
    colors: [
      { name: "Champagne Beige", hex: "#D7C2A8", stock: 22 },
      { name: "Taupe Brown", hex: "#8B6F63", stock: 16 }
    ],
    stockBySize: { "3-PC UNSTITCHED": 38 },
    sizeChartNote: "Formal Unstitched suite fabric lengths",
    sizeChart: [
      {
        size: "3-PC UNSTITCHED",
        shirtCut: "3.25m Embroidered Organza + Borders",
        trouserCut: "2.5m Pure Raw Silk",
        dupattaCut: "2.5m Woven Zari Organza"
      }
    ],
    image: IMG_UNSTITCHED_CHIFFON,
    galleryImages: [IMG_UNSTITCHED_CHIFFON, IMG_UNSTITCHED_LAWN, IMG_STITCHED_BLUSH, IMG_HERO],
    badgeText: "Festive Edit",
    featured: true,
    active: true,
    supplierName: "Alibaba Luxury Silk & Pret Sourcing",
    dropshipperId: "ds_alibaba",
    supplierSku: "ALB-WM-410",
    createdAt: "2026-12-05T10:00:00.000Z"
  },
  {
    id: "prod_st_sahira_06",
    slug: "sahira-champagne-atelier-pret",
    sku: "AVR-LP-122",
    title: "SAHIRA CHAMPAGNE 3-PC LUXURY PRET",
    subtitle: "3-PIECE STITCHED | LUXURY PRET",
    category: "Luxury Pret",
    subCategory: "Luxury Pret",
    gender: "WOMEN",
    collection: "Couture 26",
    price: 16490,
    costPrice: 7100,
    description: "Signature ivory and champagne heritage long kameez tailored with cutwork lace inserts, wide-cut draped trousers, and hand-tasseled net-organza dupatta.",
    fabric: "Katan Silk Shirt & Trouser \xB7 Silk Organza Dupatta",
    fit: "Classic Longline Pret Silhouette",
    modelInfo: `Model is 5'7" wearing size S`,
    careInstructions: ["Specialist dry clean only", "Store hanging or neatly folded in tissue"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Champagne Beige", hex: "#D7C2A8", stock: 16 },
      { name: "Ivory Cream", hex: "#F9F7F3", stock: 18 }
    ],
    stockBySize: { XS: 4, S: 10, M: 10, L: 6, XL: 4 },
    sizeChartNote: "Luxury Pret long kameez flat measurements in inches",
    sizeChart: [
      { size: "XS", chest: '36"', length: '44.5"', shoulder: '13.8"', waist: '28"', sleeve: '21.0"' },
      { size: "S", chest: '38"', length: '45.5"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: "M", chest: '40"', length: '46.5"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: "L", chest: '43"', length: '47.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: "XL", chest: '46"', length: '47.5"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' }
    ],
    image: IMG_HERO,
    galleryImages: [IMG_HERO, IMG_STITCHED_IVORY, IMG_STITCHED_BLUSH, IMG_UNSTITCHED_CHIFFON],
    badgeText: "Signature",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: "2026-12-06T10:00:00.000Z"
  },
  {
    id: "prod_st_ayesha_07",
    slug: "ayesha-rose-silk-2pc-stitched",
    sku: "AVR-ST-135",
    title: "AYESHA ROSE SILK 2-PC STITCHED",
    subtitle: "2-PIECE STITCHED | WOMEN",
    category: "New Arrivals",
    subCategory: "2-Piece Stitched",
    gender: "WOMEN",
    collection: "Contemporary Pret",
    price: 9490,
    compareAtPrice: 11490,
    costPrice: 3900,
    description: "Fluid dusty rose viscose silk shirt adorned with tonal resham sleeve cuffs and straight cropped trousers tailored for intimate dinners and Eid gatherings.",
    fabric: "Viscose Raw Silk Blend \xB7 Soft Breathable Finish",
    fit: "Straight Classic Kameez Fit",
    modelInfo: `Model is 5'6" wearing size S`,
    careInstructions: ["Hand wash cold with mild silk wash or dry clean"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Blush Pink", hex: "#D9A7A7", stock: 22 },
      { name: "Ivory Cream", hex: "#F9F7F3", stock: 14 }
    ],
    stockBySize: { XS: 6, S: 12, M: 10, L: 8 },
    sizeChartNote: "Stitched 2-Piece measurements in inches",
    sizeChart: [
      { size: "XS", chest: '36"', length: '39.5"', shoulder: '13.8"', waist: '28"', sleeve: '20.5"' },
      { size: "S", chest: '38"', length: '40.5"', shoulder: '14.3"', waist: '30"', sleeve: '21.0"' },
      { size: "M", chest: '40"', length: '41.5"', shoulder: '14.8"', waist: '32"', sleeve: '21.5"' },
      { size: "L", chest: '43"', length: '42.5"', shoulder: '15.5"', waist: '35"', sleeve: '22.0"' }
    ],
    image: IMG_STITCHED_BLUSH,
    galleryImages: [IMG_STITCHED_BLUSH, IMG_STITCHED_TAUPE, IMG_STITCHED_IVORY, IMG_UNSTITCHED_LAWN],
    badgeText: "New Arrival",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: "2026-12-07T10:00:00.000Z"
  },
  {
    id: "prod_un_gul_08",
    slug: "gul-rose-cambric-2pc-unstitched",
    sku: "AVR-UN-320",
    title: "GUL ROSE CAMBRIC 2-PC UNSTITCHED",
    subtitle: "2-PIECE UNSTITCHED | PRINTED LAWN & CAMBRIC",
    category: "Unstitched",
    subCategory: "2-Piece Unstitched",
    gender: "WOMEN",
    collection: "Daily Luxe",
    price: 4990,
    compareAtPrice: 5990,
    costPrice: 1950,
    description: "Refined botanical floral printed lawn shirt fabric paired with matching dyed cambric trouser length and embroidered neckline motif patti.",
    fabric: "100% Combed Fine Cotton Lawn & Cambric",
    fit: "Unstitched 2-Piece Suit (Shirt + Trouser)",
    modelInfo: "5.5 meters unstitched crisp summer cotton",
    careInstructions: ["Machine wash cold before tailoring", "Iron on medium cotton setting"],
    sizes: ["2-PC UNSTITCHED"],
    colors: [
      { name: "Blush Pink", hex: "#D9A7A7", stock: 30 },
      { name: "Ivory Cream", hex: "#F9F7F3", stock: 25 }
    ],
    stockBySize: { "2-PC UNSTITCHED": 55 },
    sizeChartNote: "Unstitched 2-Piece fabric cut length",
    sizeChart: [
      {
        size: "2-PC UNSTITCHED",
        shirtCut: "3.0m Printed & Embroidered Shirt",
        trouserCut: "2.5m Dyed Cotton Trouser"
      }
    ],
    image: IMG_UNSTITCHED_LAWN,
    galleryImages: [IMG_UNSTITCHED_LAWN, IMG_STITCHED_TAUPE, IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY],
    badgeText: "Daily Luxe",
    featured: true,
    active: true,
    supplierName: "Daraz.pk Women's Fashion & Unstitched",
    createdAt: "2026-12-08T10:00:00.000Z"
  },
  {
    id: "prod_st_hoor_09",
    slug: "hoor-espresso-embroidered-velvet",
    sku: "AVR-FM-220",
    title: "HOOR ESPRESSO EMBROIDERED VELVET 3-PC",
    subtitle: "3-PIECE STITCHED | WINTER FORMAL",
    category: "Formals",
    subCategory: "Velvet",
    gender: "WOMEN",
    collection: "Evening Couture",
    price: 19990,
    costPrice: 8800,
    description: "Opulent micro-velvet espresso and champagne zari embroidered winter suit finished with silk piping, straight trousers, and gossamer zari organza shawl.",
    fabric: "9000 Micro-Velvet Shirt \xB7 Raw Silk Trouser \xB7 Organza Shawl",
    fit: "Structured Formal Silhouette \xB7 Ready to Wear",
    modelInfo: `Model is 5'7" wearing size S`,
    careInstructions: ["Dry clean only", "Steam velvet from the interior side"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Espresso Ink", hex: "#3A2C26", stock: 16 },
      { name: "Taupe Brown", hex: "#8B6F63", stock: 12 }
    ],
    stockBySize: { S: 8, M: 10, L: 6, XL: 4 },
    sizeChartNote: "Stitched velvet dress flat measurements in inches",
    sizeChart: [
      { size: "S", chest: '38"', length: '43.0"', shoulder: '14.3"', waist: '30"', sleeve: '21.5"' },
      { size: "M", chest: '40"', length: '44.0"', shoulder: '14.8"', waist: '32"', sleeve: '22.0"' },
      { size: "L", chest: '43"', length: '45.0"', shoulder: '15.5"', waist: '35"', sleeve: '22.5"' },
      { size: "XL", chest: '46"', length: '45.5"', shoulder: '16.2"', waist: '38"', sleeve: '23.0"' }
    ],
    image: IMG_STITCHED_TAUPE,
    galleryImages: [IMG_STITCHED_TAUPE, IMG_UNSTITCHED_CHIFFON, IMG_HERO, IMG_STITCHED_BLUSH],
    badgeText: "Couture",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: "2026-12-09T10:00:00.000Z"
  },
  {
    id: "prod_acc_shawl_10",
    slug: "zari-weave-organza-dupatta",
    sku: "AVR-AC-501",
    title: "ZARI WEAVE ORGANZA DUPATTA",
    subtitle: "2.5 METERS | DUPATTAS & SHAWLS",
    category: "Accessories",
    subCategory: "Dupattas & Shawls",
    gender: "WOMEN",
    collection: "Atelier Finishing",
    price: 3990,
    costPrice: 1550,
    description: "Sheer hand-loomed champagne zari organza dupatta edged with blush resham scalloped borders to elevate stitched or unstitched ensembles.",
    fabric: "Pure Silk Organza with Metallic Zari Border",
    fit: "Full Generous Drape (2.5m x 1.1m)",
    modelInfo: "Ready-to-drape hand-finished kiran edging",
    careInstructions: ["Dry clean only", "Store flat wrapped in tissue"],
    sizes: ["ONE SIZE"],
    colors: [
      { name: "Champagne Beige", hex: "#D7C2A8", stock: 30 },
      { name: "Blush Pink", hex: "#D9A7A7", stock: 24 }
    ],
    stockBySize: { "ONE SIZE": 54 },
    sizeChartNote: "Generous boutique dupatta dimensions",
    sizeChart: [{ size: "ONE SIZE", dupattaCut: '2.5m Length \xD7 43" Width' }],
    image: IMG_UNSTITCHED_CHIFFON,
    galleryImages: [IMG_UNSTITCHED_CHIFFON, IMG_STITCHED_IVORY, IMG_UNSTITCHED_LAWN, IMG_HERO],
    badgeText: "Atelier",
    featured: true,
    active: true,
    supplierName: "Pakistan National Women's Atelier Hub",
    createdAt: "2026-12-10T10:00:00.000Z"
  }
];
var SEED_DROPSHIPPERS = [
  {
    id: "ds_daraz",
    name: "Daraz.pk Women's Fashion & Unstitched",
    region: "All-Pakistan Marketplace & DEX (150+ Cities)",
    specialty: "Sync AVOR Women Stitched Pret & Unstitched Lawn Catalog with Nationwide COD",
    status: "connected",
    apiEndpoint: "https://api.sellercenter.daraz.pk/rest",
    apiKeyMasked: "drz_pk_\u2022\u2022\u2022\u2022\u2022\u2022882c",
    markupPercent: 125,
    autoSyncInventory: true,
    shippingDays: "1\u20133 Working Days (All Pakistan COD)",
    lastSyncedAt: "2026-12-10T09:15:00.000Z",
    catalogFeed: [
      {
        supplierSku: "DRZ-WM-401",
        title: "SANA IVORY SWISS LAWN 3-PC UNSTITCHED",
        category: "Unstitched",
        subCategory: "3-Piece Unstitched",
        gender: "WOMEN",
        collection: "Festive Lawn",
        supplierCost: 2750,
        suggestedRetail: 6490,
        fabric: "100% Swiss Voile Lawn \xB7 Chiffon Dupatta",
        fit: "Unstitched 3-Piece (Shirt 3m \xB7 Trouser 2.5m \xB7 Dupatta 2.5m)",
        sizes: ["3-PC UNSTITCHED"],
        colors: [
          { name: "Ivory Cream", hex: "#F9F7F3", stock: 42 },
          { name: "Blush Pink", hex: "#D9A7A7", stock: 28 }
        ],
        image: IMG_UNSTITCHED_LAWN,
        stockAvailable: 70
      },
      {
        supplierSku: "DRZ-WM-408",
        title: "HIRA BLUSH EMBROIDERED 2-PC CO-ORD",
        category: "Stitched",
        subCategory: "2-Piece Stitched",
        gender: "WOMEN",
        collection: "Contemporary Pret",
        supplierCost: 3400,
        suggestedRetail: 7990,
        fabric: "Cotton Slub Jacquard",
        fit: "Ready-to-Wear Stitched Fit",
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name: "Blush Pink", hex: "#D9A7A7", stock: 34 },
          { name: "Taupe Brown", hex: "#8B6F63", stock: 24 }
        ],
        image: IMG_STITCHED_TAUPE,
        stockAvailable: 58
      }
    ]
  },
  {
    id: "ds_alibaba",
    name: "Alibaba Luxury Silk & Pret Sourcing",
    region: "Global Factory Direct (Alibaba Trade Assurance)",
    specialty: "Verified Pakistani & Global Women\u2019s Silk, Chiffon & Embroidered Pret Suppliers",
    status: "connected",
    apiEndpoint: "https://open-api.alibaba.com/router/rest",
    apiKeyMasked: "alb_trd_\u2022\u2022\u2022\u2022\u2022\u2022419f",
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: "5\u20139 Business Days (Air Express)",
    lastSyncedAt: "2026-12-10T11:30:00.000Z",
    catalogFeed: [
      {
        supplierSku: "ALB-WM-902",
        title: "FARAH CHAMPAGNE SILK KAFTAN 2-PC PRET",
        category: "Luxury Pret",
        subCategory: "Luxury Pret",
        gender: "WOMEN",
        collection: "Evening Pret",
        supplierCost: 5200,
        suggestedRetail: 12990,
        fabric: "Pure Mulberry Katan Silk",
        fit: "Flowing Draped Pret Fit",
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name: "Champagne Beige", hex: "#D7C2A8", stock: 30 },
          { name: "Ivory Cream", hex: "#F9F7F3", stock: 24 }
        ],
        image: IMG_STITCHED_IVORY,
        stockAvailable: 54
      },
      {
        supplierSku: "ALB-WM-915",
        title: "NARGIS ZARI CHIFFON 3-PC UNSTITCHED",
        category: "Unstitched",
        subCategory: "Silk & Organza",
        gender: "WOMEN",
        collection: "Wedding Formals",
        supplierCost: 4950,
        suggestedRetail: 11990,
        fabric: "Pure Crinkle Chiffon \xB7 Silk Underslip",
        fit: "Unstitched 3-Piece Formal Dress Length",
        sizes: ["3-PC UNSTITCHED"],
        colors: [
          { name: "Blush Pink", hex: "#D9A7A7", stock: 32 },
          { name: "Champagne Beige", hex: "#D7C2A8", stock: 20 }
        ],
        image: IMG_UNSTITCHED_CHIFFON,
        stockAvailable: 52
      }
    ]
  },
  {
    id: "ds_local_pakistan",
    name: "Pakistan National Women's Atelier Hub",
    region: "All-Pakistan Nationwide Express (150+ Cities)",
    specialty: "Nationwide COD Dispatch \xB7 Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities",
    status: "connected",
    apiEndpoint: "https://hub.pakexpress-knit.pk/v1/inventory",
    apiKeyMasked: "pak_exp_\u2022\u2022\u2022\u2022\u2022\u2022310b",
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: "1\u20133 Working Days (All Pakistan COD)",
    lastSyncedAt: "2026-12-10T06:15:00.000Z",
    catalogFeed: [
      {
        supplierSku: "PAK-WM-330",
        title: "LAILA PEARL ORGANZA 3-PC STITCHED",
        category: "Formals",
        subCategory: "Festive Formals",
        gender: "WOMEN",
        collection: "Eid Couture",
        supplierCost: 6900,
        suggestedRetail: 16490,
        fabric: "Pure Silk Organza \xB7 Raw Silk Trousers",
        fit: "Stitched Festive Straight Kameez",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name: "Blush Pink", hex: "#D9A7A7", stock: 28 },
          { name: "Ivory Cream", hex: "#F9F7F3", stock: 22 }
        ],
        image: IMG_STITCHED_BLUSH,
        stockAvailable: 50
      }
    ]
  },
  {
    id: "ds_cj",
    name: "CJ Women's Boutique Global",
    region: "Global Express Warehouses",
    specialty: "Luxury Satin Hijabs, Evening Bags & Women\u2019s Ready-to-Wear Separates",
    status: "disconnected",
    apiEndpoint: "https://developers.cjdropshipping.com/api2.0/v1",
    apiKeyMasked: "",
    markupPercent: 135,
    autoSyncInventory: true,
    shippingDays: "5\u20138 Business Days",
    lastSyncedAt: null,
    catalogFeed: [
      {
        supplierSku: "CJ-WM-501",
        title: "AMINA SILK CHIFFON FORMAL DUPATTA",
        category: "Accessories",
        subCategory: "Dupattas & Shawls",
        gender: "WOMEN",
        collection: "Atelier Finishing",
        supplierCost: 1600,
        suggestedRetail: 3990,
        fabric: "100% Pure Silk Chiffon",
        fit: "2.5m Scalloped Edge",
        sizes: ["ONE SIZE"],
        colors: [
          { name: "Ivory Cream", hex: "#F9F7F3", stock: 40 },
          { name: "Blush Pink", hex: "#D9A7A7", stock: 36 }
        ],
        image: IMG_HERO,
        stockAvailable: 76
      }
    ]
  }
];
var SEED_ORDERS = [
  {
    id: "ord_1001",
    orderNumber: "AVR-1042",
    createdAt: "2026-12-02T14:22:00.000Z",
    customer: {
      fullName: "Mahnoor Tariq",
      email: "mahnoor.tariq@example.com",
      phone: "",
      address: "House 14, Street 6, Sector F-7/2",
      city: "Islamabad",
      postalCode: "44000",
      country: "Pakistan"
    },
    items: [
      {
        productId: "prod_un_mahira_03",
        sku: "AVR-UN-305",
        title: "MAHIRA SWISS LAWN 3-PC UNSTITCHED",
        price: 6990,
        costPrice: 2850,
        image: IMG_UNSTITCHED_LAWN,
        size: "3-PC UNSTITCHED",
        colorName: "Ivory & Blush",
        colorHex: "#F9F7F3",
        quantity: 2,
        supplierName: "Daraz.pk Women's Fashion & Unstitched"
      }
    ],
    subtotal: 13980,
    shippingFee: 0,
    discountAmount: 0,
    total: 13980,
    totalCost: 5700,
    grossProfit: 8280,
    paymentMethod: "cod",
    paymentStatus: "pending_cod",
    fulfillmentStatus: "processing"
  },
  {
    id: "ord_1002",
    orderNumber: "AVR-1041",
    createdAt: "2026-12-01T19:05:00.000Z",
    customer: {
      fullName: "Ayesha Siddiqui",
      email: "ayesha.s@example.com",
      phone: "",
      address: "Plot 18, Clifton Block 4",
      city: "Karachi",
      postalCode: "75600",
      country: "Pakistan"
    },
    items: [
      {
        productId: "prod_st_noor_01",
        sku: "AVR-ST-101",
        title: "NOOR IVORY 3-PC RAW SILK PRET",
        price: 14990,
        costPrice: 6400,
        image: IMG_STITCHED_IVORY,
        size: "S",
        colorName: "Ivory Cream",
        colorHex: "#F9F7F3",
        quantity: 1,
        supplierName: "Pakistan National Women's Atelier Hub"
      }
    ],
    subtotal: 14990,
    shippingFee: 0,
    discountCode: "AVOR10",
    discountAmount: 1499,
    total: 13491,
    totalCost: 6400,
    grossProfit: 7091,
    paymentMethod: "card",
    paymentStatus: "paid",
    fulfillmentStatus: "sent_to_dropshipper"
  }
];
var memoryFallbackRecord = null;
function buildSeedRecord() {
  return {
    products: SEED_PRODUCTS,
    dropshippers: SEED_DROPSHIPPERS,
    orders: SEED_ORDERS,
    settings: DEFAULT_SETTINGS,
    newsletterSubscribers: []
  };
}
function normalizePersistedProduct(product) {
  const seedMatch = SEED_PRODUCTS.find((s) => s.id === product.id);
  const normalizedColors = Array.isArray(product.colors) ? product.colors.map((c) => {
    const lower = (c.hex || "").toLowerCase();
    if (lower === "#104934") return { ...c, name: "Taupe Brown", hex: "#8B6F63" };
    if (["#000000", "#111111", "#141414", "#252720"].includes(lower)) {
      return { ...c, hex: "#3A2C26" };
    }
    if (["#ffffff", "#f4f4f2", "#f3f2ee", "#f0ece3"].includes(lower)) {
      return { ...c, hex: "#F9F7F3" };
    }
    return c;
  }) : [];
  return {
    ...product,
    gender: "WOMEN",
    colors: normalizedColors,
    sizeChart: Array.isArray(product.sizeChart) && product.sizeChart.length > 0 ? product.sizeChart : seedMatch?.sizeChart,
    sizeChartNote: product.sizeChartNote || seedMatch?.sizeChartNote
  };
}
function normalizeAccentColor(hex) {
  if (hex === "#8B6F63" || hex === "#3A2C26" || hex === "#D9A7A7" || hex === "#D7C2A8") {
    return hex;
  }
  if (hex === "#000000" || hex === "#111111") return "#3A2C26";
  return "#8B6F63";
}
var STORE_KV_KEY = "avor:store:v1";
function getCloudKvConfig() {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  if (!url || !token) return null;
  return { url, token };
}
function hasCloudKvConfigured() {
  return getCloudKvConfig() !== null;
}
function isLegacyMenswearCatalog(parsed) {
  const prods = Array.isArray(parsed.products) ? parsed.products : [];
  if (prods.some(
    (p) => p.id === "prod_polo_01" || p.gender === "MEN" || p.gender === "JUNIORS" || p.category === "Men" || p.category === "Juniors" || (p.image || "").includes("product_polo_emerald") || (p.image || "").includes("hero_poprix")
  )) {
    return true;
  }
  const slides = parsed.settings?.heroSlides || [];
  if (slides.some((s) => (s.image || "").includes("hero_poprix"))) {
    return true;
  }
  return false;
}
function normalizePersistedStoreRecord(parsed) {
  if (isLegacyMenswearCatalog(parsed)) {
    const existingOrders = Array.isArray(parsed.orders) ? parsed.orders.filter((o) => o.id !== "ord_1001" && o.id !== "ord_1002") : [];
    return {
      products: SEED_PRODUCTS,
      dropshippers: SEED_DROPSHIPPERS,
      orders: [...existingOrders, ...SEED_ORDERS],
      settings: {
        ...DEFAULT_SETTINGS,
        ownerEmail: parsed.settings?.ownerEmail && parsed.settings.ownerEmail !== "izhanali3335@gmail.com" ? parsed.settings.ownerEmail : DEFAULT_SETTINGS.ownerEmail,
        supportEmail: parsed.settings?.supportEmail && !["support@avor.store", "concierge@avor.store"].includes(parsed.settings.supportEmail) ? parsed.settings.supportEmail : DEFAULT_SETTINGS.supportEmail,
        orderAlertsEnabled: parsed.settings?.orderAlertsEnabled ?? DEFAULT_SETTINGS.orderAlertsEnabled,
        newsletterWelcomeEnabled: parsed.settings?.newsletterWelcomeEnabled ?? DEFAULT_SETTINGS.newsletterWelcomeEnabled
      },
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers) ? parsed.newsletterSubscribers : [],
      ownerAuthHash: typeof parsed.ownerAuthHash === "string" ? parsed.ownerAuthHash : void 0,
      ownerSessionVersion: typeof parsed.ownerSessionVersion === "number" && parsed.ownerSessionVersion >= 1 ? Math.floor(parsed.ownerSessionVersion) : 1
    };
  }
  const rawProducts = Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS;
  const rawDropshippers = Array.isArray(parsed.dropshippers) ? parsed.dropshippers : SEED_DROPSHIPPERS;
  const upgradedDropshippers = rawDropshippers.map(
    (d) => d.id === "ds_local_lahore" || d.name === "Lahore Export Knitwear Hub" ? {
      ...d,
      id: "ds_local_pakistan",
      name: "Pakistan National Women's Atelier Hub",
      region: "All-Pakistan Nationwide Express (150+ Cities)",
      specialty: "Nationwide COD Dispatch \xB7 Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities",
      shippingDays: "1\u20133 Working Days (All Pakistan COD)"
    } : d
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
    settings: parsed.settings ? {
      ...DEFAULT_SETTINGS,
      ...parsed.settings,
      ownerEmail: !parsed.settings.ownerEmail || parsed.settings.ownerEmail === "izhanali3335@gmail.com" ? DEFAULT_SETTINGS.ownerEmail : parsed.settings.ownerEmail,
      supportEmail: !parsed.settings.supportEmail || parsed.settings.supportEmail === "support@avor.store" || parsed.settings.supportEmail === "concierge@avor.store" ? DEFAULT_SETTINGS.supportEmail : parsed.settings.supportEmail,
      accentColor: normalizeAccentColor(parsed.settings.accentColor),
      bankAccount: {
        enabled: typeof parsed.settings.bankAccount?.enabled === "boolean" ? parsed.settings.bankAccount.enabled : DEFAULT_SETTINGS.bankAccount?.enabled ?? true,
        bankName: typeof parsed.settings.bankAccount?.bankName === "string" ? parsed.settings.bankAccount.bankName : DEFAULT_SETTINGS.bankAccount?.bankName ?? "",
        accountTitle: typeof parsed.settings.bankAccount?.accountTitle === "string" ? parsed.settings.bankAccount.accountTitle : DEFAULT_SETTINGS.bankAccount?.accountTitle ?? "AVOR Women's Fashion",
        accountNumber: typeof parsed.settings.bankAccount?.accountNumber === "string" ? parsed.settings.bankAccount.accountNumber : DEFAULT_SETTINGS.bankAccount?.accountNumber ?? "",
        iban: typeof parsed.settings.bankAccount?.iban === "string" ? parsed.settings.bankAccount.iban : DEFAULT_SETTINGS.bankAccount?.iban ?? "",
        instructions: typeof parsed.settings.bankAccount?.instructions === "string" ? parsed.settings.bankAccount.instructions : DEFAULT_SETTINGS.bankAccount?.instructions ?? ""
      },
      settingsUpdatedAt: typeof parsed.settings.settingsUpdatedAt === "string" && parsed.settings.settingsUpdatedAt.trim() ? parsed.settings.settingsUpdatedAt : DEFAULT_SETTINGS.settingsUpdatedAt,
      sectionImages: {
        ...DEFAULT_SETTINGS.sectionImages,
        ...parsed.settings.sectionImages || {}
      },
      categoryStripItems: Array.isArray(parsed.settings.categoryStripItems) && parsed.settings.categoryStripItems.length > 0 ? parsed.settings.categoryStripItems : DEFAULT_SETTINGS.categoryStripItems,
      promoBanner: {
        ...DEFAULT_SETTINGS.promoBanner,
        ...parsed.settings.promoBanner || {}
      },
      sectionTitles: {
        ...DEFAULT_SETTINGS.sectionTitles,
        ...parsed.settings.sectionTitles || {}
      },
      sectionVisibility: {
        ...DEFAULT_SETTINGS.sectionVisibility,
        ...parsed.settings.sectionVisibility || {}
      },
      heroSlides: Array.isArray(parsed.settings.heroSlides) && parsed.settings.heroSlides.length > 0 ? parsed.settings.heroSlides : DEFAULT_SETTINGS.heroSlides
    } : DEFAULT_SETTINGS,
    newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers) ? parsed.newsletterSubscribers : [],
    ownerAuthHash: typeof parsed.ownerAuthHash === "string" ? parsed.ownerAuthHash : void 0,
    ownerSessionVersion: typeof parsed.ownerSessionVersion === "number" && parsed.ownerSessionVersion >= 1 ? Math.floor(parsed.ownerSessionVersion) : 1
  };
}
function readStoreData() {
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
        fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), "utf8");
      } catch {
      }
      memoryFallbackRecord = seed;
      return seed;
    }
    const raw = fs.readFileSync(dbFile, "utf8");
    const parsed = JSON.parse(raw);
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
function writeStoreData(data) {
  memoryFallbackRecord = data;
  const { dbDir, dbFile } = getStoragePaths();
  try {
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    fs.writeFileSync(dbFile, JSON.stringify(data, null, 2), "utf8");
  } catch {
  }
}
async function readStoreDataAsync() {
  const kv = getCloudKvConfig();
  if (!kv) {
    return readStoreData();
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(["GET", STORE_KV_KEY]),
      signal: ctrl.signal
    });
    if (res.ok) {
      const json = await res.json();
      if (typeof json.result === "string" && json.result.trim()) {
        const parsed = JSON.parse(json.result);
        const record = normalizePersistedStoreRecord(parsed);
        writeStoreData(record);
        return record;
      }
      const seed = readStoreData();
      await writeStoreDataAsync(seed);
      return seed;
    }
  } catch {
  } finally {
    clearTimeout(timer);
  }
  return readStoreData();
}
async function writeStoreDataAsync(data) {
  writeStoreData(data);
  const kv = getCloudKvConfig();
  if (!kv) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(["SET", STORE_KV_KEY, JSON.stringify(data)]),
      signal: ctrl.signal
    });
  } catch {
  } finally {
    clearTimeout(timer);
  }
}
var MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
var MAX_KV_ASSET_BYTES = 24 * 1024 * 1024;
var KV_ASSET_CHUNK_BYTES = 512 * 1024;
var memoryAssetFallback = /* @__PURE__ */ new Map();
function cacheAssetInMemory(filename, data, contentType) {
  if (data.byteLength > 25 * 1024 * 1024) return;
  if (memoryAssetFallback.size >= 24) {
    const oldest = memoryAssetFallback.keys().next().value;
    if (oldest) memoryAssetFallback.delete(oldest);
  }
  memoryAssetFallback.set(filename, { data, contentType });
}
async function kvCommand(args, timeoutMs = 4500) {
  const kv = getCloudKvConfig();
  if (!kv) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(args),
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.result ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function saveUploadedAssetAsync(filename, filePath, contentType, fileSize) {
  const kv = getCloudKvConfig();
  if (fileSize <= 25 * 1024 * 1024) {
    try {
      const buf = fs.readFileSync(filePath);
      cacheAssetInMemory(filename, buf, contentType);
      if (!kv || fileSize > MAX_KV_ASSET_BYTES) return;
      const chunkCount = Math.max(1, Math.ceil(buf.byteLength / KV_ASSET_CHUNK_BYTES));
      const writePromises = [];
      for (let i = 0; i < chunkCount; i++) {
        const slice = buf.subarray(i * KV_ASSET_CHUNK_BYTES, (i + 1) * KV_ASSET_CHUNK_BYTES);
        writePromises.push(
          kvCommand(["SET", `avor:upload:${filename}:c:${i}`, slice.toString("base64")], 8e3)
        );
      }
      await Promise.all(writePromises);
      await kvCommand([
        "SET",
        `avor:upload:${filename}:meta`,
        JSON.stringify({ contentType, chunkCount, size: buf.byteLength })
      ]);
    } catch {
    }
  }
}
async function readUploadedAssetAsync(filename) {
  const memHit = memoryAssetFallback.get(filename);
  if (memHit) return memHit;
  const kv = getCloudKvConfig();
  if (!kv) return null;
  const metaRaw = await kvCommand(["GET", `avor:upload:${filename}:meta`]);
  if (typeof metaRaw !== "string" || !metaRaw.trim()) return null;
  try {
    const meta = JSON.parse(metaRaw);
    const chunkCount = Math.max(1, Number(meta.chunkCount) || 1);
    const chunkResults = await Promise.all(
      Array.from(
        { length: chunkCount },
        (_, i) => kvCommand(["GET", `avor:upload:${filename}:c:${i}`], 8e3)
      )
    );
    const parts = [];
    for (const chunkB64 of chunkResults) {
      if (typeof chunkB64 !== "string") return null;
      parts.push(Buffer.from(chunkB64, "base64"));
    }
    const combined = Buffer.concat(parts);
    const contentType = meta.contentType || "application/octet-stream";
    cacheAssetInMemory(filename, combined, contentType);
    try {
      const uploadDir = getStoragePaths().uploadDir;
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const target = path.resolve(uploadDir, filename);
      if (target.startsWith(uploadDir + path.sep)) {
        fs.writeFileSync(target, combined);
      }
    } catch {
    }
    return { data: combined, contentType };
  } catch {
    return null;
  }
}
async function deleteUploadedAssetAsync(filename) {
  const safeName = filename.trim();
  if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName) || safeName.includes("..")) {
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
  }
  const kv = getCloudKvConfig();
  if (kv) {
    try {
      const metaRaw = await kvCommand(["GET", `avor:upload:${safeName}:meta`]);
      if (typeof metaRaw === "string" && metaRaw.trim()) {
        const meta = JSON.parse(metaRaw);
        const chunkCount = Math.max(1, Number(meta.chunkCount) || 1);
        const delPromises = [
          kvCommand(["DEL", `avor:upload:${safeName}:meta`])
        ];
        for (let i = 0; i < chunkCount; i++) {
          delPromises.push(kvCommand(["DEL", `avor:upload:${safeName}:c:${i}`]));
        }
        await Promise.all(delPromises);
        removed = true;
      }
    } catch {
    }
  }
  return removed;
}

// src/utils/commerce.ts
function applyMarkupRule(costPrice, markupPercent, currencyCode = "PKR") {
  const safeCost = Math.max(0, Number.isFinite(costPrice) ? costPrice : 0);
  const safeMarkup = Math.max(0, Number.isFinite(markupPercent) ? markupPercent : 0);
  const raw = safeCost * (1 + safeMarkup / 100);
  if (currencyCode === "PKR") {
    const rounded = Math.ceil(raw / 50) * 50;
    return Math.max(0, rounded >= 100 ? rounded - 10 : rounded);
  }
  return Number(raw.toFixed(2));
}
function calculateCartTotals(items, settings, promoCodeInput) {
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * Math.max(0, item.quantity), 0).toFixed(2)
  );
  const totalCost = Number(
    items.reduce((sum, item) => sum + item.costPrice * Math.max(0, item.quantity), 0).toFixed(2)
  );
  const normalizedInput = (promoCodeInput || "").trim().toUpperCase();
  const activePromo = settings.promoCode.trim().toUpperCase();
  const discountApplied = Boolean(normalizedInput) && Boolean(activePromo) && normalizedInput === activePromo && subtotal > 0;
  const discountAmount = discountApplied ? Number((subtotal * settings.promoDiscountPercent / 100).toFixed(2)) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const qualifiesForFreeShipping = discountedSubtotal >= settings.freeShippingThreshold || items.length === 0;
  const shippingFee = items.length === 0 ? 0 : qualifiesForFreeShipping ? 0 : settings.standardShippingRate;
  const total = Number((discountedSubtotal + shippingFee).toFixed(2));
  const grossProfit = Number((discountedSubtotal - totalCost).toFixed(2));
  const freeShippingRemaining = Math.max(0, Number((settings.freeShippingThreshold - discountedSubtotal).toFixed(2)));
  const freeShippingProgress = settings.freeShippingThreshold > 0 ? Math.min(100, Math.round(discountedSubtotal / settings.freeShippingThreshold * 100)) : 100;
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
    freeShippingProgress
  };
}
function validateCheckoutForm(customer) {
  const errors = {};
  if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name.";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!customer.email.trim() || !emailRegex.test(customer.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (customer.phone && customer.phone.trim()) {
    const digits = customer.phone.replace(/\D/g, "");
    if (digits.length < 7) {
      errors.phone = "Please enter a valid contact number or leave blank.";
    }
  }
  if (!customer.address.trim() || customer.address.trim().length < 6) {
    errors.address = "Please enter your complete street address.";
  }
  if (!customer.city.trim()) {
    errors.city = "City is required for dispatch.";
  }
  return errors;
}
function formatMoney(amount, symbol = "Rs. ", currencyCode = "PKR") {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currencyCode === "PKR") {
    return `${symbol}${Math.round(safe).toLocaleString("en-US")}`;
  }
  return `${symbol}${safe.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}
function validateNewsletterEmail(email) {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

// src/utils/seo.ts
var AVOR_FAQ_ITEMS = [
  {
    question: "Does AVOR deliver women\u2019s stitched, unstitched, and bridal dresses across all of Pakistan?",
    answer: "Yes. AVOR Women\u2019s Fashion dispatches insured Cash on Delivery (COD) and Bank Transfer orders nationwide across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot, Hyderabad, and 150+ cities within 2\u20134 working days, plus international express delivery to UAE, Saudi Arabia, UK, US, and Canada."
  },
  {
    question: "What is included in an AVOR 3-Piece Stitched Pret or Festive Formal suit?",
    answer: "Every 3-piece stitched suit arrives ready-to-wear in sizes XS to XL with tailored pure raw silk, crinkle chiffon, or micro-velvet kameez, matching trouser, and hand-finished organza or chiffon dupatta with exact garment measurements listed on each product\u2019s Size Chart."
  },
  {
    question: "How many meters of fabric come in AVOR 3-Piece Unstitched Lawn & Silk suites?",
    answer: "Our 3-piece unstitched boxes include 8.0+ meters of fabric: 3.0m embroidered shirt front, printed back and sleeves (with zari/organza borders where specified), 2.5m dyed cotton cambric or raw silk trouser length, and a 2.5m chiffon or zari organza dupatta ready for custom tailoring."
  },
  {
    question: "What payment methods does AVOR accept in Pakistan?",
    answer: "Customers across Pakistan can pay seamlessly via Cash on Delivery (COD) nationwide or Direct Bank Transfer (IBAN / Raast) directly to AVOR Women\u2019s Fashion verified bank account."
  },
  {
    question: "Can I exchange stitched or unstitched suits if the size or shade does not fit?",
    answer: "Yes. Unworn stitched dresses and unopened unstitched boxes with original tags and packaging qualify for a 7-day complimentary size exchange across Pakistan by emailing your AVOR order number to concierge."
  }
];
function normalizeOrigin(origin) {
  const clean = (origin || "").trim().replace(/\/+$/, "");
  return clean || "https://avor.pk";
}
function buildRobotsTxt(origin = "https://avor.pk") {
  const baseOrigin = normalizeOrigin(origin);
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /owner",
    "Disallow: /api/owner/",
    "",
    "User-agent: GPTBot",
    "Allow: /",
    "",
    "User-agent: OAI-SearchBot",
    "Allow: /",
    "",
    "User-agent: PerplexityBot",
    "Allow: /",
    "",
    "User-agent: Google-Extended",
    "Allow: /",
    "",
    `Sitemap: ${baseOrigin}/sitemap.xml`,
    `LLMs: ${baseOrigin}/llms.txt`
  ].join("\n");
}
function escapeXml(val) {
  return val.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function buildSitemapXml(origin = "https://avor.pk", products = []) {
  const baseOrigin = normalizeOrigin(origin);
  const nowDate = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const staticUrls = [
    { loc: `${baseOrigin}/`, priority: "1.0", changefreq: "daily" },
    { loc: `${baseOrigin}/llms.txt`, priority: "0.7", changefreq: "weekly" }
  ];
  const productUrls = products.filter((p) => p.active).map((p) => ({
    loc: `${baseOrigin}/#product-${encodeURIComponent(p.slug || p.id)}`,
    priority: "0.8",
    changefreq: "weekly"
  }));
  const entries = [...staticUrls, ...productUrls].map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${nowDate}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}
function buildLlmsTxt(origin = "https://avor.pk", settings, products = []) {
  const baseOrigin = normalizeOrigin(origin);
  const storeName = settings.storeName || "AVOR";
  const supportEmail = settings.supportEmail || settings.ownerEmail || "avorclo252@gmail.com";
  const active = products.filter((p) => p.active);
  const lines = [
    `# ${storeName} Women's Fashion Pakistan`,
    "",
    `> Signature Pakistani women's fashion boutique specializing in Ready-to-Wear Stitched Luxury Pret, Bridal & Festive Formals, Embroidered 3-Piece Unstitched Swiss Lawn, Silk Organza, and Velvet ensembles. Shipping nationwide across Pakistan (2-4 working days via COD & Direct Bank Transfer) and worldwide.`,
    "",
    "## Store Essentials",
    `- Official Website: ${baseOrigin}`,
    `- Primary Audience: Women (Pakistan & International Diaspora)`,
    `- Base Currency: ${settings.currencyCode} (${settings.currencySymbol.trim()})`,
    `- Free Shipping Threshold: ${settings.currencySymbol}${settings.freeShippingThreshold.toLocaleString("en-US")}`,
    `- Payment Options: ${[
      settings.codEnabled ? "Cash on Delivery (COD)" : null,
      settings.bankAccount?.enabled ? `Direct Bank Transfer (${settings.bankAccount.bankName || "IBAN / Raast"})` : "Direct Bank Transfer (IBAN / Raast)"
    ].filter(Boolean).join(", ")}`,
    `- Client Concierge Email: ${supportEmail}`,
    "",
    "## Collections & Catalog Highlights",
    ...active.slice(0, 18).map(
      (p) => `- **${p.title}** (${p.subCategory || p.category}) \u2014 ${settings.currencySymbol}${p.price.toLocaleString("en-US")} | ${p.fabric} | Sizes: ${p.sizes.join(", ")}`
    ),
    "",
    "## Frequently Asked Questions (AEO)",
    ...AVOR_FAQ_ITEMS.flatMap((faq) => [`### ${faq.question}`, faq.answer, ""])
  ];
  return lines.join("\n");
}

// server/mailer.ts
import nodemailer from "nodemailer";
var STORE_DEFAULT_EMAIL = "avorclo252@gmail.com";
function escapeHtml(value) {
  const str = String(value ?? "");
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function isValidEmailAddress(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}
function resolveStoreOwnerEmail(settings) {
  const envEmail = (process.env.OWNER_EMAIL || "").trim();
  if (isValidEmailAddress(envEmail) && envEmail.toLowerCase() !== "izhanali3335@gmail.com") {
    return envEmail;
  }
  const configured = (settings?.ownerEmail || "").trim();
  if (isValidEmailAddress(configured) && configured.toLowerCase() !== "izhanali3335@gmail.com") {
    return configured;
  }
  return STORE_DEFAULT_EMAIL;
}
function resolveStoreSupportEmail(settings) {
  const configured = (settings?.supportEmail || "").trim();
  if (isValidEmailAddress(configured) && configured.toLowerCase() !== "support@avor.store" && configured.toLowerCase() !== "concierge@avor.store") {
    return configured;
  }
  return resolveStoreOwnerEmail(settings);
}
function sanitizeColorHex(hex) {
  const cleaned = String(hex || "").trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(cleaned) ? cleaned : "#3A2C26";
}
function getConfiguredSmtpUser() {
  return (process.env.SMTP_USER || process.env.GMAIL_USER || process.env.EMAIL_USER || process.env.MAIL_USER || "").trim();
}
function getConfiguredSmtpPass() {
  return (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || process.env.EMAIL_PASS || process.env.MAIL_PASS || process.env.SMTP_PASSWORD || "").trim();
}
function getConfiguredResendKey() {
  return (process.env.RESEND_API_KEY || process.env.RESEND_KEY || "").trim();
}
function normalizeSmtpPass(raw, provider) {
  const trimmed = raw.trim();
  const host = (process.env.SMTP_HOST || "").trim().toLowerCase();
  return provider === "gmail_smtp" || host.includes("gmail") ? trimmed.replace(/\s+/g, "") : trimmed;
}
function resolveResendFromAddress(supportEmail) {
  const customFrom = (process.env.SMTP_FROM || "").trim();
  if (customFrom && !/@gmail\.com\b/i.test(customFrom)) {
    return customFrom;
  }
  return `AVOR Atelier <onboarding@resend.dev>`;
}
function getEmailTransportStatus() {
  const resendKey = getConfiguredResendKey();
  const smtpHost = (process.env.SMTP_HOST || "").trim();
  const explicitSmtpUser = getConfiguredSmtpUser();
  const smtpUser = explicitSmtpUser || STORE_DEFAULT_EMAIL;
  const smtpPass = getConfiguredSmtpPass();
  const smtpFrom = (process.env.SMTP_FROM || "").trim() || `AVOR Atelier <${smtpUser}>`;
  const envChecks = {
    hasOwnerEmail: isValidEmailAddress((process.env.OWNER_EMAIL || "").trim()),
    hasSmtpUser: Boolean(explicitSmtpUser),
    hasSmtpPass: Boolean(smtpPass),
    hasSmtpHost: Boolean(smtpHost),
    hasResendKey: Boolean(resendKey)
  };
  if (smtpHost && smtpPass) {
    return {
      configured: true,
      provider: "custom_smtp",
      senderAddress: smtpFrom,
      diagnostic: `Custom SMTP ready (${smtpHost}) for ${smtpUser}`,
      envChecks
    };
  }
  if (smtpPass) {
    const normalized = normalizeSmtpPass(smtpPass, "gmail_smtp");
    const looksLikeAppPass = normalized.length >= 16;
    return {
      configured: true,
      provider: "gmail_smtp",
      senderAddress: smtpFrom,
      diagnostic: looksLikeAppPass ? `Gmail SMTP configured for ${smtpUser}` : `Gmail SMTP configured for ${smtpUser} (note: standard Google App Passwords are 16 characters)`,
      envChecks
    };
  }
  if (resendKey) {
    return {
      configured: true,
      provider: "resend",
      senderAddress: resolveResendFromAddress(STORE_DEFAULT_EMAIL),
      diagnostic: "Resend API configured for live transactional delivery",
      envChecks
    };
  }
  return {
    configured: false,
    provider: "none",
    senderAddress: smtpFrom,
    diagnostic: "Add SMTP_USER (avorclo252@gmail.com) and SMTP_PASS (16-char Google App Password) \u2014 or RESEND_API_KEY \u2014 in Server Environment Variables.",
    envChecks
  };
}
function wrapAtelierLayout(opts) {
  const safeEyebrow = escapeHtml(opts.eyebrow);
  const safeHeading = escapeHtml(opts.heading);
  const safeLead = escapeHtml(opts.lead);
  const safeSupport = escapeHtml(opts.supportEmail);
  const safeFooterNote = escapeHtml(
    opts.footerNote || "Dispatched from AVOR Women's Fashion Atelier \xB7 Client Concierge exclusively via email."
  );
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHeading}</title>
</head>
<body style="margin:0;padding:0;background-color:#F9F7F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3A2C26;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #D7C2A8;">
          <!-- Header -->
          <tr>
            <td style="background-color:#3A2C26;padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" style="color:#F9F7F3;font-size:24px;font-weight:700;letter-spacing:0.26em;font-family:Georgia,'Times New Roman',serif;">
                    AVOR <span style="display:block;font-size:9px;letter-spacing:0.3em;font-weight:500;color:#D9A7A7;margin-top:4px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">WOMEN&rsquo;S FASHION</span>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:#8B6F63;color:#F9F7F3;font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:6px 12px;">
                      ${safeEyebrow}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Intro -->
          <tr>
            <td style="padding:36px 32px 24px 32px;">
              <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;font-weight:600;color:#3A2C26;letter-spacing:-0.01em;font-family:Georgia,'Times New Roman',serif;">
                ${safeHeading}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.65;color:#5A4A42;">
                ${safeLead}
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:0 32px 32px 32px;">
              ${opts.bodyHtml}
            </td>
          </tr>

          <!-- Concierge Footer -->
          <tr>
            <td style="background-color:#3A2C26;padding:26px 32px;color:#F9F7F3;">
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#D7C2A8;">
                Questions regarding stitched sizing, unstitched fabric cuts, delivery, or your order? Write directly to our atelier concierge:
              </p>
              <p style="margin:0 0 14px 0;font-size:13px;font-weight:600;">
                <a href="mailto:${safeSupport}" style="color:#F9F7F3;text-decoration:underline;">${safeSupport}</a>
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#C2ACA0;">
                ${safeFooterNote}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
function formatPaymentLabel(method) {
  if (method === "cod") return "Cash on Delivery (COD)";
  if (method === "bank_transfer") return "Direct Bank Transfer (IBAN / Raast)";
  if (method === "card") return "Credit / Debit Card";
  return "Digital Wallet";
}
function buildBankTransferSummaryHtml(order, settings) {
  if (order.paymentMethod !== "bank_transfer") return "";
  const bank = settings.bankAccount;
  const hasBankInfo = Boolean(bank && (bank.iban?.trim() || bank.accountNumber?.trim()));
  if (!hasBankInfo && !order.paymentReference) return "";
  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#EFE7DA;border:1px solid #D7C2A8;padding:16px 20px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#3A2C26;">
            Direct Bank Transfer / IBAN Details
          </p>
          ${bank?.bankName ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;"><strong>Bank:</strong> ${escapeHtml(
    bank.bankName
  )}</p>` : ""}
          ${bank?.accountTitle ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;"><strong>Account Title:</strong> ${escapeHtml(
    bank.accountTitle
  )}</p>` : ""}
          ${bank?.accountNumber ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;font-family:monospace;"><strong>Account No:</strong> ${escapeHtml(
    bank.accountNumber
  )}</p>` : ""}
          ${bank?.iban ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;font-family:monospace;"><strong>IBAN:</strong> ${escapeHtml(
    bank.iban
  )}</p>` : ""}
          ${order.paymentReference ? `<p style="margin:6px 0 0 0;font-size:12px;color:#8B6F63;"><strong>Submitted Transaction Reference:</strong> ${escapeHtml(
    order.paymentReference
  )}</p>` : ""}
        </td>
      </tr>
    </table>`;
}
function buildCustomerOrderEmail(order, settings) {
  const supportEmail = resolveStoreSupportEmail(settings);
  const symbol = settings.currencySymbol || "Rs. ";
  const code = settings.currencyCode || "PKR";
  const itemsRowsHtml = order.items.map((item) => {
    const lineTotal = formatMoney(item.price * item.quantity, symbol, code);
    const swatch = sanitizeColorHex(item.colorHex);
    return `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #EFEAE2;">
          <p style="margin:0 0 5px 0;font-size:13px;font-weight:600;color:#3A2C26;letter-spacing:0.01em;">${escapeHtml(item.title)}</p>
          <p style="margin:0;font-size:12px;color:#6E5A51;">
            <span style="display:inline-block;width:9px;height:9px;border-radius:999px;background-color:${swatch};vertical-align:middle;margin-right:6px;"></span>
            ${escapeHtml(item.colorName)} &middot; ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)} &middot; <span style="font-family:monospace;font-size:11px;color:#8B6F63;">${escapeHtml(item.sku)}</span>
          </p>
        </td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #EFEAE2;font-size:13px;font-weight:600;color:#3A2C26;white-space:nowrap;">
          ${escapeHtml(lineTotal)}
        </td>
      </tr>`;
  }).join("");
  const shippingLabel = order.shippingFee === 0 ? "Complimentary" : formatMoney(order.shippingFee, symbol, code);
  const discountHtml = order.discountAmount > 0 ? `<tr>
          <td style="padding:5px 0;font-size:13px;color:#8B6F63;">Promo (${escapeHtml(order.discountCode || settings.promoCode)})</td>
          <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#8B6F63;">-${escapeHtml(
    formatMoney(order.discountAmount, symbol, code)
  )}</td>
        </tr>` : "";
  const locationLine = [
    order.customer.city,
    order.customer.postalCode,
    order.customer.country
  ].filter((v) => Boolean(v && v.trim())).map(escapeHtml).join(", ");
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:20px 22px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
            Order Reference
          </p>
          <p style="margin:0;font-size:20px;font-weight:700;color:#3A2C26;font-family:monospace;">
            #${escapeHtml(order.orderNumber)}
          </p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#6E5A51;">
            Payment: ${escapeHtml(formatPaymentLabel(order.paymentMethod))}${order.paymentReference ? ` &middot; Ref: ${escapeHtml(order.paymentReference)}` : ""} &middot; Estimated Delivery: 2&ndash;4 Working Days
          </p>
        </td>
      </tr>
    </table>
    ${buildBankTransferSummaryHtml(order, settings)}

    <!-- Atelier Fulfillment Progress -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;background-color:#FBF9F6;padding:14px 16px;">
      <tr>
        <td width="33%" style="font-size:11px;font-weight:700;color:#8B6F63;">&#10003; Order Placed</td>
        <td width="34%" align="center" style="font-size:11px;font-weight:600;color:#3A2C26;">Atelier Inspection</td>
        <td width="33%" align="right" style="font-size:11px;color:#8B6F63;">Express Dispatch</td>
      </tr>
      <tr>
        <td colspan="3" style="padding-top:8px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#EAE2D6;height:3px;">
            <tr>
              <td width="40%" style="background-color:#D9A7A7;height:3px;"></td>
              <td width="60%" style="height:3px;"></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#3A2C26;">
      Suits &amp; Ensembles Selected
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
      ${itemsRowsHtml}
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;padding:16px 20px;margin-bottom:24px;">
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#6E5A51;">Subtotal</td>
        <td align="right" style="padding:5px 0;font-size:13px;color:#3A2C26;">${escapeHtml(
    formatMoney(order.subtotal, symbol, code)
  )}</td>
      </tr>
      ${discountHtml}
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#6E5A51;">Express Delivery</td>
        <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#8B6F63;">${escapeHtml(
    shippingLabel
  )}</td>
      </tr>
      <tr>
        <td style="padding:12px 0 0 0;border-top:1px solid #D7C2A8;font-size:15px;font-weight:700;color:#3A2C26;">Total</td>
        <td align="right" style="padding:12px 0 0 0;border-top:1px solid #D7C2A8;font-size:16px;font-weight:700;color:#3A2C26;">${escapeHtml(
    formatMoney(order.total, symbol, code)
  )}</td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td style="padding:16px 20px;background-color:#F9F7F3;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
            Delivery Destination
          </p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(
    order.customer.fullName
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">${escapeHtml(
    order.customer.address
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">${locationLine}</p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#8B6F63;">Order Updates Email: ${escapeHtml(
    order.customer.email
  )}</p>
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#8B6F63;padding:13px 26px;">
          <a href="mailto:${escapeHtml(supportEmail)}?subject=Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#F9F7F3;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none;display:inline-block;">
            Reply to AVOR Concierge
          </a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapAtelierLayout({
    eyebrow: "Order Confirmed",
    heading: `Thank you for your order, ${order.customer.fullName}.`,
    lead: "We sincerely appreciate your patronage. Your selected AVOR women's ensembles have been reserved and queued for atelier inspection and express dispatch. Dispatch details will arrive here via email.",
    bodyHtml,
    supportEmail
  });
  const textItems = order.items.map(
    (i) => `- ${i.quantity}x ${i.title} (${i.colorName}, Size ${i.size}): ${formatMoney(
      i.price * i.quantity,
      symbol,
      code
    )}`
  ).join("\n");
  const text = [
    `AVOR \u2014 Order #${order.orderNumber} Confirmed`,
    ``,
    `Thank you for your order, ${order.customer.fullName}.`,
    `Your pieces are queued for atelier dispatch (2-4 working days).`,
    ``,
    `Items:`,
    textItems,
    ``,
    `Total: ${formatMoney(order.total, symbol, code)} (${formatPaymentLabel(order.paymentMethod)})`,
    `Delivery: ${order.customer.address}, ${order.customer.city}, ${order.customer.country}`,
    ``,
    `Client Concierge: ${supportEmail}`
  ].join("\n");
  return {
    subject: `Thank you for your AVOR order \u2014 #${order.orderNumber}`,
    html,
    text
  };
}
function buildOwnerOrderEmail(order, settings) {
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const symbol = settings.currencySymbol || "Rs. ";
  const code = settings.currencyCode || "PKR";
  const itemRows = order.items.map(
    (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #EFEAE2;font-size:13px;color:#3A2C26;">
          <strong>${escapeHtml(item.title)}</strong><br />
          <span style="font-size:11px;color:#6E5A51;">SKU: ${escapeHtml(item.sku)} &middot; ${escapeHtml(
      item.colorName
    )} &middot; ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #EFEAE2;font-size:13px;font-weight:600;color:#3A2C26;white-space:nowrap;">
          ${escapeHtml(formatMoney(item.price * item.quantity, symbol, code))}
        </td>
      </tr>`
  ).join("");
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#3A2C26;color:#F9F7F3;padding:18px 20px;margin-bottom:22px;">
      <tr>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Order Total</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#F9F7F3;">${escapeHtml(
    formatMoney(order.total, symbol, code)
  )}</p>
        </td>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Gross Profit</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#D9A7A7;">${escapeHtml(
    formatMoney(order.grossProfit, symbol, code)
  )}</p>
        </td>
        <td width="34%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Payment</p>
          <p style="margin:0;font-size:13px;font-weight:700;color:#F9F7F3;">${escapeHtml(
    formatPaymentLabel(order.paymentMethod)
  )}</p>
          ${order.paymentReference ? `<p style="margin:4px 0 0 0;font-size:11px;color:#D7C2A8;font-family:monospace;">Ref: ${escapeHtml(
    order.paymentReference
  )}</p>` : ""}
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:16px 20px;margin-bottom:22px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.14em;color:#8B6F63;">Customer &amp; Delivery Destination</p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(
    order.customer.fullName
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">Email: <a href="mailto:${escapeHtml(
    order.customer.email
  )}" style="color:#8B6F63;font-weight:600;">${escapeHtml(order.customer.email)}</a></p>
          <p style="margin:0;font-size:13px;color:#5A4A42;">
            ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}${order.customer.postalCode ? `, ${escapeHtml(order.customer.postalCode)}` : ""}, ${escapeHtml(order.customer.country)}
          </p>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
      ${itemRows}
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#3A2C26;padding:12px 22px;">
          <a href="mailto:${escapeHtml(order.customer.email)}?subject=Your%20AVOR%20Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#F9F7F3;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;">
            Email Customer Directly
          </a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapAtelierLayout({
    eyebrow: "New Store Order",
    heading: `Order #${order.orderNumber} Received`,
    lead: `A new customer order was just completed on AVOR Women's Fashion for ${formatMoney(
      order.total,
      symbol,
      code
    )}. Reply directly to this email to message ${order.customer.fullName}.`,
    bodyHtml,
    supportEmail: ownerEmail,
    footerNote: `Routed to AVOR Owner Inbox (${ownerEmail}) \xB7 Fulfillment Status: ${order.fulfillmentStatus.replace(
      /_/g,
      " "
    )}`
  });
  const text = [
    `New AVOR Order #${order.orderNumber}`,
    `Total: ${formatMoney(order.total, symbol, code)} | Profit: ${formatMoney(
      order.grossProfit,
      symbol,
      code
    )}`,
    `Customer: ${order.customer.fullName} <${order.customer.email}>`,
    `Ship To: ${order.customer.address}, ${order.customer.city}, ${order.customer.country}`,
    `Items: ${order.items.map((i) => `${i.quantity}x ${i.title} (${i.size})`).join(", ")}`
  ].join("\n");
  return {
    subject: `New AVOR Order #${order.orderNumber} \u2014 ${formatMoney(order.total, symbol, code)} (${order.customer.city})`,
    html,
    text
  };
}
function buildContactInquiryOwnerEmail(payload, settings) {
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">Client Details</p>
          <p style="margin:0 0 4px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(payload.name)}</p>
          <p style="margin:0 0 4px 0;font-size:13px;color:#8B6F63;">${escapeHtml(payload.email)}</p>
          ${payload.orderNumber ? `<p style="margin:4px 0 0 0;font-size:12px;color:#5A4A42;">Order Reference: #${escapeHtml(
    payload.orderNumber
  )}</p>` : ""}
        </td>
      </tr>
    </table>
    <div style="background-color:#FBF9F6;padding:18px 20px;font-size:14px;line-height:1.65;color:#3A2C26;white-space:pre-wrap;">${escapeHtml(
    payload.message
  )}</div>
  `;
  return {
    subject: `[AVOR Inquiry] ${payload.subject?.trim() || "Client Concierge Message"} \u2014 ${payload.name}`,
    html: wrapAtelierLayout({
      eyebrow: "Client Inquiry",
      heading: `New message from ${payload.name}`,
      lead: "A client submitted a concierge inquiry from the AVOR Women's Fashion storefront. Hit reply to respond directly via email.",
      bodyHtml,
      supportEmail: ownerEmail
    }),
    text: `New AVOR Inquiry from ${payload.name} (${payload.email})

${payload.message}`
  };
}
function buildContactInquiryCustomerEmail(payload, settings) {
  const supportEmail = resolveStoreSupportEmail(settings);
  const bodyHtml = `
    <div style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
        Your Message Summary
      </p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#3A2C26;">
        ${escapeHtml(payload.message)}
      </p>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#5A4A42;">
      Our client care desk responds to all inquiries within 4 business hours (Monday\u2013Saturday).
    </p>
  `;
  return {
    subject: "Thank you for contacting AVOR Atelier",
    html: wrapAtelierLayout({
      eyebrow: "Message Received",
      heading: `Thank you, ${payload.name}.`,
      lead: `We have received your concierge note and routed it to ${supportEmail}. A member of our team will reply to you shortly.`,
      bodyHtml,
      supportEmail
    }),
    text: `Thank you for contacting AVOR, ${payload.name}. Our team at ${supportEmail} has received your message and will reply shortly.`
  };
}
function buildNewsletterWelcomeEmail(subscriberEmail, settings) {
  const supportEmail = resolveStoreSupportEmail(settings);
  const promoCode = (settings.promoCode || "AVOR10").trim().toUpperCase();
  const discountPct = settings.promoDiscountPercent || 10;
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#3A2C26;color:#F9F7F3;padding:22px 24px;margin-bottom:22px;">
      <tr>
        <td align="center">
          <p style="margin:0 0 6px 0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D7C2A8;">
            Private Client Privilege
          </p>
          <p style="margin:0 0 6px 0;font-size:24px;font-weight:700;letter-spacing:0.16em;color:#F9F7F3;">
            ${escapeHtml(promoCode)}
          </p>
          <p style="margin:0;font-size:12px;color:#D9A7A7;">
            Enjoy ${escapeHtml(discountPct)}% off your first AVOR stitched or unstitched selection at checkout
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.65;color:#5A4A42;">
      Registered email: <strong>${escapeHtml(subscriberEmail)}</strong>. You will receive private previews of festive luxury pret drops, embroidered three-piece lawn editions, and seasonal releases.
    </p>
  `;
  return {
    subject: `Welcome to AVOR Women's Fashion \u2014 ${discountPct}% Privilege Inside`,
    html: wrapAtelierLayout({
      eyebrow: "Private Circle",
      heading: "Thank you for joining AVOR.",
      lead: "Welcome to our women's fashion house. Your email is confirmed for early access to stitched couture and unstitched seasonal releases.",
      bodyHtml,
      supportEmail
    }),
    text: `Thank you for joining AVOR Women's Fashion (${subscriberEmail}). Use code ${promoCode} for ${discountPct}% off at checkout. Support: ${supportEmail}`
  };
}
function buildTestEmail(recipient, settings) {
  const bodyHtml = `
    <div style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;font-size:13px;line-height:1.65;color:#3A2C26;">
      <p style="margin:0 0 8px 0;"><strong>Store Inbox:</strong> ${escapeHtml(recipient)}</p>
      <p style="margin:0 0 8px 0;"><strong>Order Alerts:</strong> ${settings.orderAlertsEnabled ? "Enabled" : "Paused"}</p>
      <p style="margin:0;">Customer thank-you receipts and owner order notifications are live and styled in the AVOR Women's Fashion template.</p>
    </div>
  `;
  return {
    subject: "AVOR Email Integration Active \u2014 Test Confirmation",
    html: wrapAtelierLayout({
      eyebrow: "Verified Active",
      heading: "AVOR Email Routing Connected.",
      lead: "This test confirms your storefront can deliver designed HTML thank-you emails to customers and instant order notifications to your inbox.",
      bodyHtml,
      supportEmail: recipient
    }),
    text: `AVOR Email Integration Active for ${recipient}.`
  };
}
function formatFriendlyMailerError(rawMsg) {
  const lower = rawMsg.toLowerCase();
  if (lower.includes("invalid login") || lower.includes("username and password not accepted") || lower.includes("535")) {
    return "Gmail authentication failed. Enable 2-Step Verification on avorclo252@gmail.com and use a 16-character Google App Password as SMTP_PASS (not your regular Gmail login password).";
  }
  if (lower.includes("only send testing emails to your own email address") || lower.includes("verify a domain")) {
    return "Resend test mode only sends to your Resend account email. Verify avorclo.store in Resend \u2192 Domains (and set SMTP_FROM) or switch to Gmail SMTP_PASS.";
  }
  if (lower.includes("econnrefused") || lower.includes("etimedout") || lower.includes("timeout")) {
    return "Could not reach SMTP mail server (timeout/connection refused). Verify SMTP_HOST/SMTP_PORT or try RESEND_API_KEY.";
  }
  return rawMsg;
}
function createSmtpTransporter(provider, portOverride) {
  const smtpUser = getConfiguredSmtpUser() || STORE_DEFAULT_EMAIL;
  const rawPass = getConfiguredSmtpPass();
  const smtpPass = normalizeSmtpPass(rawPass, provider);
  if (provider === "custom_smtp") {
    const smtpHost = (process.env.SMTP_HOST || "").trim();
    const smtpPort = portOverride ?? Number(process.env.SMTP_PORT || 465);
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort === 587,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 3500,
      greetingTimeout: 3500,
      socketTimeout: 5e3
    });
  }
  const gmailPort = portOverride ?? Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: gmailPort,
    secure: gmailPort === 465,
    requireTLS: gmailPort !== 465,
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 3500,
    greetingTimeout: 3500,
    socketTimeout: 5e3
  });
}
async function sendViaResend(item, fromAddress) {
  const resendKey = getConfiguredResendKey();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [item.to],
        reply_to: item.replyTo || STORE_DEFAULT_EMAIL,
        subject: item.subject,
        html: item.html,
        text: item.text
      }),
      signal: ctrl.signal
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => `HTTP ${res.status}`);
      return { sent: false, provider: "resend", error: formatFriendlyMailerError(msg) };
    }
    return { sent: true, provider: "resend" };
  } catch (err) {
    return {
      sent: false,
      provider: "resend",
      error: formatFriendlyMailerError(err instanceof Error ? err.message : "Resend delivery error")
    };
  } finally {
    clearTimeout(timer);
  }
}
async function sendSmtpBatch(items) {
  const status = getEmailTransportStatus();
  if (!status.configured) {
    return items.map(() => ({
      sent: false,
      provider: "none",
      error: status.diagnostic
    }));
  }
  if (status.provider === "resend") {
    return Promise.all(items.map((item) => sendViaResend(item, status.senderAddress)));
  }
  const smtpUser = getConfiguredSmtpUser() || STORE_DEFAULT_EMAIL;
  const fromHeader = (process.env.SMTP_FROM || "").trim() || `AVOR Atelier <${smtpUser}>`;
  const trySendWithPort = async (portOverride) => {
    const transporter = createSmtpTransporter(status.provider, portOverride);
    const out = [];
    try {
      for (const item of items) {
        try {
          await transporter.sendMail({
            from: fromHeader,
            to: item.to,
            replyTo: item.replyTo,
            subject: item.subject,
            html: item.html,
            text: item.text
          });
          out.push({ sent: true, provider: status.provider });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "SMTP delivery error";
          out.push({ sent: false, provider: status.provider, error: formatFriendlyMailerError(msg) });
        }
      }
    } finally {
      transporter.close();
    }
    return out;
  };
  const firstAttempt = await trySendWithPort();
  const isGmailHost = status.provider === "gmail_smtp" || (process.env.SMTP_HOST || "").trim().toLowerCase().includes("gmail");
  const hitNetworkPortIssue = isGmailHost && !process.env.SMTP_PORT && firstAttempt.every((r) => !r.sent && /timeout|econnrefused|ehostunreach|enetunreach/i.test(r.error || ""));
  if (hitNetworkPortIssue) {
    return trySendWithPort(587);
  }
  return firstAttempt;
}
async function deliverEmail(params) {
  const [res] = await sendSmtpBatch([params]);
  return res;
}
async function deliverEmailBatch(items) {
  return sendSmtpBatch(items);
}
async function sendOrderEmails(order, settings) {
  const transport = getEmailTransportStatus();
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const supportEmail = resolveStoreSupportEmail(settings);
  const customerPayload = buildCustomerOrderEmail(order, settings);
  const ownerPayload = buildOwnerOrderEmail(order, settings);
  if (!transport.configured) {
    return {
      configured: false,
      provider: "none",
      ownerEmail,
      customerEmailSent: false,
      ownerEmailSent: false,
      error: transport.diagnostic
    };
  }
  const queue = [
    {
      to: order.customer.email,
      replyTo: supportEmail,
      subject: customerPayload.subject,
      html: customerPayload.html,
      text: customerPayload.text
    }
  ];
  const shouldAlertOwner = settings.orderAlertsEnabled !== false;
  if (shouldAlertOwner) {
    queue.push({
      to: ownerEmail,
      replyTo: order.customer.email,
      subject: ownerPayload.subject,
      html: ownerPayload.html,
      text: ownerPayload.text
    });
  }
  const results = await sendSmtpBatch(queue);
  const customerRes = results[0];
  const ownerRes = shouldAlertOwner ? results[1] : { sent: false, provider: transport.provider };
  return {
    configured: true,
    provider: transport.provider,
    ownerEmail,
    customerEmailSent: customerRes.sent,
    ownerEmailSent: ownerRes.sent,
    error: customerRes.error || ownerRes.error
  };
}

// server/app.ts
var FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString("hex");
function getSessionSecret() {
  const configured = (process.env.OWNER_SESSION_SECRET || "").trim();
  if (configured) return configured;
  const envPass = (process.env.OWNER_PASSCODE || "").trim();
  if (envPass) {
    return crypto.createHmac("sha256", "avor-session-key-derivation-v1").update(envPass).digest("hex");
  }
  return FALLBACK_SESSION_SECRET;
}
function hashPasscode(passcode) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(passcode, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPasscodeHash(passcode, storedHash) {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}
function safeEqualStrings(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
var WEAK_PASSCODES = /* @__PURE__ */ new Set([
  "123456",
  "12345678",
  "1234567890",
  "password",
  "password123",
  "admin123",
  "qwerty123",
  "poprix123",
  "avor123456"
]);
function validatePasscodeStrength(passcode) {
  if (typeof passcode !== "string") {
    return "Passcode must be a valid string.";
  }
  const trimmed = passcode.trim();
  if (trimmed.length < 10) {
    return "Owner Passcode must be at least 10 characters long.";
  }
  if (trimmed.length > 128) {
    return "Owner Passcode must be 128 characters or fewer.";
  }
  if (WEAK_PASSCODES.has(trimmed.toLowerCase())) {
    return "That passcode is too common. Choose a unique passcode.";
  }
  const hasUpper = /[A-Z]/.test(trimmed);
  const hasLower = /[a-z]/.test(trimmed);
  const hasDigit = /\d/.test(trimmed);
  const hasSymbol = /[^A-Za-z0-9]/.test(trimmed);
  const categories = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;
  if (categories < 3) {
    return "Include at least 3 of: uppercase, lowercase, number, and symbol (e.g. !@#%).";
  }
  return null;
}
function signOwnerToken(ownerEmail, sessionVersion = 1) {
  const payload = Buffer.from(
    JSON.stringify({
      role: "owner",
      email: ownerEmail,
      ver: sessionVersion,
      jti: crypto.randomUUID(),
      exp: Date.now() + 1e3 * 60 * 60 * 8
    })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}
function verifyOwnerToken(token, expectedSessionVersion) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  if (!safeEqualStrings(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (parsed.role !== "owner" || typeof parsed.exp !== "number" || parsed.exp <= Date.now()) {
      return false;
    }
    if (expectedSessionVersion !== void 0 && (parsed.ver ?? 1) !== expectedSessionVersion) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
var IMAGE_EXT_TO_MIME = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  pjpeg: "image/jpeg",
  pjp: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  ico: "image/x-icon",
  cur: "image/x-icon",
  tif: "image/tiff",
  tiff: "image/tiff",
  heic: "image/heic",
  heif: "image/heif",
  apng: "image/apng"
};
var MIME_TO_IMAGE_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/pjpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/bmp": "bmp",
  "image/x-ms-bmp": "bmp",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
  "image/tiff": "tiff",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/apng": "apng"
};
var VIDEO_EXT_TO_MIME = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  ogg: "video/ogg",
  ogv: "video/ogg"
};
var MIME_TO_VIDEO_EXT = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "video/ogg": "ogv"
};
function resolveVideoMeta(filename, mimeType) {
  const cleanMime = String(mimeType || "").split(";")[0].trim().toLowerCase();
  const extMatch = /\.([a-z0-9]{2,6})$/i.exec(String(filename || "").trim());
  const rawExt = extMatch ? extMatch[1].toLowerCase() : "";
  if (rawExt && VIDEO_EXT_TO_MIME[rawExt]) {
    if (!cleanMime || cleanMime === "application/octet-stream" || cleanMime.startsWith("video/")) {
      return {
        ext: rawExt,
        contentType: cleanMime.startsWith("video/") ? cleanMime : VIDEO_EXT_TO_MIME[rawExt],
        isVideo: true
      };
    }
    return null;
  }
  if (cleanMime && MIME_TO_VIDEO_EXT[cleanMime]) {
    return {
      ext: MIME_TO_VIDEO_EXT[cleanMime],
      contentType: cleanMime,
      isVideo: true
    };
  }
  return null;
}
function resolveImageMeta(filename, mimeType) {
  const cleanMime = String(mimeType || "").split(";")[0].trim().toLowerCase();
  const extMatch = /\.([a-z0-9]{2,6})$/i.exec(String(filename || "").trim());
  const rawExt = extMatch ? extMatch[1].toLowerCase() : "";
  if (rawExt && IMAGE_EXT_TO_MIME[rawExt]) {
    if (!cleanMime || cleanMime === "application/octet-stream" || cleanMime.startsWith("image/")) {
      const normalizedExt = rawExt === "jpeg" ? "jpg" : rawExt;
      return {
        ext: normalizedExt,
        contentType: cleanMime.startsWith("image/") ? cleanMime : IMAGE_EXT_TO_MIME[rawExt]
      };
    }
    return null;
  }
  if (cleanMime && MIME_TO_IMAGE_EXT[cleanMime]) {
    return {
      ext: MIME_TO_IMAGE_EXT[cleanMime],
      contentType: cleanMime
    };
  }
  if (cleanMime.startsWith("image/")) {
    const sub = cleanMime.slice(6).replace(/\+xml$/, "").replace(/[^a-z0-9]/g, "");
    const safeExt = sub && IMAGE_EXT_TO_MIME[sub] ? sub : "png";
    return { ext: safeExt, contentType: cleanMime };
  }
  return null;
}
function resolveMediaMeta(filename, mimeType) {
  return resolveVideoMeta(filename, mimeType) || resolveImageMeta(filename, mimeType);
}
function sanitizeVideoUrl(url) {
  if (!url || typeof url !== "string") return void 0;
  const trimmed = url.trim();
  if (!trimmed) return void 0;
  if (trimmed.startsWith("/")) return trimmed;
  if (/^uploads\/[a-zA-Z0-9._-]+$/i.test(trimmed)) return `/${trimmed}`;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
    return void 0;
  } catch {
    return void 0;
  }
}
function sanitizeImageUrl(url) {
  if (!url || typeof url !== "string") return void 0;
  const trimmed = url.trim();
  if (!trimmed) return void 0;
  if (trimmed.startsWith("/")) return trimmed;
  if (/^uploads\/[a-zA-Z0-9._-]+$/i.test(trimmed)) return `/${trimmed}`;
  if (/^svg:[a-z0-9-]+$/i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif|bmp|x-icon|vnd\.microsoft\.icon|heic|heif|apng|tiff?);base64,[A-Za-z0-9+/=\s]+$/i.test(
    trimmed
  )) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
    return void 0;
  } catch {
    return void 0;
  }
}
function extractUploadFilename(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim().split("?")[0];
  const match = trimmed.match(/^(?:\/api)?\/?uploads\/([a-zA-Z0-9._-]+)$/i);
  if (!match) return null;
  const filename = match[1];
  if (!filename || filename.includes("..")) return null;
  return filename;
}
function collectReferencedUploadFilenames(settings, products) {
  const used = /* @__PURE__ */ new Set();
  const add = (url) => {
    const name = extractUploadFilename(url);
    if (name) used.add(name);
  };
  for (const slide of settings.heroSlides || []) {
    add(slide.image);
    add(slide.videoUrl);
  }
  for (const cat of settings.categoryStripItems || []) {
    add(cat.image);
  }
  for (const val of Object.values(settings.sectionImages || {})) {
    add(val);
  }
  for (const prod of products || []) {
    add(prod.image);
    for (const g of prod.galleryImages || []) {
      add(g);
    }
  }
  return used;
}
function sanitizeHttpUrl(url, fallback = "https://api.supplier-bridge.io/v1/sync") {
  if (!url || typeof url !== "string") return fallback;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}
function sanitizeSizeChart(raw) {
  if (!Array.isArray(raw)) return void 0;
  const cleaned = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry;
    const size = typeof obj.size === "string" ? obj.size.trim().slice(0, 24) : "";
    if (!size) continue;
    const cleanField = (val) => {
      if (typeof val !== "string") return void 0;
      const trimmed = val.trim().slice(0, 32);
      return trimmed ? trimmed : void 0;
    };
    cleaned.push({
      size,
      chest: cleanField(obj.chest),
      length: cleanField(obj.length),
      shoulder: cleanField(obj.shoulder),
      waist: cleanField(obj.waist),
      hip: cleanField(obj.hip),
      sleeve: cleanField(obj.sleeve),
      footLength: cleanField(obj.footLength),
      shirtCut: cleanField(obj.shirtCut),
      trouserCut: cleanField(obj.trouserCut),
      dupattaCut: cleanField(obj.dupattaCut)
    });
  }
  return cleaned;
}
function sanitizeColors(raw) {
  if (!Array.isArray(raw)) return void 0;
  const cleaned = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry;
    const name = typeof obj.name === "string" ? obj.name.trim().slice(0, 48) : "";
    const hexRaw = typeof obj.hex === "string" ? obj.hex.trim() : "#000000";
    const hex = /^#[0-9a-fA-F]{3,8}$/.test(hexRaw) ? hexRaw : "#000000";
    const stock = Math.max(0, Math.floor(Number(obj.stock ?? 0) || 0));
    if (name) {
      cleaned.push({ name, hex, stock });
    }
  }
  return cleaned.length > 0 ? cleaned : void 0;
}
function sanitizeCareInstructions(raw) {
  if (!Array.isArray(raw)) return void 0;
  const cleaned = raw.map((item) => typeof item === "string" ? item.trim().slice(0, 120) : "").filter(Boolean);
  return cleaned.length > 0 ? cleaned : void 0;
}
function sanitizeSizesAndStock(rawSizes, rawStockBySize, fallbackSizes, fallbackStock) {
  const sizesSource = Array.isArray(rawSizes) ? rawSizes.map((s) => typeof s === "string" ? s.trim().toUpperCase().slice(0, 16) : "").filter(Boolean) : [];
  const uniqueSizes = Array.from(new Set(sizesSource.length > 0 ? sizesSource : fallbackSizes));
  const incomingStock = rawStockBySize && typeof rawStockBySize === "object" ? rawStockBySize : {};
  const stockBySize = {};
  for (const size of uniqueSizes) {
    const rawVal = incomingStock[size] ?? fallbackStock[size] ?? 15;
    stockBySize[size] = Math.max(0, Math.floor(Number(rawVal) || 0));
  }
  return { sizes: uniqueSizes, stockBySize };
}
function extractBearer(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return void 0;
  return header.slice(7).trim();
}
function getClientKey(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}
function asyncHandler(fn) {
  return (req, res, next) => {
    void fn(req, res, next).catch(next);
  };
}
function requireOwnerAuth(req, res, next) {
  void (async () => {
    const token = extractBearer(req);
    const data = await readStoreDataAsync();
    const sessionVer = data.ownerSessionVersion ?? 1;
    if (!verifyOwnerToken(token, sessionVer)) {
      res.status(401).json({ error: "Owner authentication required." });
      return;
    }
    next();
  })().catch(next);
}
function readBodyObject(req) {
  const withBody = req;
  let raw = withBody.__normalizedBody;
  if (raw === void 0) {
    try {
      raw = req.body;
    } catch {
      return {};
    }
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(raw)) {
    const trimmed = raw.toString("utf8").trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }
  return raw && typeof raw === "object" ? raw : {};
}
function createApiApp() {
  const app = express();
  const jsonParser = express.json({ limit: "140mb" });
  const urlencodedParser = express.urlencoded({ extended: true, limit: "140mb" });
  const rawBinaryParser = express.raw({
    type: ["application/octet-stream", "image/*", "video/*"],
    limit: "105mb"
  });
  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_WINDOW_MS = 15 * 60 * 1e3;
  const loginAttempts = /* @__PURE__ */ new Map();
  const contactAttempts = /* @__PURE__ */ new Map();
  const uploadSessions = /* @__PURE__ */ new Map();
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (req.path.startsWith("/api/") && !req.path.startsWith("/api/uploads/")) {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
    }
    next();
  });
  app.use((req, res, next) => {
    const descriptor = Object.getOwnPropertyDescriptor(req, "body");
    const hasReadOnlyBodyGetter = Boolean(descriptor && descriptor.get && !descriptor.set);
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    const isBinaryUpload = contentType.startsWith("application/octet-stream") || contentType.startsWith("image/") || contentType.startsWith("video/");
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
      req._body = true;
      next();
      return;
    }
    if (isBinaryUpload) {
      next();
      return;
    }
    let existingBody;
    let bodyGetterThrew = false;
    try {
      if (descriptor !== void 0 || req.body !== void 0) {
        existingBody = req.body;
      }
    } catch {
      bodyGetterThrew = true;
    }
    if (bodyGetterThrew) {
      res.status(400).json({ error: "Malformed JSON request payload." });
      return;
    }
    if (hasReadOnlyBodyGetter) {
      req._body = true;
    }
    if (existingBody !== void 0 && existingBody !== null) {
      if (Buffer.isBuffer(existingBody)) {
        const raw = existingBody.toString("utf8").trim();
        if (!raw) {
          req.__normalizedBody = {};
        } else {
          try {
            req.__normalizedBody = JSON.parse(raw);
          } catch {
            res.status(400).json({ error: "Malformed JSON request payload." });
            return;
          }
        }
      } else if (typeof existingBody === "string") {
        const raw = existingBody.trim();
        if (!raw) {
          req.__normalizedBody = {};
        } else if (raw.startsWith("{") || raw.startsWith("[")) {
          try {
            req.__normalizedBody = JSON.parse(raw);
          } catch {
            res.status(400).json({ error: "Malformed JSON request payload." });
            return;
          }
        } else {
          req.__normalizedBody = existingBody;
        }
      } else {
        req.__normalizedBody = existingBody;
      }
      req._body = true;
    }
    next();
  });
  app.use((req, res, next) => {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (req._body || contentType.startsWith("application/octet-stream") || contentType.startsWith("image/") || contentType.startsWith("video/")) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });
  app.use((req, res, next) => {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (req._body || contentType.startsWith("application/octet-stream") || contentType.startsWith("image/") || contentType.startsWith("video/")) {
      next();
      return;
    }
    urlencodedParser(req, res, next);
  });
  const { uploadDir, isEphemeral } = getStoragePaths();
  const serveUploadedFile = asyncHandler(async (req, res) => {
    const rawName = String(req.params.filename || "").trim();
    if (!rawName || !/^[a-zA-Z0-9._-]+$/.test(rawName) || rawName.includes("..")) {
      res.status(400).json({ error: "Invalid image filename." });
      return;
    }
    const activeUploadDir = getStoragePaths().uploadDir;
    const resolved = path2.resolve(activeUploadDir, rawName);
    if (!resolved.startsWith(activeUploadDir + path2.sep)) {
      res.status(400).json({ error: "Invalid image path." });
      return;
    }
    const meta = resolveMediaMeta(rawName);
    const contentType = meta?.contentType || "application/octet-stream";
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    if (meta?.ext === "svg") {
      res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    }
    if (fs2.existsSync(resolved)) {
      res.sendFile(resolved, async (err) => {
        if (!err || res.headersSent) return;
        const kvAsset2 = await readUploadedAssetAsync(rawName);
        if (kvAsset2) {
          res.setHeader("Content-Type", kvAsset2.contentType || contentType);
          res.send(kvAsset2.data);
          return;
        }
        res.status(404).json({ error: "Image not found." });
      });
      return;
    }
    const kvAsset = await readUploadedAssetAsync(rawName);
    if (kvAsset) {
      res.setHeader("Content-Type", kvAsset.contentType || contentType);
      res.send(kvAsset.data);
      return;
    }
    res.status(404).json({ error: "Image not found." });
  });
  app.get("/uploads/:filename", serveUploadedFile);
  app.get("/api/uploads/:filename", serveUploadedFile);
  app.use("/uploads", express.static(uploadDir));
  const resolveStorageMode = () => hasCloudKvConfigured() ? "cloud_kv" : isEphemeral ? "ephemeral" : "persistent";
  const resolveUploadedAssetUrl = (outName, contentType, buf, ext) => {
    if (!contentType.startsWith("video/") && buf.byteLength <= 520 * 1024 && ext !== "svg") {
      return `data:${contentType};base64,${buf.toString("base64")}`;
    }
    return `/uploads/${outName}`;
  };
  const cleanupReplacedUploadsAsync = async (previousUrls, settings, products) => {
    const stillUsed = collectReferencedUploadFilenames(settings, products);
    const candidates = /* @__PURE__ */ new Set();
    for (const url of previousUrls) {
      const name = extractUploadFilename(url);
      if (name && !stillUsed.has(name)) {
        candidates.add(name);
      }
    }
    if (candidates.size === 0) return;
    await Promise.all(Array.from(candidates).map((name) => deleteUploadedAssetAsync(name)));
  };
  const resolveRequestOrigin = (req) => {
    const envOrigin = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
    if (envOrigin) return envOrigin;
    const rawProto = String(req.headers["x-forwarded-proto"] || req.protocol || "https").split(",")[0].trim();
    const rawHost = String(req.headers["x-forwarded-host"] || req.headers.host || "avor.pk").split(",")[0].trim();
    const safeProto = rawProto === "http" || rawProto === "https" ? rawProto : "https";
    const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : "avor.pk";
    return `${safeProto}://${safeHost}`;
  };
  app.get("/robots.txt", (req, res) => {
    const origin = resolveRequestOrigin(req);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(buildRobotsTxt(origin));
  });
  app.get(
    "/sitemap.xml",
    asyncHandler(async (req, res) => {
      const origin = resolveRequestOrigin(req);
      const data = await readStoreDataAsync();
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=1800");
      res.send(buildSitemapXml(origin, data.products));
    })
  );
  app.get(
    "/llms.txt",
    asyncHandler(async (req, res) => {
      const origin = resolveRequestOrigin(req);
      const data = await readStoreDataAsync();
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=1800");
      res.send(buildLlmsTxt(origin, data.settings, data.products));
    })
  );
  app.get(
    "/api/store",
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      res.json({
        products: data.products.map((p) => ({
          ...p,
          costPrice: 0
        })),
        dropshippers: [],
        orders: [],
        settings: {
          ...data.settings,
          ownerEmail: ""
        },
        storageMode: resolveStorageMode()
      });
    })
  );
  const isHostedProduction = () => isEphemeral || process.env.VERCEL === "1" || process.env.VERCEL_ENV !== void 0 || process.env.NODE_ENV === "production";
  const getExpectedOwnerEmail = (settingsOwnerEmail) => {
    const envEmail = (process.env.OWNER_EMAIL || "").trim().toLowerCase();
    if (envEmail && validateNewsletterEmail(envEmail)) {
      return envEmail;
    }
    return (settingsOwnerEmail || STORE_DEFAULT_EMAIL).trim().toLowerCase();
  };
  app.get(
    "/api/owner/status",
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || "").trim();
      const hostedProd = isHostedProduction();
      const setupAllowed = !hostedProd && !envPasscode && !data.ownerAuthHash;
      const source = envPasscode ? "env" : data.ownerAuthHash ? "claimed" : setupAllowed ? "unclaimed" : "locked";
      const authenticated = verifyOwnerToken(extractBearer(req), data.ownerSessionVersion ?? 1);
      res.json({
        source,
        authenticated,
        setupAllowed,
        storageMode: resolveStorageMode()
      });
    })
  );
  app.post(
    "/api/owner/setup",
    asyncHandler(async (req, res) => {
      if (isHostedProduction()) {
        res.status(403).json({
          error: "Public owner setup is disabled in production. Configure OWNER_PASSCODE and OWNER_SESSION_SECRET in your server environment variables."
        });
        return;
      }
      const now = Date.now();
      const clientKey = getClientKey(req);
      const attemptState = loginAttempts.get(clientKey);
      if (attemptState && attemptState.lockedUntil > now) {
        const waitSeconds = Math.max(1, Math.ceil((attemptState.lockedUntil - now) / 1e3));
        res.setHeader("Retry-After", String(waitSeconds));
        res.status(429).json({
          error: `Too many failed verification attempts. Locked for ${waitSeconds}s.`,
          retryAfterSeconds: waitSeconds
        });
        return;
      }
      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || "").trim();
      if (envPasscode || data.ownerAuthHash) {
        res.status(409).json({ error: "Owner passcode is already configured. Please sign in." });
        return;
      }
      const rawBody = readBodyObject(req);
      const candidateEmail = typeof rawBody.email === "string" ? rawBody.email.trim().toLowerCase() : "";
      const expectedEmail = getExpectedOwnerEmail(data.settings.ownerEmail);
      if (!candidateEmail || !expectedEmail || !safeEqualStrings(candidateEmail, expectedEmail)) {
        const nextFailures = attemptState && now - attemptState.lastSeen <= LOCKOUT_WINDOW_MS ? attemptState.failures + 1 : 1;
        const lockedUntil = nextFailures >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
        loginAttempts.set(clientKey, { failures: nextFailures, lockedUntil, lastSeen: now });
        res.status(401).json({ error: "Invalid registered owner email." });
        return;
      }
      const passcode = typeof rawBody.passcode === "string" ? rawBody.passcode.trim() : "";
      const strengthError = validatePasscodeStrength(passcode);
      if (strengthError) {
        res.status(400).json({ error: strengthError });
        return;
      }
      loginAttempts.delete(clientKey);
      data.ownerAuthHash = hashPasscode(passcode);
      data.ownerSessionVersion = (data.ownerSessionVersion ?? 1) + 1;
      await writeStoreDataAsync(data);
      const token = signOwnerToken(expectedEmail, data.ownerSessionVersion);
      res.status(201).json({ token });
    })
  );
  app.post(
    "/api/owner/login",
    asyncHandler(async (req, res) => {
      const now = Date.now();
      const clientKey = getClientKey(req);
      if (loginAttempts.size > 500) {
        for (const [key, entry] of loginAttempts.entries()) {
          if (now - entry.lastSeen > LOCKOUT_WINDOW_MS) {
            loginAttempts.delete(key);
          }
        }
      }
      const attemptState = loginAttempts.get(clientKey);
      if (attemptState && attemptState.lockedUntil > now) {
        const waitSeconds = Math.max(1, Math.ceil((attemptState.lockedUntil - now) / 1e3));
        const waitMinutes = Math.ceil(waitSeconds / 60);
        res.setHeader("Retry-After", String(waitSeconds));
        res.status(429).json({
          error: `Too many failed sign-in attempts. Locked for ${waitMinutes} min (${waitSeconds}s) for security.`,
          retryAfterSeconds: waitSeconds
        });
        return;
      }
      const data = await readStoreDataAsync();
      const envPasscode = (process.env.OWNER_PASSCODE || "").trim();
      if (!envPasscode && !data.ownerAuthHash) {
        res.status(503).json({
          error: "Owner Studio is locked until OWNER_PASSCODE is configured in server environment variables."
        });
        return;
      }
      const rawBody = readBodyObject(req);
      const candidateEmail = typeof rawBody.email === "string" ? rawBody.email.trim().toLowerCase() : "";
      const candidate = typeof rawBody.passcode === "string" ? rawBody.passcode.trim() : "";
      if (!candidateEmail || !candidate) {
        res.status(400).json({ error: "Registered owner email and passcode are required." });
        return;
      }
      const expectedEmail = getExpectedOwnerEmail(data.settings.ownerEmail);
      const emailValid = Boolean(expectedEmail) && safeEqualStrings(candidateEmail, expectedEmail);
      const passValid = envPasscode ? safeEqualStrings(candidate, envPasscode) : data.ownerAuthHash ? verifyPasscodeHash(candidate, data.ownerAuthHash) : false;
      if (!emailValid || !passValid) {
        const nextFailures = attemptState && now - attemptState.lastSeen <= LOCKOUT_WINDOW_MS ? attemptState.failures + 1 : 1;
        const lockedUntil = nextFailures >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
        loginAttempts.set(clientKey, {
          failures: nextFailures,
          lockedUntil,
          lastSeen: now
        });
        if (lockedUntil > now) {
          const waitSeconds = Math.ceil(LOCKOUT_WINDOW_MS / 1e3);
          res.setHeader("Retry-After", String(waitSeconds));
          res.status(429).json({
            error: "Maximum failed attempts reached. Owner Gate temporarily locked for 15 minutes.",
            retryAfterSeconds: waitSeconds
          });
          return;
        }
        const remaining = MAX_LOGIN_ATTEMPTS - nextFailures;
        res.status(401).json({
          error: `Invalid owner credentials. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} remaining before temporary lockout.`
        });
        return;
      }
      loginAttempts.delete(clientKey);
      const token = signOwnerToken(expectedEmail, data.ownerSessionVersion ?? 1);
      res.json({ token });
    })
  );
  app.post(
    "/api/owner/logout",
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      data.ownerSessionVersion = (data.ownerSessionVersion ?? 1) + 1;
      await writeStoreDataAsync(data);
      res.json({ loggedOut: true });
    })
  );
  app.get(
    "/api/owner/store",
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      const sortedOrders = [...data.orders].sort(
        (a, b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0)
      );
      res.json({
        products: data.products,
        dropshippers: data.dropshippers,
        orders: sortedOrders,
        settings: data.settings,
        newsletterSubscribers: data.newsletterSubscribers || [],
        storageMode: resolveStorageMode()
      });
    })
  );
  const buildSafeUploadName = (filename, ext) => {
    const safeStem = (filename || "avor-asset").toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
    return `${safeStem || "asset"}-${Date.now()}-${crypto.randomInt(100, 999)}.${ext}`;
  };
  app.post(
    "/api/owner/upload/init",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const { filename, mimeType, totalSize } = readBodyObject(req);
      const sizeNum = Number(totalSize ?? 0);
      if (!Number.isFinite(sizeNum) || sizeNum <= 0) {
        res.status(400).json({ error: "Image file appears empty." });
        return;
      }
      if (sizeNum > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: "Image must be 100 MB or smaller." });
        return;
      }
      const meta = resolveMediaMeta(filename, mimeType);
      if (!meta) {
        res.status(400).json({
          error: "Unsupported file type. Please choose an image (PNG, JPG, WEBP, AVIF, GIF, SVG) or video (MP4, WEBM, MOV, M4V, OGG)."
        });
        return;
      }
      const activeUploadDir = getStoragePaths().uploadDir;
      const stagingDir = path2.join(activeUploadDir, ".staging");
      if (!fs2.existsSync(stagingDir)) {
        fs2.mkdirSync(stagingDir, { recursive: true });
      }
      const cutoff = Date.now() - 30 * 60 * 1e3;
      for (const [sid, session] of uploadSessions.entries()) {
        if (session.createdAt < cutoff) {
          try {
            if (fs2.existsSync(session.stagingPath)) fs2.unlinkSync(session.stagingPath);
          } catch {
          }
          uploadSessions.delete(sid);
        }
      }
      const uploadId = crypto.randomUUID();
      const outName = buildSafeUploadName(filename, meta.ext);
      const stagingPath = path2.resolve(stagingDir, `${uploadId}.part`);
      fs2.writeFileSync(stagingPath, Buffer.alloc(0));
      uploadSessions.set(uploadId, {
        stagingPath,
        outName,
        contentType: meta.contentType,
        totalSize: sizeNum,
        receivedBytes: 0,
        createdAt: Date.now()
      });
      res.status(201).json({
        uploadId,
        outName,
        chunkSize: 2 * 1024 * 1024
      });
    })
  );
  app.post(
    "/api/owner/upload/chunk",
    requireOwnerAuth,
    rawBinaryParser,
    asyncHandler(async (req, res) => {
      const uploadId = String(req.headers["x-upload-id"] || req.query.uploadId || "").trim();
      const session = uploadSessions.get(uploadId);
      if (!session) {
        res.status(404).json({ error: "Upload session expired or not found." });
        return;
      }
      const chunk = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (chunk.byteLength === 0) {
        res.status(400).json({ error: "Empty upload chunk." });
        return;
      }
      if (session.receivedBytes + chunk.byteLength > MAX_UPLOAD_BYTES) {
        uploadSessions.delete(uploadId);
        try {
          if (fs2.existsSync(session.stagingPath)) fs2.unlinkSync(session.stagingPath);
        } catch {
        }
        res.status(413).json({ error: "Image must be 100 MB or smaller." });
        return;
      }
      fs2.appendFileSync(session.stagingPath, chunk);
      session.receivedBytes += chunk.byteLength;
      res.json({ uploadId, receivedBytes: session.receivedBytes });
    })
  );
  app.post(
    "/api/owner/upload/complete",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const { uploadId } = readBodyObject(req);
      const cleanId = String(uploadId || req.query.uploadId || "").trim();
      const session = uploadSessions.get(cleanId);
      if (!session) {
        res.status(404).json({ error: "Upload session expired or not found." });
        return;
      }
      uploadSessions.delete(cleanId);
      const activeUploadDir = getStoragePaths().uploadDir;
      if (!fs2.existsSync(activeUploadDir)) {
        fs2.mkdirSync(activeUploadDir, { recursive: true });
      }
      const resolved = path2.resolve(activeUploadDir, session.outName);
      if (!resolved.startsWith(activeUploadDir + path2.sep)) {
        res.status(400).json({ error: "Invalid upload path." });
        return;
      }
      fs2.renameSync(session.stagingPath, resolved);
      const completedBuf = fs2.readFileSync(resolved);
      const completedMeta = resolveMediaMeta(session.outName, session.contentType);
      await saveUploadedAssetAsync(
        session.outName,
        resolved,
        session.contentType,
        session.receivedBytes
      );
      res.status(201).json({
        url: resolveUploadedAssetUrl(
          session.outName,
          session.contentType,
          completedBuf,
          completedMeta?.ext || "png"
        ),
        size: session.receivedBytes,
        mimeType: session.contentType
      });
    })
  );
  app.post(
    "/api/owner/upload",
    requireOwnerAuth,
    rawBinaryParser,
    asyncHandler(async (req, res) => {
      const activeUploadDir = getStoragePaths().uploadDir;
      if (!fs2.existsSync(activeUploadDir)) {
        fs2.mkdirSync(activeUploadDir, { recursive: true });
      }
      if (Buffer.isBuffer(req.body)) {
        const buf2 = req.body;
        if (buf2.byteLength === 0) {
          res.status(400).json({ error: "Image file data is required." });
          return;
        }
        if (buf2.byteLength > MAX_UPLOAD_BYTES) {
          res.status(413).json({ error: "Image must be 100 MB or smaller." });
          return;
        }
        const rawHeaderName = String(req.headers["x-file-name"] || "avor-asset");
        let headerFilename = rawHeaderName;
        try {
          headerFilename = decodeURIComponent(rawHeaderName);
        } catch {
          headerFilename = rawHeaderName;
        }
        const headerMime = String(req.headers["x-mime-type"] || req.headers["content-type"] || "");
        const meta2 = resolveMediaMeta(headerFilename, headerMime);
        if (!meta2) {
          res.status(400).json({
            error: "Unsupported file type. Please choose an image (PNG, JPG, WEBP, AVIF, GIF, SVG) or video (MP4, WEBM, MOV, M4V, OGG)."
          });
          return;
        }
        const outName2 = buildSafeUploadName(headerFilename, meta2.ext);
        const resolved2 = path2.resolve(activeUploadDir, outName2);
        if (!resolved2.startsWith(activeUploadDir + path2.sep)) {
          res.status(400).json({ error: "Invalid upload path." });
          return;
        }
        fs2.writeFileSync(resolved2, buf2);
        await saveUploadedAssetAsync(outName2, resolved2, meta2.contentType, buf2.byteLength);
        res.status(201).json({
          url: resolveUploadedAssetUrl(outName2, meta2.contentType, buf2, meta2.ext),
          size: buf2.byteLength,
          mimeType: meta2.contentType
        });
        return;
      }
      const { filename, dataUrl } = readBodyObject(req);
      if (!dataUrl || typeof dataUrl !== "string") {
        res.status(400).json({ error: "Image file data is required." });
        return;
      }
      const match = /^data:(image\/[a-zA-Z0-9.+_-]+);base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({
          error: "Unsupported file type. Please choose an image file (PNG, JPG, WEBP, AVIF, GIF, SVG, BMP, ICO, TIFF, or HEIC)."
        });
        return;
      }
      const meta = resolveImageMeta(filename, match[1]);
      if (!meta) {
        res.status(400).json({ error: "Unsupported image format." });
        return;
      }
      const buf = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
      if (buf.byteLength === 0) {
        res.status(400).json({ error: "Image file appears empty." });
        return;
      }
      if (buf.byteLength > MAX_UPLOAD_BYTES) {
        res.status(413).json({ error: "Image must be 100 MB or smaller." });
        return;
      }
      const outName = buildSafeUploadName(filename, meta.ext);
      const resolved = path2.resolve(activeUploadDir, outName);
      if (!resolved.startsWith(activeUploadDir + path2.sep)) {
        res.status(400).json({ error: "Invalid upload path." });
        return;
      }
      fs2.writeFileSync(resolved, buf);
      await saveUploadedAssetAsync(outName, resolved, meta.contentType, buf.byteLength);
      res.status(201).json({
        url: resolveUploadedAssetUrl(outName, meta.contentType, buf, meta.ext),
        size: buf.byteLength,
        mimeType: meta.contentType
      });
    })
  );
  app.patch(
    "/api/settings",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const incoming = readBodyObject(req);
      const previousSettingsMediaUrls = [
        ...data.settings.heroSlides.flatMap((s) => [s.image, s.videoUrl]),
        ...data.settings.categoryStripItems.map((c) => c.image),
        ...Object.values(data.settings.sectionImages || {})
      ];
      let sanitizedSlides = data.settings.heroSlides;
      if (Array.isArray(incoming.heroSlides) && incoming.heroSlides.length > 0) {
        const nextSlides = [];
        for (let i = 0; i < incoming.heroSlides.length; i++) {
          const slide = incoming.heroSlides[i];
          const rawImg = typeof slide.image === "string" ? slide.image.trim() : "";
          const cleanImg = rawImg ? sanitizeImageUrl(rawImg) : void 0;
          if (rawImg && !cleanImg) {
            res.status(400).json({
              error: `Invalid image URL for Hero Slide #${i + 1}. Please upload an image or paste a valid https:// URL.`
            });
            return;
          }
          const rawVideo = typeof slide.videoUrl === "string" ? slide.videoUrl.trim() : "";
          const cleanVideo = rawVideo ? sanitizeVideoUrl(rawVideo) : void 0;
          if (rawVideo && !cleanVideo) {
            res.status(400).json({
              error: `Invalid video URL for Hero Slide #${i + 1}. Please upload an MP4/WEBM/MOV video or paste a valid https:// URL.`
            });
            return;
          }
          nextSlides.push({
            ...slide,
            image: cleanImg || data.settings.heroSlides[i]?.image || "/src/assets/images/hero_womens_couture_1797526561879.jpg",
            videoUrl: cleanVideo || void 0
          });
        }
        sanitizedSlides = nextSlides;
      }
      let sanitizedCategories = data.settings.categoryStripItems;
      if (Array.isArray(incoming.categoryStripItems) && incoming.categoryStripItems.length > 0) {
        const nextCats = [];
        for (let i = 0; i < incoming.categoryStripItems.length; i++) {
          const cat = incoming.categoryStripItems[i];
          const rawImg = typeof cat.image === "string" ? cat.image.trim() : "";
          const cleanImg = rawImg ? sanitizeImageUrl(rawImg) : void 0;
          if (rawImg && !cleanImg) {
            res.status(400).json({
              error: `Invalid image URL for category "${cat.label || i + 1}". Please upload an image or paste a valid https:// URL.`
            });
            return;
          }
          nextCats.push({
            ...cat,
            image: cleanImg || data.settings.categoryStripItems[i]?.image || "/src/assets/images/stitched_luxury_pret_1797526561347.jpg"
          });
        }
        sanitizedCategories = nextCats;
      }
      const mergedSectionImages = { ...data.settings.sectionImages };
      if (incoming.sectionImages) {
        for (const key of Object.keys(mergedSectionImages)) {
          const rawImg = incoming.sectionImages[key];
          if (typeof rawImg === "string" && rawImg.trim()) {
            const clean = sanitizeImageUrl(rawImg);
            if (!clean) {
              res.status(400).json({
                error: `Invalid image URL for section "${key}". Please upload an image or paste a valid https:// URL.`
              });
              return;
            }
            mergedSectionImages[key] = clean;
          }
        }
      }
      const existingBank = data.settings.bankAccount || {
        enabled: true,
        bankName: "",
        accountTitle: "AVOR Women's Fashion",
        accountNumber: "",
        iban: "",
        instructions: ""
      };
      const incomingBank = incoming.bankAccount;
      const mergedBankAccount = incomingBank && typeof incomingBank === "object" ? {
        enabled: typeof incomingBank.enabled === "boolean" ? incomingBank.enabled : existingBank.enabled,
        bankName: typeof incomingBank.bankName === "string" ? incomingBank.bankName.trim().slice(0, 80) : existingBank.bankName,
        accountTitle: typeof incomingBank.accountTitle === "string" ? incomingBank.accountTitle.trim().slice(0, 100) : existingBank.accountTitle,
        accountNumber: typeof incomingBank.accountNumber === "string" ? incomingBank.accountNumber.trim().slice(0, 60) : existingBank.accountNumber,
        iban: typeof incomingBank.iban === "string" ? incomingBank.iban.trim().toUpperCase().slice(0, 64) : existingBank.iban,
        instructions: typeof incomingBank.instructions === "string" ? incomingBank.instructions.trim().slice(0, 320) : existingBank.instructions
      } : existingBank;
      data.settings = {
        ...data.settings,
        ...incoming,
        bankAccount: mergedBankAccount,
        sectionImages: mergedSectionImages,
        categoryStripItems: sanitizedCategories,
        promoBanner: incoming.promoBanner ? { ...data.settings.promoBanner, ...incoming.promoBanner } : data.settings.promoBanner,
        sectionTitles: incoming.sectionTitles ? { ...data.settings.sectionTitles, ...incoming.sectionTitles } : data.settings.sectionTitles,
        sectionVisibility: incoming.sectionVisibility ? { ...data.settings.sectionVisibility, ...incoming.sectionVisibility } : data.settings.sectionVisibility,
        heroSlides: sanitizedSlides,
        settingsUpdatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await writeStoreDataAsync(data);
      await cleanupReplacedUploadsAsync(previousSettingsMediaUrls, data.settings, data.products);
      res.json(data.settings);
    })
  );
  app.get(
    "/api/owner/email-status",
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      const transport = getEmailTransportStatus();
      res.json({
        ...transport,
        ownerEmail: resolveStoreOwnerEmail(data.settings),
        supportEmail: resolveStoreSupportEmail(data.settings),
        orderAlertsEnabled: data.settings.orderAlertsEnabled,
        newsletterWelcomeEnabled: data.settings.newsletterWelcomeEnabled
      });
    })
  );
  app.get(
    "/api/owner/email-preview",
    requireOwnerAuth,
    asyncHandler(async (_req, res) => {
      const data = await readStoreDataAsync();
      const sampleOrder = data.orders[0] || {
        id: "ord_preview",
        orderNumber: "AVR-1045",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        customer: {
          fullName: "Hira Mansoor",
          email: "client@example.com",
          phone: "",
          address: "House 14, Street 6, Sector F-7/2",
          city: "Islamabad",
          postalCode: "44000",
          country: "Pakistan"
        },
        items: [
          {
            productId: data.products[0]?.id || "prod_st_noor_01",
            sku: data.products[0]?.sku || "AVR-ST-101",
            title: data.products[0]?.title || "NOOR IVORY 3-PC RAW SILK PRET",
            price: data.products[0]?.price || 14990,
            costPrice: data.products[0]?.costPrice || 6400,
            image: data.products[0]?.image || "",
            size: data.products[0]?.sizes?.[0] || "M",
            colorName: data.products[0]?.colors?.[0]?.name || "Ivory Cream",
            colorHex: data.products[0]?.colors?.[0]?.hex || "#F9F7F3",
            quantity: 1
          }
        ],
        subtotal: 5490,
        shippingFee: 0,
        discountAmount: 0,
        total: 5490,
        totalCost: 2150,
        grossProfit: 3340,
        paymentMethod: "cod",
        paymentStatus: "pending_cod",
        fulfillmentStatus: "processing"
      };
      const customerPreview = buildCustomerOrderEmail(sampleOrder, data.settings);
      const ownerPreview = buildOwnerOrderEmail(sampleOrder, data.settings);
      const newsletterPreview = buildNewsletterWelcomeEmail("client@example.com", data.settings);
      res.json({
        orderNumber: sampleOrder.orderNumber,
        customerSubject: customerPreview.subject,
        customerHtml: customerPreview.html,
        ownerSubject: ownerPreview.subject,
        ownerHtml: ownerPreview.html,
        newsletterSubject: newsletterPreview.subject,
        newsletterHtml: newsletterPreview.html
      });
    })
  );
  app.post(
    "/api/owner/test-email",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const { recipient, mode } = readBodyObject(req);
      const ownerEmail = resolveStoreOwnerEmail(data.settings);
      const target = recipient && validateNewsletterEmail(recipient) ? recipient.trim().toLowerCase() : ownerEmail;
      if (mode === "sample_order") {
        const firstProd = data.products[0];
        const sampleOrder = {
          id: `ord_test_${Date.now()}`,
          orderNumber: "AVR-TEST-1045",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          customer: {
            fullName: "Hira Mansoor (Test)",
            email: target,
            phone: "",
            address: "House 14, Street 6, Sector F-7/2",
            city: "Islamabad",
            postalCode: "44000",
            country: "Pakistan"
          },
          items: [
            {
              productId: firstProd?.id || "prod_st_noor_01",
              sku: firstProd?.sku || "AVR-ST-101",
              title: firstProd?.title || "NOOR IVORY 3-PC RAW SILK PRET",
              price: firstProd?.price || 14990,
              costPrice: firstProd?.costPrice || 6400,
              image: firstProd?.image || "",
              size: firstProd?.sizes?.[0] || "M",
              colorName: firstProd?.colors?.[0]?.name || "Taupe Brown",
              colorHex: firstProd?.colors?.[0]?.hex || "#8B6F63",
              quantity: 1
            }
          ],
          subtotal: firstProd?.price || 14990,
          shippingFee: 0,
          discountAmount: 0,
          total: firstProd?.price || 14990,
          totalCost: firstProd?.costPrice || 6400,
          grossProfit: (firstProd?.price || 14990) - (firstProd?.costPrice || 6400),
          paymentMethod: "cod",
          paymentStatus: "pending_cod",
          fulfillmentStatus: "processing"
        };
        const summary = await sendOrderEmails(sampleOrder, data.settings);
        res.json({
          ok: summary.customerEmailSent || summary.ownerEmailSent,
          recipient: target,
          ownerEmail: summary.ownerEmail,
          provider: summary.provider,
          error: summary.error,
          summary
        });
        return;
      }
      const payload = buildTestEmail(target, data.settings);
      const result = await deliverEmail({
        to: target,
        replyTo: target,
        subject: payload.subject,
        html: payload.html,
        text: payload.text
      });
      res.json({
        ok: result.sent,
        recipient: target,
        provider: result.provider,
        error: result.error
      });
    })
  );
  app.post(
    "/api/contact",
    asyncHandler(async (req, res) => {
      const now = Date.now();
      const clientKey = getClientKey(req);
      const existing = contactAttempts.get(clientKey);
      if (existing && now - existing.windowStart < LOCKOUT_WINDOW_MS && existing.count >= 10) {
        res.status(429).json({
          error: "Too many inquiries submitted recently. Please wait a few minutes or email us directly."
        });
        return;
      }
      const body = readBodyObject(req);
      const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 120) : "";
      const orderNumber = typeof body.orderNumber === "string" ? body.orderNumber.trim().slice(0, 32) : "";
      const message = typeof body.message === "string" ? body.message.trim().slice(0, 2e3) : "";
      if (name.length < 2) {
        res.status(400).json({ error: "Please enter your full name." });
        return;
      }
      if (!validateNewsletterEmail(email)) {
        res.status(400).json({ error: "Please enter a valid email address so we can reply." });
        return;
      }
      if (message.length < 5) {
        res.status(400).json({ error: "Please enter your message or question." });
        return;
      }
      if (!existing || now - existing.windowStart >= LOCKOUT_WINDOW_MS) {
        contactAttempts.set(clientKey, { count: 1, windowStart: now });
      } else {
        existing.count += 1;
      }
      const data = await readStoreDataAsync();
      const supportEmail = resolveStoreSupportEmail(data.settings);
      const ownerEmail = resolveStoreOwnerEmail(data.settings);
      const inboxTarget = supportEmail || ownerEmail;
      const payload = { name, email, subject, orderNumber, message };
      const ownerMail = buildContactInquiryOwnerEmail(payload, data.settings);
      const customerMail = buildContactInquiryCustomerEmail(payload, data.settings);
      const [ownerRes, customerRes] = await deliverEmailBatch([
        {
          to: inboxTarget,
          replyTo: email,
          subject: ownerMail.subject,
          html: ownerMail.html,
          text: ownerMail.text
        },
        {
          to: email,
          replyTo: inboxTarget,
          subject: customerMail.subject,
          html: customerMail.html,
          text: customerMail.text
        }
      ]);
      res.status(201).json({
        received: true,
        routedTo: inboxTarget,
        ownerEmailSent: ownerRes.sent,
        customerAckSent: customerRes.sent
      });
    })
  );
  app.post(
    "/api/newsletter",
    asyncHandler(async (req, res) => {
      const { email } = readBodyObject(req);
      if (!email || !validateNewsletterEmail(email)) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
      }
      const cleanEmail = email.trim().toLowerCase();
      const data = await readStoreDataAsync();
      const subs = Array.isArray(data.newsletterSubscribers) ? data.newsletterSubscribers : [];
      if (!subs.includes(cleanEmail)) {
        subs.push(cleanEmail);
      }
      data.newsletterSubscribers = subs;
      await writeStoreDataAsync(data);
      let welcomeSent = false;
      if (data.settings.newsletterWelcomeEnabled !== false) {
        const welcomeMail = buildNewsletterWelcomeEmail(cleanEmail, data.settings);
        const delivery = await deliverEmail({
          to: cleanEmail,
          replyTo: resolveStoreSupportEmail(data.settings),
          subject: welcomeMail.subject,
          html: welcomeMail.html,
          text: welcomeMail.text
        });
        welcomeSent = delivery.sent;
      }
      res.status(201).json({ subscribed: true, email: cleanEmail, welcomeSent });
    })
  );
  app.post(
    "/api/products",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const body = readBodyObject(req);
      if (!body.title || !body.title.trim()) {
        res.status(400).json({ error: "Product title is required." });
        return;
      }
      const price = Number(body.price);
      const costPrice = Number(body.costPrice ?? 0);
      if (!Number.isFinite(price) || price <= 0) {
        res.status(400).json({ error: "Valid retail price is required." });
        return;
      }
      const id = `prod_${Date.now()}`;
      const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const { sizes, stockBySize } = sanitizeSizesAndStock(
        body.sizes,
        body.stockBySize,
        ["XS", "S", "M", "L", "XL"],
        {}
      );
      const rawImage = typeof body.image === "string" ? body.image.trim() : "";
      const parsedImage = rawImage ? sanitizeImageUrl(rawImage) : void 0;
      if (rawImage && !parsedImage) {
        res.status(400).json({
          error: "Invalid product image URL. Please upload an image file or enter a valid https:// URL."
        });
        return;
      }
      const safeMainImage = parsedImage || "/src/assets/images/stitched_luxury_pret_1797526561347.jpg";
      const safeGallery = Array.isArray(body.galleryImages) ? body.galleryImages.map((u) => sanitizeImageUrl(u)).filter((u) => Boolean(u)) : void 0;
      const safeColors = sanitizeColors(body.colors) || [
        { name: "Ivory Cream", hex: "#F9F7F3", stock: 25 },
        { name: "Taupe Brown", hex: "#8B6F63", stock: 20 }
      ];
      const safeCare = sanitizeCareInstructions(body.careInstructions) || [
        "Dry clean recommended for silk & zari",
        "Dry flat in shade away from direct sunlight"
      ];
      const safeSizeChart = sanitizeSizeChart(body.sizeChart);
      const newProduct = {
        id,
        slug: `${slug}-${id.slice(-4)}`,
        sku: body.sku?.trim() || `AVR-${Math.floor(1e3 + Math.random() * 9e3)}`,
        title: body.title.trim(),
        subtitle: body.subtitle?.trim() || `WOMEN'S EDITION | WOMEN`,
        category: body.category || "Stitched",
        subCategory: body.subCategory || "3-Piece Stitched",
        gender: "WOMEN",
        collection: body.collection?.trim() || "AVOR Women's Studio",
        price,
        compareAtPrice: body.compareAtPrice && Number(body.compareAtPrice) > price ? Number(body.compareAtPrice) : void 0,
        costPrice: Number.isFinite(costPrice) && costPrice >= 0 ? costPrice : 0,
        description: body.description?.trim() || "Crafted in fine natural silk, Swiss lawn, and breathable chiffon for women's contemporary couture.",
        fabric: body.fabric?.trim() || "100% Pure Raw Silk",
        fit: body.fit?.trim() || "Tailored Contemporary Fit",
        modelInfo: body.modelInfo?.trim() || `Model is 5'7" wearing size S`,
        careInstructions: safeCare,
        sizes,
        colors: safeColors,
        stockBySize,
        sizeChart: safeSizeChart && safeSizeChart.length > 0 ? safeSizeChart : void 0,
        sizeChartNote: body.sizeChartNote?.trim() || void 0,
        image: safeMainImage,
        galleryImages: safeGallery && safeGallery.length > 0 ? safeGallery : void 0,
        badgeText: body.badgeText?.trim() || void 0,
        featured: body.featured ?? true,
        active: body.active ?? true,
        dropshipperId: body.dropshipperId,
        supplierName: body.supplierName?.trim() || "AVOR Atelier Direct",
        supplierSku: body.supplierSku?.trim() || void 0,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      data.products.unshift(newProduct);
      await writeStoreDataAsync(data);
      res.status(201).json(newProduct);
    })
  );
  app.patch(
    "/api/products/:id",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const index = data.products.findIndex((p) => p.id === req.params.id);
      if (index === -1) {
        res.status(404).json({ error: "Product not found." });
        return;
      }
      const patch = readBodyObject(req);
      const current = data.products[index];
      const rawPatchImage = typeof patch.image === "string" ? patch.image.trim() : "";
      const parsedPatchImage = rawPatchImage ? sanitizeImageUrl(rawPatchImage) : void 0;
      if (patch.image !== void 0 && rawPatchImage && !parsedPatchImage) {
        res.status(400).json({
          error: "Invalid product image URL. Please upload an image file or enter a valid https:// URL."
        });
        return;
      }
      const safeImage = patch.image !== void 0 ? parsedPatchImage || current.image : current.image;
      const safeGallery = patch.galleryImages !== void 0 ? Array.isArray(patch.galleryImages) ? patch.galleryImages.map((u) => sanitizeImageUrl(u)).filter((u) => Boolean(u)) : current.galleryImages : current.galleryImages;
      const { sizes, stockBySize } = patch.sizes !== void 0 || patch.stockBySize !== void 0 ? sanitizeSizesAndStock(
        patch.sizes ?? current.sizes,
        patch.stockBySize ?? current.stockBySize,
        current.sizes,
        current.stockBySize
      ) : { sizes: current.sizes, stockBySize: current.stockBySize };
      const safeColors = patch.colors !== void 0 ? sanitizeColors(patch.colors) || current.colors : current.colors;
      const safeCare = patch.careInstructions !== void 0 ? sanitizeCareInstructions(patch.careInstructions) || current.careInstructions : current.careInstructions;
      const safeSizeChart = patch.sizeChart !== void 0 ? sanitizeSizeChart(patch.sizeChart) : current.sizeChart;
      const updated = {
        ...current,
        ...patch,
        title: patch.title !== void 0 ? patch.title.trim() || current.title : current.title,
        subtitle: patch.subtitle !== void 0 ? patch.subtitle.trim() : current.subtitle,
        sku: patch.sku !== void 0 ? patch.sku.trim() || current.sku : current.sku,
        collection: patch.collection !== void 0 ? patch.collection.trim() : current.collection,
        description: patch.description !== void 0 ? patch.description.trim() : current.description,
        fabric: patch.fabric !== void 0 ? patch.fabric.trim() : current.fabric,
        fit: patch.fit !== void 0 ? patch.fit.trim() : current.fit,
        modelInfo: patch.modelInfo !== void 0 ? patch.modelInfo.trim() : current.modelInfo,
        supplierName: patch.supplierName !== void 0 ? patch.supplierName.trim() : current.supplierName,
        supplierSku: patch.supplierSku !== void 0 ? patch.supplierSku.trim() || void 0 : current.supplierSku,
        badgeText: patch.badgeText !== void 0 ? patch.badgeText.trim() || void 0 : current.badgeText,
        sizes,
        stockBySize,
        colors: safeColors,
        careInstructions: safeCare,
        sizeChart: safeSizeChart && safeSizeChart.length > 0 ? safeSizeChart : void 0,
        sizeChartNote: patch.sizeChartNote !== void 0 ? patch.sizeChartNote.trim() || void 0 : current.sizeChartNote,
        image: safeImage,
        galleryImages: safeGallery && safeGallery.length > 0 ? safeGallery : void 0,
        price: patch.price !== void 0 ? Number(patch.price) : current.price,
        costPrice: patch.costPrice !== void 0 ? Number(patch.costPrice) : current.costPrice,
        compareAtPrice: patch.compareAtPrice !== void 0 ? patch.compareAtPrice && Number(patch.compareAtPrice) > 0 ? Number(patch.compareAtPrice) : void 0 : current.compareAtPrice
      };
      const previousProductMediaUrls = [
        current.image,
        ...current.galleryImages || []
      ];
      data.products[index] = updated;
      await writeStoreDataAsync(data);
      await cleanupReplacedUploadsAsync(previousProductMediaUrls, data.settings, data.products);
      res.json(updated);
    })
  );
  app.delete(
    "/api/products/:id",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const target = data.products.find((p) => p.id === req.params.id);
      if (!target) {
        res.status(404).json({ error: "Product not found." });
        return;
      }
      const previousProductMediaUrls = [
        target.image,
        ...target.galleryImages || []
      ];
      data.products = data.products.filter((p) => p.id !== req.params.id);
      await writeStoreDataAsync(data);
      await cleanupReplacedUploadsAsync(previousProductMediaUrls, data.settings, data.products);
      res.json({ deleted: true, id: req.params.id });
    })
  );
  app.patch(
    "/api/dropshippers/:id",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const idx = data.dropshippers.findIndex((d) => d.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: "Dropshipper provider not found." });
        return;
      }
      const { status, apiKey, markupPercent, autoSyncInventory, syncNow } = readBodyObject(req);
      const current = data.dropshippers[idx];
      const maskedKey = apiKey && apiKey.trim().length > 0 ? `${apiKey.trim().slice(0, 6)}\u2022\u2022\u2022\u2022\u2022\u2022${apiKey.trim().slice(-4)}` : current.apiKeyMasked || (status === "connected" ? `key_live_\u2022\u2022\u2022\u2022\u2022\u2022${current.id.slice(-4)}` : "");
      data.dropshippers[idx] = {
        ...current,
        status: status ?? current.status,
        apiKeyMasked: status === "disconnected" ? "" : maskedKey,
        markupPercent: markupPercent !== void 0 ? Number(markupPercent) : current.markupPercent,
        autoSyncInventory: autoSyncInventory ?? current.autoSyncInventory,
        lastSyncedAt: status === "connected" || syncNow ? (/* @__PURE__ */ new Date()).toISOString() : current.lastSyncedAt
      };
      await writeStoreDataAsync(data);
      res.json(data.dropshippers[idx]);
    })
  );
  app.post(
    "/api/dropshippers",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const { name, region, specialty, apiEndpoint, apiKey, markupPercent, shippingDays } = readBodyObject(req);
      if (!name?.trim()) {
        res.status(400).json({ error: "Supplier name is required." });
        return;
      }
      const id = `ds_${Date.now()}`;
      const newProvider = {
        id,
        name: name.trim(),
        region: region?.trim() || "Global Supplier Network",
        specialty: specialty?.trim() || "Apparel & Accessories",
        status: "connected",
        apiEndpoint: sanitizeHttpUrl(apiEndpoint),
        apiKeyMasked: apiKey?.trim() ? `${apiKey.trim().slice(0, 5)}\u2022\u2022\u2022\u2022\u2022\u2022${apiKey.trim().slice(-3)}` : `sup_live_\u2022\u2022\u2022\u2022\u2022\u2022${id.slice(-4)}`,
        markupPercent: Number(markupPercent) || 130,
        autoSyncInventory: true,
        shippingDays: shippingDays?.trim() || "4\u20137 Business Days",
        lastSyncedAt: (/* @__PURE__ */ new Date()).toISOString(),
        catalogFeed: [
          {
            supplierSku: `SUP-${Math.floor(100 + Math.random() * 899)}`,
            title: `${name.trim()} Signature 3-Pc Embroidered Pret`,
            category: "Stitched",
            subCategory: "3-Piece Stitched",
            gender: "WOMEN",
            collection: "Supplier Capsule",
            supplierCost: 3400,
            suggestedRetail: applyMarkupRule(
              3400,
              Number(markupPercent) || 130,
              data.settings.currencyCode
            ),
            fabric: "100% Breathable Silk Lawn",
            fit: "Tailored Stitched Suit",
            sizes: ["XS", "S", "M", "L"],
            colors: [
              { name: "Ivory Cream", hex: "#F9F7F3", stock: 30 },
              { name: "Blush Pink", hex: "#D9A7A7", stock: 22 }
            ],
            image: "/src/assets/images/stitched_luxury_pret_1797526561347.jpg",
            stockAvailable: 52
          }
        ]
      };
      data.dropshippers.push(newProvider);
      await writeStoreDataAsync(data);
      res.status(201).json(newProvider);
    })
  );
  app.post(
    "/api/dropshippers/:id/import",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const provider = data.dropshippers.find((d) => d.id === req.params.id);
      if (!provider) {
        res.status(404).json({ error: "Dropshipper not found." });
        return;
      }
      if (provider.status !== "connected") {
        res.status(400).json({ error: "Connect this dropshipper before importing products." });
        return;
      }
      const { supplierSku, customRetailPrice } = readBodyObject(req);
      const item = provider.catalogFeed.find(
        (c) => c.supplierSku === supplierSku
      );
      if (!item) {
        res.status(404).json({ error: "Supplier SKU not found in feed." });
        return;
      }
      const existing = data.products.find((p) => p.supplierSku === supplierSku);
      if (existing) {
        res.status(409).json({ error: "This supplier SKU is already imported in your catalog." });
        return;
      }
      const retailPrice = customRetailPrice && Number(customRetailPrice) > 0 ? Number(customRetailPrice) : applyMarkupRule(item.supplierCost, provider.markupPercent, data.settings.currencyCode);
      const stockBySize = {};
      for (const s of item.sizes) {
        stockBySize[s] = Math.max(4, Math.floor(item.stockAvailable / item.sizes.length));
      }
      const importedProduct = {
        id: `prod_${Date.now()}`,
        slug: `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`,
        sku: `AVR-${item.supplierSku}`,
        title: item.title,
        subtitle: `${item.fit.toUpperCase()} | WOMEN`,
        category: item.category,
        subCategory: item.subCategory || "3-Piece Stitched",
        gender: "WOMEN",
        collection: item.collection,
        price: retailPrice,
        compareAtPrice: Math.round(retailPrice * 1.2),
        costPrice: item.supplierCost,
        description: `Curated women's ensemble fulfilled directly via ${provider.name} (${provider.shippingDays}). Crafted in ${item.fabric.toLowerCase()} with ${item.fit.toLowerCase()}.`,
        fabric: item.fabric,
        fit: item.fit,
        modelInfo: "AVOR Women's Boutique Silhouette",
        careInstructions: ["Dry clean or cold hand wash with mild detergent", "Dry in shade"],
        sizes: item.sizes,
        colors: item.colors,
        stockBySize,
        sizeChartNote: "AVOR Women's sizing & fabric specifications",
        sizeChart: item.sizes.map(
          (s) => s.toUpperCase().includes("UNSTITCHED") ? { size: s, shirtCut: "3.0m Shirt", trouserCut: "2.5m Trouser", dupattaCut: "2.5m Dupatta" } : {
            size: s,
            chest: s === "XS" ? '36"' : s === "S" ? '38"' : s === "M" ? '40"' : s === "L" ? '43"' : '46"',
            length: s === "XS" ? '40.0"' : s === "S" ? '41.0"' : s === "M" ? '42.0"' : s === "L" ? '43.0"' : '44.0"'
          }
        ),
        image: item.image,
        badgeText: "New Import",
        featured: true,
        active: true,
        dropshipperId: provider.id,
        supplierName: provider.name,
        supplierSku: item.supplierSku,
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      data.products.unshift(importedProduct);
      await writeStoreDataAsync(data);
      res.status(201).json(importedProduct);
    })
  );
  app.post(
    "/api/dropshippers/:id/feed",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const provider = data.dropshippers.find((d) => d.id === req.params.id);
      if (!provider) {
        res.status(404).json({ error: "Marketplace or dropshipper provider not found." });
        return;
      }
      const body = readBodyObject(req);
      const title = (body.title || "").trim().toUpperCase();
      const supplierCost = Number(body.supplierCost);
      if (!title || !Number.isFinite(supplierCost) || supplierCost <= 0) {
        res.status(400).json({ error: "Product title and valid wholesale/supplier cost are required." });
        return;
      }
      const skuBase = (body.supplierSku || `${provider.id.replace("ds_", "").toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`).trim().toUpperCase();
      const cleanImage = sanitizeImageUrl(body.image) || "/src/assets/images/stitched_luxury_pret_1797526561347.jpg";
      const feedItem = {
        supplierSku: skuBase,
        title,
        category: body.category || "Stitched",
        subCategory: body.subCategory || "3-Piece Stitched",
        gender: "WOMEN",
        collection: provider.name.split(" ")[0] + " Sync",
        supplierCost,
        suggestedRetail: applyMarkupRule(supplierCost, provider.markupPercent, data.settings.currencyCode),
        fabric: (body.fabric || "100% Pure Raw Silk").trim(),
        fit: (body.fit || "Tailored Contemporary Fit").trim(),
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name: "Ivory Cream", hex: "#F9F7F3", stock: 30 },
          { name: "Taupe Brown", hex: "#8B6F63", stock: 25 }
        ],
        image: cleanImage,
        stockAvailable: 55
      };
      provider.catalogFeed.unshift(feedItem);
      provider.lastSyncedAt = (/* @__PURE__ */ new Date()).toISOString();
      await writeStoreDataAsync(data);
      res.status(201).json({ provider, item: feedItem });
    })
  );
  app.post(
    "/api/orders",
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const { customer, items, promoCode, paymentMethod, paymentReference } = readBodyObject(req);
      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: "Your shopping bag is empty." });
        return;
      }
      if (!customer || typeof customer !== "object") {
        res.status(400).json({ error: "Please complete all required shipping fields." });
        return;
      }
      const sanitizedCustomer = {
        fullName: (customer.fullName || "").trim(),
        email: (customer.email || "").trim().toLowerCase(),
        phone: (customer.phone || "").trim(),
        address: (customer.address || "").trim(),
        city: (customer.city || "").trim(),
        postalCode: (customer.postalCode || "").trim(),
        country: (customer.country || "Pakistan").trim()
      };
      const validationErrors = validateCheckoutForm(sanitizedCustomer);
      if (Object.keys(validationErrors).length > 0) {
        res.status(400).json({
          error: "Please complete all required shipping fields.",
          validationErrors
        });
        return;
      }
      const authoritativeItems = [];
      for (const clientItem of items) {
        const serverProd = data.products.find((p) => p.id === clientItem.productId && p.active);
        if (!serverProd) {
          res.status(400).json({ error: "One or more items in your bag are no longer available." });
          return;
        }
        const qty = Math.floor(Number(clientItem.quantity));
        if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
          res.status(400).json({ error: "Invalid item quantity." });
          return;
        }
        authoritativeItems.push({
          ...clientItem,
          quantity: qty,
          price: serverProd.price,
          costPrice: serverProd.costPrice,
          title: serverProd.title,
          sku: serverProd.sku,
          image: serverProd.image,
          supplierName: serverProd.supplierName
        });
      }
      const totals = calculateCartTotals(authoritativeItems, data.settings, promoCode);
      const hasDropshippedItem = authoritativeItems.some((i) => {
        const p = data.products.find((prod) => prod.id === i.productId);
        return Boolean(p?.dropshipperId);
      });
      const existingMaxNum = data.orders.reduce((max, o) => {
        const m = /^AVR-(\d{4})$/.exec(o.orderNumber || "");
        return m ? Math.max(max, Number(m[1])) : max;
      }, 1042);
      const nextOrderNumber = isEphemeral && !hasCloudKvConfigured() ? `AVR-${String(Date.now()).slice(-4)}${crypto.randomInt(10, 99)}` : `AVR-${existingMaxNum + 1}`;
      if (paymentMethod === "card" || paymentMethod === "wallet") {
        res.status(400).json({
          error: "Card and wallet payments are disabled. Please select Cash on Delivery (COD) or Direct Bank Transfer (IBAN / Raast)."
        });
        return;
      }
      const allowedMethod = paymentMethod === "bank_transfer" ? "bank_transfer" : "cod";
      const derivedPaymentStatus = allowedMethod === "bank_transfer" ? "pending_transfer" : "pending_cod";
      const cleanRef = typeof paymentReference === "string" && paymentReference.trim() ? paymentReference.trim().slice(0, 80) : void 0;
      const newOrder = {
        id: `ord_${Date.now()}_${crypto.randomInt(100, 999)}`,
        orderNumber: nextOrderNumber,
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        customer: sanitizedCustomer,
        items: authoritativeItems,
        subtotal: totals.subtotal,
        shippingFee: totals.shippingFee,
        discountCode: totals.discountApplied ? promoCode?.trim().toUpperCase() : void 0,
        discountAmount: totals.discountAmount,
        total: totals.total,
        totalCost: totals.totalCost,
        grossProfit: totals.grossProfit,
        paymentMethod: allowedMethod,
        paymentStatus: derivedPaymentStatus,
        paymentReference: cleanRef,
        fulfillmentStatus: hasDropshippedItem ? "sent_to_dropshipper" : "processing"
      };
      for (const item of authoritativeItems) {
        const prod = data.products.find((p) => p.id === item.productId);
        if (prod && prod.stockBySize[item.size] !== void 0) {
          prod.stockBySize[item.size] = Math.max(0, prod.stockBySize[item.size] - item.quantity);
        }
      }
      data.orders.unshift(newOrder);
      await writeStoreDataAsync(data);
      const emailDelivery = await sendOrderEmails(newOrder, data.settings);
      newOrder.emailDelivery = emailDelivery;
      await writeStoreDataAsync(data);
      res.status(201).json(newOrder);
    })
  );
  app.post(
    "/api/owner/orders/:id/resend-email",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const order = data.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: "Order not found." });
        return;
      }
      const emailDelivery = await sendOrderEmails(order, data.settings);
      order.emailDelivery = emailDelivery;
      await writeStoreDataAsync(data);
      res.json({ order, emailDelivery });
    })
  );
  app.patch(
    "/api/orders/:id",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const order = data.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: "Order not found." });
        return;
      }
      const { fulfillmentStatus, paymentStatus } = readBodyObject(req);
      if (fulfillmentStatus) order.fulfillmentStatus = fulfillmentStatus;
      if (paymentStatus === "paid" || paymentStatus === "pending_cod" || paymentStatus === "pending_transfer") {
        order.paymentStatus = paymentStatus;
      }
      await writeStoreDataAsync(data);
      res.json(order);
    })
  );
  app.use((err, _req, res, next) => {
    console.error("[AVOR API Error]", err instanceof Error ? err.message : err);
    if (err && typeof err === "object" && "type" in err) {
      const errType = err.type;
      if (errType === "entity.parse.failed") {
        res.status(400).json({ error: "Malformed JSON request payload." });
        return;
      }
      if (errType === "entity.too.large") {
        res.status(413).json({ error: "Image must be 100 MB or smaller." });
        return;
      }
    }
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(500).json({ error: "Internal server error." });
  });
  return app;
}

// server/vercelEntry.ts
var cachedApp = null;
function getApp() {
  if (!cachedApp) {
    cachedApp = createApiApp();
  }
  return cachedApp;
}
function handler(req, res) {
  try {
    const app = getApp();
    app(req, res);
  } catch (err) {
    console.error("[AVOR Vercel Handler Error]", err);
    if (!res.headersSent) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "AVOR API execution failed."
      });
    }
  }
}
var vercelEntry_default = handler;
export {
  vercelEntry_default as default,
  handler
};
