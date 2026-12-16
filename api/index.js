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
var DEFAULT_SETTINGS = {
  storeName: "AVOR",
  announcementEnabled: true,
  announcementText: "All-Pakistan Express & COD (150+ Cities) \xB7 Complimentary Shipping Above Rs. 10,000 \xB7 Code AVOR10",
  currencyCode: "PKR",
  currencySymbol: "Rs. ",
  freeShippingThreshold: 1e4,
  standardShippingRate: 350,
  codEnabled: true,
  promoCode: "AVOR10",
  promoDiscountPercent: 10,
  heroEyebrow: "Autumn / Winter 2026",
  heroTitle: "Artisanal Tailoring",
  heroSubtitle: "Contemporary silhouettes crafted in combed cotton, merino wool, and raw indigo denim.",
  heroCtaLabel: "SHOP NOW",
  accentColor: "#104934",
  ownerEmail: "avorclo252@gmail.com",
  supportEmail: "avorclo252@gmail.com",
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  heroSlides: [
    {
      id: "slide_1",
      title: "Artisanal Tailoring",
      subtitle: "Contemporary silhouettes crafted in combed cotton, merino wool, and raw indigo denim.",
      ctaLabel: "SHOP NOW",
      image: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      targetFilter: "All"
    },
    {
      id: "slide_2",
      title: "The Winter Knitwear Edit",
      subtitle: "Fine-gauge merino wool & architectural outerwear.",
      ctaLabel: "SHOP NOW",
      image: "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      targetFilter: "Sweaters"
    }
  ],
  categoryStripItems: [
    {
      label: "Men's Collection",
      subCategory: "Polos",
      targetCategory: "Men",
      image: "/src/assets/images/product_polo_emerald_1796288216364.jpg"
    },
    {
      label: "Women's Collection",
      subCategory: "Sweaters",
      targetCategory: "Women",
      image: "/src/assets/images/product_knit_sweater_1796288219661.jpg"
    },
    {
      label: "New Arrivals",
      subCategory: "Shirts",
      targetCategory: "New Arrivals",
      image: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
    },
    {
      label: "Casual Wear",
      subCategory: "Sweatshirts & Hoodies",
      image: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg"
    },
    {
      label: "Winter Collection",
      subCategory: "Outerwear",
      image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg"
    },
    {
      label: "Accessories",
      subCategory: "Accessories",
      targetCategory: "Accessories",
      image: "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg"
    }
  ],
  sectionImages: {
    focusBanner: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
    denimBanner: "/src/assets/images/product_denim_cargo_1796288218944.jpg",
    moodBasics: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
    moodKnits: "/src/assets/images/product_knit_sweater_1796288219661.jpg",
    footwearBanner: "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
    promoBannerBg: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
    womenSplit: "/src/assets/images/denim_balloon_vintage_1796292611470.jpg",
    juniorsSplit: "/src/assets/images/product_polo_emerald_1796288216364.jpg"
  },
  promoBanner: {
    enabled: true,
    headline: "NEW STYLES AT SPECIAL PRICES",
    subheadline: "FLAT 50% & 30% OFF",
    badgeText: "LIMITED SEASONAL MARKDOWN"
  },
  sectionTitles: {
    categoriesInFocus: "Categories in Focus",
    denimDrop: "New Denim Drop",
    denimSubtitle: "New fits and fresh washes to switch up your rotation.",
    shopTheMood: "Shop The Mood",
    footwear: "Footwear",
    mustHaves: "Must-Haves",
    community: "COMMUNITY"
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
    id: "prod_jacket_03",
    slug: "suede-overlay-jacket",
    sku: "AVR-OW-301",
    title: "SUEDE OVERLAY JACKET",
    subtitle: "RELAXED FIT | MEN",
    category: "Men",
    subCategory: "Outerwear",
    gender: "MEN",
    collection: "Artisanal Outerwear",
    price: 21990,
    compareAtPrice: 24990,
    costPrice: 9400,
    description: "Cut in a clean boxy silhouette with tonal suede shoulder overlays, matte gunmetal hardware, and satin cupro lining for transitional weather.",
    fabric: "65% Virgin Wool Melton, 35% Brushed Micro-Suede Trim",
    fit: `Relaxed Fit \xB7 Model is 6'1" wearing size M`,
    modelInfo: "Model height 186cm / Chest 98cm / Wears Size M",
    careInstructions: [
      "Specialist dry clean only",
      "Brush suede panels gently with soft garment brush",
      "Store on wide-shouldered wooden hanger"
    ],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 18 },
      { name: "Forest Emerald", hex: "#104934", stock: 12 }
    ],
    stockBySize: { XS: 0, S: 7, M: 11, L: 8, XL: 4 },
    sizeChartNote: "Garment flat measurements in inches (relaxed boxy cut)",
    sizeChart: [
      { size: "S", chest: '42"', length: '26.5"', shoulder: '19.0"', sleeve: '24.5"' },
      { size: "M", chest: '44"', length: '27.5"', shoulder: '19.8"', sleeve: '25.0"' },
      { size: "L", chest: '46"', length: '28.5"', shoulder: '20.5"', sleeve: '25.5"' },
      { size: "XL", chest: '49"', length: '29.5"', shoulder: '21.5"', sleeve: '26.2"' }
    ],
    image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
    galleryImages: [
      "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg"
    ],
    badgeText: "In Focus",
    featured: true,
    active: true,
    supplierName: "Spocket EU Atelier",
    dropshipperId: "ds_spocket",
    supplierSku: "SPK-BLZ-908",
    createdAt: "2026-11-22T10:00:00.000Z"
  },
  {
    id: "prod_overshirt_06",
    slug: "textured-wool-shacket",
    sku: "AVR-OW-601",
    title: "TEXTURED WOOL SHACKET",
    subtitle: "RELAXED FIT | MEN",
    category: "Men",
    subCategory: "Outerwear",
    gender: "MEN",
    collection: "Court Heritage",
    price: 10990,
    compareAtPrice: 12990,
    costPrice: 4300,
    description: "Structured day-to-evening overshirt featuring dual bellowed chest pockets, horn-finish matte buttons, and crisp topstitching.",
    fabric: "70% Brushed Cotton Twill, 30% Carded Wool",
    fit: "Relaxed Layering Fit \xB7 Easy over knits",
    modelInfo: "Model height 180cm / Wears Size M",
    careInstructions: [
      "Dry clean or cold delicate hand wash",
      "Steam press on medium wool setting"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 21 },
      { name: "Forest Emerald", hex: "#104934", stock: 17 }
    ],
    stockBySize: { XS: 6, S: 10, M: 12, L: 6, XL: 4 },
    sizeChartNote: "Garment flat measurements in inches",
    sizeChart: [
      { size: "XS", chest: '39"', length: '27.0"', shoulder: '17.8"', sleeve: '24.0"' },
      { size: "S", chest: '41"', length: '28.0"', shoulder: '18.5"', sleeve: '24.5"' },
      { size: "M", chest: '43"', length: '29.0"', shoulder: '19.3"', sleeve: '25.2"' },
      { size: "L", chest: '45"', length: '30.0"', shoulder: '20.0"', sleeve: '25.8"' },
      { size: "XL", chest: '48"', length: '31.0"', shoulder: '21.0"', sleeve: '26.5"' }
    ],
    image: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
    galleryImages: [
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
      "/src/assets/images/product_polo_emerald_1796288216364.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-26T10:00:00.000Z"
  },
  {
    id: "prod_jacket_faux_07",
    slug: "faux-fur-collared-bomber",
    sku: "AVR-OW-318",
    title: "FAUX-FUR COLLARED BOMBER",
    subtitle: "RELAXED FIT | WOMEN",
    category: "Women",
    subCategory: "Outerwear",
    gender: "WOMEN",
    collection: "Winter Tailoring",
    price: 16990,
    compareAtPrice: 19990,
    costPrice: 6900,
    description: "Cropped architectural flight jacket with detachable plush collar, dropped sleeves, and storm-flap front closure.",
    fabric: "100% Brushed Matte Twill Shell \xB7 Quilted Lining",
    fit: "Relaxed Cropped Fit \xB7 True to size",
    modelInfo: "Model height 174cm / Wears Size S",
    careInstructions: [
      "Spot clean or dry clean only",
      "Remove collar before steaming"
    ],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 16 },
      { name: "Pure White", hex: "#FFFFFF", stock: 10 }
    ],
    stockBySize: { XS: 6, S: 9, M: 8, L: 5, XL: 0 },
    sizeChartNote: "Cropped outerwear measurements in inches",
    sizeChart: [
      { size: "XS", chest: '38"', length: '21.5"', shoulder: '17.0"', sleeve: '23.0"' },
      { size: "S", chest: '40"', length: '22.2"', shoulder: '17.8"', sleeve: '23.5"' },
      { size: "M", chest: '42"', length: '23.0"', shoulder: '18.5"', sleeve: '24.0"' },
      { size: "L", chest: '44.5"', length: '24.0"', shoulder: '19.3"', sleeve: '24.5"' }
    ],
    image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
    galleryImages: [
      "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
      "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/denim_balloon_vintage_1796292611470.jpg"
    ],
    badgeText: "New",
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-27T10:00:00.000Z"
  },
  {
    id: "prod_hoodie_02",
    slug: "heavyweight-boxy-fleece-hoodie",
    sku: "AVR-HD-209",
    title: "HEAVYWEIGHT BOXY FLEECE HOODIE",
    subtitle: "BOXY FIT | UNISEX",
    category: "New Arrivals",
    subCategory: "Sweatshirts & Hoodies",
    gender: "UNISEX",
    collection: "Monolith Street",
    price: 7490,
    compareAtPrice: 8990,
    costPrice: 2950,
    description: "Engineered for structure and warmth with 480gsm enzyme-washed brushed fleece. Features a double-lined architectural hood without metal aglets.",
    fabric: "85% Organic Ring-Spun Cotton, 15% Recycled Poly Fleece (480 GSM)",
    fit: "Boxy Oversized Fit \xB7 Drop Shoulder",
    modelInfo: "Model height 183cm / Chest 94cm / Wears Size L",
    careInstructions: [
      "Cold gentle wash with mild detergent",
      "Dry flat on towel to preserve boxy shoulder shape"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 40 },
      { name: "Forest Emerald", hex: "#104934", stock: 22 },
      { name: "Pure White", hex: "#FFFFFF", stock: 15 }
    ],
    stockBySize: { XS: 6, S: 18, M: 22, L: 20, XL: 11 },
    sizeChartNote: "Unisex boxy drop-shoulder measurements in inches",
    sizeChart: [
      { size: "XS", chest: '42"', length: '25.5"', shoulder: '20.5"', sleeve: '22.5"' },
      { size: "S", chest: '44"', length: '26.5"', shoulder: '21.5"', sleeve: '23.0"' },
      { size: "M", chest: '46"', length: '27.5"', shoulder: '22.5"', sleeve: '23.8"' },
      { size: "L", chest: '48"', length: '28.5"', shoulder: '23.5"', sleeve: '24.5"' },
      { size: "XL", chest: '51"', length: '29.5"', shoulder: '24.5"', sleeve: '25.2"' }
    ],
    image: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
    galleryImages: [
      "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
      "/src/assets/images/product_denim_cargo_1796288218944.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg"
    ],
    badgeText: "Best Seller",
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-20T10:00:00.000Z"
  },
  {
    id: "prod_knit_05",
    slug: "merino-ribbed-crewneck-knit",
    sku: "AVR-KN-518",
    title: "MERINO RIBBED CREWNECK KNIT",
    subtitle: "RELAXED FIT | WOMEN",
    category: "Women",
    subCategory: "Sweaters",
    gender: "WOMEN",
    collection: "Atelier Knitwear",
    price: 8990,
    compareAtPrice: 10990,
    costPrice: 3650,
    description: "Ultra-soft fine-gauge merino wool crewneck designed for effortless layering across seasons with saddle shoulders.",
    fabric: "100% Extra-Fine Australian Merino Wool (12-Gauge Knit)",
    fit: "Relaxed Tailored Fit \xB7 Architectural drape",
    modelInfo: "Model height 175cm / Bust 84cm / Wears Size S",
    careInstructions: [
      "Hand wash cold with wool detergent",
      "Dry flat away from heat"
    ],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Optic White", hex: "#FFFFFF", stock: 24 },
      { name: "Forest Emerald", hex: "#104934", stock: 18 },
      { name: "Jet Black", hex: "#000000", stock: 12 }
    ],
    stockBySize: { XS: 10, S: 16, M: 18, L: 10, XL: 0 },
    sizeChartNote: "Knitwear flat measurements in inches (natural stretch)",
    sizeChart: [
      { size: "XS", chest: '37"', length: '24.0"', shoulder: '16.5"', sleeve: '23.0"' },
      { size: "S", chest: '39"', length: '24.8"', shoulder: '17.2"', sleeve: '23.5"' },
      { size: "M", chest: '41"', length: '25.6"', shoulder: '18.0"', sleeve: '24.0"' },
      { size: "L", chest: '43.5"', length: '26.5"', shoulder: '18.8"', sleeve: '24.6"' }
    ],
    image: "/src/assets/images/product_knit_sweater_1796288219661.jpg",
    galleryImages: [
      "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      "/src/assets/images/denim_balloon_vintage_1796292611470.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg"
    ],
    badgeText: "New Season",
    featured: true,
    active: true,
    supplierName: "Spocket EU Atelier",
    dropshipperId: "ds_spocket",
    supplierSku: "SPK-MRN-412",
    createdAt: "2026-11-25T10:00:00.000Z"
  },
  {
    id: "prod_polo_01",
    slug: "heritage-pique-knit-polo",
    sku: "AVR-PL-104",
    title: "HERITAGE PIQU\xC9 KNIT POLO",
    subtitle: "TAILORED FIT | MEN",
    category: "Men",
    subCategory: "Polos",
    gender: "MEN",
    collection: "Court Heritage",
    price: 5490,
    compareAtPrice: 6990,
    costPrice: 2150,
    description: "Cut in a crisp structured silhouette from breathable 240gsm double-knit petit piqu\xE9 cotton. Finished with mother-of-pearl two-hole buttons.",
    fabric: "100% Combed Long-Staple Egyptian Cotton (240 GSM)",
    fit: `Tailored Regular Fit \xB7 Model is 6'1" wearing size M`,
    modelInfo: "Model height 185cm / Chest 96cm / Wears Size M",
    careInstructions: [
      "Machine wash cold (30\xB0C) on gentle cycle",
      "Reshape while damp and dry flat"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Forest Emerald", hex: "#104934", stock: 34 },
      { name: "Jet Black", hex: "#000000", stock: 26 },
      { name: "Pure White", hex: "#FFFFFF", stock: 19 }
    ],
    stockBySize: { XS: 8, S: 16, M: 24, L: 18, XL: 13 },
    sizeChartNote: "Tailored piqu\xE9 shirt measurements in inches",
    sizeChart: [
      { size: "XS", chest: '37"', length: '26.5"', shoulder: '16.8"' },
      { size: "S", chest: '39"', length: '27.5"', shoulder: '17.5"' },
      { size: "M", chest: '41"', length: '28.5"', shoulder: '18.3"' },
      { size: "L", chest: '43.5"', length: '29.5"', shoulder: '19.1"' },
      { size: "XL", chest: '46"', length: '30.5"', shoulder: '20.0"' }
    ],
    image: "/src/assets/images/product_polo_emerald_1796288216364.jpg",
    galleryImages: [
      "/src/assets/images/product_polo_emerald_1796288216364.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg"
    ],
    badgeText: "Signature Drop",
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-18T10:00:00.000Z"
  },
  {
    id: "prod_denim_04",
    slug: "baggy-fit-utility-jeans",
    sku: "AVR-DN-405",
    title: "BAGGY FIT JEANS",
    subtitle: "BAGGY FIT | MEN",
    category: "New Arrivals",
    subCategory: "Denim",
    gender: "MEN",
    collection: "New Denim Drop",
    price: 6990,
    compareAtPrice: 8490,
    costPrice: 2800,
    description: "Relaxed baggy-leg denim cut from 13.5oz indigo twill with enzyme stone-wash fading, reinforced carpenter stitching, and steel tack buttons.",
    fabric: "100% Rope-Dyed Indigo Cotton Denim (13.5 oz)",
    fit: "Baggy Fit \xB7 Mid-rise waist",
    modelInfo: 'Model height 182cm / Waist 31" / Wears Size M (32)',
    careInstructions: [
      "Wash cold sparingly inside out",
      "Hang dry in shade to retain indigo depth"
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Vintage Indigo", hex: "#284566", stock: 29 },
      { name: "Jet Black", hex: "#000000", stock: 16 }
    ],
    stockBySize: { XS: 5, S: 11, M: 14, L: 9, XL: 6 },
    sizeChartNote: "Denim waist & outseam measurements in inches",
    sizeChart: [
      { size: "XS", waist: '28"', length: '40.5"' },
      { size: "S", waist: '30"', length: '41.0"' },
      { size: "M", waist: '32"', length: '41.5"' },
      { size: "L", waist: '34"', length: '42.0"' },
      { size: "XL", waist: '36"', length: '42.5"' }
    ],
    image: "/src/assets/images/product_denim_cargo_1796288218944.jpg",
    galleryImages: [
      "/src/assets/images/product_denim_cargo_1796288218944.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-24T10:00:00.000Z"
  },
  {
    id: "prod_denim_straight",
    slug: "straight-fit-vintage-jeans",
    sku: "AVR-DN-412",
    title: "STRAIGHT FIT JEANS",
    subtitle: "STRAIGHT FIT | MEN",
    category: "Men",
    subCategory: "Denim",
    gender: "MEN",
    collection: "New Denim Drop",
    price: 6990,
    costPrice: 2700,
    description: "Classic straight-cut rigid denim washed down to an authentic mid-blue patina with tonal five-pocket rivets.",
    fabric: "100% Ring-Spun Rigid Cotton Denim (13 oz)",
    fit: "Straight Fit \xB7 Regular Rise",
    modelInfo: "Model height 184cm / Wears Size 32",
    careInstructions: ["Wash inside out cold", "Line dry"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Mid Stone Blue", hex: "#4B6B8A", stock: 22 },
      { name: "Deep Indigo", hex: "#1F3047", stock: 18 },
      { name: "Jet Black", hex: "#000000", stock: 14 }
    ],
    stockBySize: { XS: 0, S: 10, M: 16, L: 14, XL: 8 },
    sizeChartNote: "Denim waist & outseam measurements in inches",
    sizeChart: [
      { size: "S", waist: '30"', length: '40.5"' },
      { size: "M", waist: '32"', length: '41.0"' },
      { size: "L", waist: '34"', length: '41.5"' },
      { size: "XL", waist: '36"', length: '42.0"' }
    ],
    image: "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
    galleryImages: [
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/product_denim_cargo_1796288218944.jpg",
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg",
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "Pakistan National Express Hub",
    createdAt: "2026-11-28T10:00:00.000Z"
  },
  {
    id: "prod_denim_relaxed",
    slug: "relaxed-fit-charcoal-jeans",
    sku: "AVR-DN-418",
    title: "RELAXED FIT JEANS",
    subtitle: "RELAXED FIT | MEN",
    category: "Men",
    subCategory: "Denim",
    gender: "MEN",
    collection: "New Denim Drop",
    price: 6990,
    costPrice: 2750,
    description: "Roomy through the seat and thigh with a clean fall over sneakers or Chelsea boots. Enzyme-washed finish.",
    fabric: "99% Cotton, 1% Comfort Elastane Twill",
    fit: "Relaxed Fit \xB7 Slight Taper",
    modelInfo: "Model height 183cm / Wears Size 32",
    careInstructions: ["Machine wash cold", "Do not bleach"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 20 },
      { name: "Raw Indigo", hex: "#233142", stock: 15 }
    ],
    stockBySize: { XS: 0, S: 8, M: 14, L: 12, XL: 6 },
    sizeChartNote: "Denim waist & outseam measurements in inches",
    sizeChart: [
      { size: "S", waist: '30"', length: '41.0"' },
      { size: "M", waist: '32"', length: '41.5"' },
      { size: "L", waist: '34"', length: '42.0"' },
      { size: "XL", waist: '36"', length: '42.5"' }
    ],
    image: "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg",
    galleryImages: [
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg",
      "/src/assets/images/product_denim_cargo_1796288218944.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-28T11:00:00.000Z"
  },
  {
    id: "prod_denim_balloon",
    slug: "balloon-fit-wide-jeans",
    sku: "AVR-DN-424",
    title: "BALLOON FIT JEANS",
    subtitle: "BALLOON FIT | WOMEN",
    category: "Women",
    subCategory: "Denim",
    gender: "WOMEN",
    collection: "New Denim Drop",
    price: 7290,
    costPrice: 2900,
    description: "High-waisted architectural balloon silhouette with curved side seams and tapered ankle hem in light vintage wash.",
    fabric: "100% Organic Cotton Denim (12.5 oz)",
    fit: "Balloon Fit \xB7 High Rise",
    modelInfo: "Model height 173cm / Wears Size S",
    careInstructions: ["Cold wash inside out", "Dry flat"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Ice Vintage Blue", hex: "#7D9AB5", stock: 24 },
      { name: "Pure White", hex: "#FFFFFF", stock: 12 }
    ],
    stockBySize: { XS: 7, S: 12, M: 10, L: 7, XL: 0 },
    sizeChartNote: "High-rise women denim measurements in inches",
    sizeChart: [
      { size: "XS", waist: '25"', length: '39.5"' },
      { size: "S", waist: '27"', length: '40.0"' },
      { size: "M", waist: '29"', length: '40.5"' },
      { size: "L", waist: '31"', length: '41.0"' }
    ],
    image: "/src/assets/images/denim_balloon_vintage_1796292611470.jpg",
    galleryImages: [
      "/src/assets/images/denim_balloon_vintage_1796292611470.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-28T12:00:00.000Z"
  },
  {
    id: "prod_foot_chelsea",
    slug: "faux-leather-chelsea-boots",
    sku: "AVR-FT-701",
    title: "FAUX LEATHER CHELSEA BOOTS",
    subtitle: "MEN | FOOTWEAR",
    category: "Accessories",
    subCategory: "Footwear",
    gender: "MEN",
    collection: "Footwear Capsule",
    price: 8990,
    compareAtPrice: 10990,
    costPrice: 3600,
    description: "Sleek almond-toe Chelsea boots featuring elastic side gussets, cushioned memory foam footbed, and lugged crepe rubber outsole.",
    fabric: "Matte Grain Faux Leather \xB7 Vulcanized Lug Sole",
    fit: "True to EU/UK Sizing",
    modelInfo: "Heel height 3.2cm \xB7 Pull-tab entry",
    careInstructions: ["Wipe clean with damp cloth", "Store with shoe trees"],
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 25 },
      { name: "Forest Emerald", hex: "#104934", stock: 12 }
    ],
    stockBySize: { "40": 6, "41": 10, "42": 14, "43": 10, "44": 5 },
    sizeChartNote: "European footwear insole length (CM)",
    sizeChart: [
      { size: "40", footLength: "25.5 cm" },
      { size: "41", footLength: "26.2 cm" },
      { size: "42", footLength: "26.9 cm" },
      { size: "43", footLength: "27.6 cm" },
      { size: "44", footLength: "28.3 cm" }
    ],
    image: "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
    galleryImages: [
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg",
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg"
    ],
    badgeText: "New Drop",
    featured: true,
    active: true,
    supplierName: "AVOR Footwear Lab",
    createdAt: "2026-11-29T09:00:00.000Z"
  },
  {
    id: "prod_foot_sneaker",
    slug: "multi-piece-low-top-sneakers",
    sku: "AVR-FT-702",
    title: "MULTI-PIECE LOW-TOP SNEAKERS",
    subtitle: "MEN | FOOTWEAR",
    category: "Accessories",
    subCategory: "Footwear",
    gender: "UNISEX",
    collection: "Footwear Capsule",
    price: 9490,
    costPrice: 3900,
    description: "Court-inspired paneled trainers crafted with tonal overlays, perforated vamp, and cupsole rubber traction.",
    fabric: "Nubuck & Smooth Vegan Leather Upper \xB7 Rubber Cupsole",
    fit: "True to size \xB7 Wide toe box comfort",
    modelInfo: "Includes tonal & white spare laces",
    careInstructions: ["Use suede eraser on overlays", "Air dry only"],
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { name: "Pure White", hex: "#FFFFFF", stock: 26 },
      { name: "Jet Black", hex: "#000000", stock: 20 },
      { name: "Forest Emerald", hex: "#104934", stock: 14 }
    ],
    stockBySize: { "40": 8, "41": 12, "42": 14, "43": 8, "44": 4 },
    sizeChartNote: "European footwear insole length (CM)",
    sizeChart: [
      { size: "40", footLength: "25.5 cm" },
      { size: "41", footLength: "26.2 cm" },
      { size: "42", footLength: "26.9 cm" },
      { size: "43", footLength: "27.6 cm" },
      { size: "44", footLength: "28.3 cm" }
    ],
    image: "/src/assets/images/footwear_court_sneakers_1796292611873.jpg",
    galleryImages: [
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg",
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
      "/src/assets/images/product_denim_cargo_1796288218944.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Footwear Lab",
    createdAt: "2026-11-29T10:00:00.000Z"
  },
  {
    id: "prod_foot_loafer",
    slug: "faux-leather-penny-loafers",
    sku: "AVR-FT-703",
    title: "FAUX LEATHER LOAFERS",
    subtitle: "MEN | FOOTWEAR",
    category: "Accessories",
    subCategory: "Footwear",
    gender: "MEN",
    collection: "Footwear Capsule",
    price: 7990,
    costPrice: 3100,
    description: "Minimalist penny loafer with hand-stitched apron toe and stacked contrast welt sole designed for tailored trousers or relaxed denim.",
    fabric: "Polished Faux Calfskin \xB7 Breathable Microfiber Lining",
    fit: "True to size",
    modelInfo: "Slip-on construction \xB7 Stacked 2.5cm heel",
    careInstructions: ["Buff with dry microfiber cloth"],
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 22 },
      { name: "Oxblood Espresso", hex: "#3B231E", stock: 18 }
    ],
    stockBySize: { "40": 5, "41": 9, "42": 12, "43": 9, "44": 5 },
    sizeChartNote: "European footwear insole length (CM)",
    sizeChart: [
      { size: "40", footLength: "25.5 cm" },
      { size: "41", footLength: "26.2 cm" },
      { size: "42", footLength: "26.9 cm" },
      { size: "43", footLength: "27.6 cm" },
      { size: "44", footLength: "28.3 cm" }
    ],
    image: "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
    galleryImages: [
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/product_polo_emerald_1796288216364.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Footwear Lab",
    createdAt: "2026-11-29T11:00:00.000Z"
  },
  {
    id: "prod_foot_moctoe",
    slug: "suede-moc-toe-boots",
    sku: "AVR-FT-704",
    title: "SUEDE MOC-TOE SHOES",
    subtitle: "MEN | FOOTWEAR",
    category: "Accessories",
    subCategory: "Footwear",
    gender: "MEN",
    collection: "Footwear Capsule",
    price: 9290,
    costPrice: 3750,
    description: "Heritage moc-toe derby finished in brushed suede with waxed tonal laces and cushioned gum-rubber outsole.",
    fabric: "Brushed Split Suede Upper \xB7 Natural Gum Sole",
    fit: "Relaxed Everyday Fit",
    modelInfo: "Contrast stitched apron collar",
    careInstructions: ["Spray with suede protector before wear"],
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 19 },
      { name: "Forest Emerald", hex: "#104934", stock: 15 }
    ],
    stockBySize: { "40": 4, "41": 8, "42": 11, "43": 7, "44": 4 },
    sizeChartNote: "European footwear insole length (CM)",
    sizeChart: [
      { size: "40", footLength: "25.5 cm" },
      { size: "41", footLength: "26.2 cm" },
      { size: "42", footLength: "26.9 cm" },
      { size: "43", footLength: "27.6 cm" },
      { size: "44", footLength: "28.3 cm" }
    ],
    image: "/src/assets/images/footwear_court_sneakers_1796292611873.jpg",
    featured: false,
    active: false,
    supplierName: "AVOR Footwear Lab",
    createdAt: "2026-11-29T12:00:00.000Z"
  },
  {
    id: "prod_tee_08",
    slug: "heavyweight-boxy-crew-tee",
    sku: "AVR-TS-108",
    title: "HEAVYWEIGHT BOXY CREW TEE",
    subtitle: "RELAXED FIT | MEN",
    category: "New Arrivals",
    subCategory: "T-Shirts",
    gender: "UNISEX",
    collection: "Fall Basics",
    price: 2990,
    compareAtPrice: 3690,
    costPrice: 1050,
    description: "Essential 280gsm heavyweight jersey t-shirt featuring a thick 1-inch ribbed crew collar and slightly dropped shoulder.",
    fabric: "100% Combed Ring-Spun Cotton (280 GSM)",
    fit: "Boxy Relaxed Fit",
    modelInfo: "Model height 182cm / Wears Size M",
    careInstructions: ["Machine wash cold", "Tumble dry low"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Pure White", hex: "#FFFFFF", stock: 42 },
      { name: "Jet Black", hex: "#000000", stock: 50 },
      { name: "Forest Emerald", hex: "#104934", stock: 30 }
    ],
    stockBySize: { XS: 12, S: 25, M: 35, L: 28, XL: 15 },
    sizeChartNote: "Boxy heavy cotton tee measurements in inches",
    sizeChart: [
      { size: "XS", chest: '40"', length: '26.0"', shoulder: '19.0"' },
      { size: "S", chest: '42"', length: '27.0"', shoulder: '19.8"' },
      { size: "M", chest: '44"', length: '28.0"', shoulder: '20.5"' },
      { size: "L", chest: '46.5"', length: '29.0"', shoulder: '21.3"' },
      { size: "XL", chest: '49"', length: '30.0"', shoulder: '22.0"' }
    ],
    image: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
    galleryImages: [
      "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
      "/src/assets/images/product_polo_emerald_1796288216364.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg"
    ],
    badgeText: "Essential",
    featured: true,
    active: true,
    supplierName: "Pakistan National Express Hub",
    createdAt: "2026-11-30T08:00:00.000Z"
  },
  {
    id: "prod_trouser_09",
    slug: "pleated-wide-tailored-trousers",
    sku: "AVR-TR-502",
    title: "PLEATED WIDE TAILORED TROUSERS",
    subtitle: "RELAXED FIT | WOMEN",
    category: "Women",
    subCategory: "Trousers",
    gender: "UNISEX",
    collection: "Must-Haves",
    price: 6490,
    costPrice: 2550,
    description: "Double-pleated tailored trousers in fluid wrinkle-resistant suiting twill with concealed hook-and-bar waist closure.",
    fabric: "64% Recycled Poly, 32% Viscose, 4% Elastane",
    fit: "Relaxed Wide Leg \xB7 Clean front drape",
    modelInfo: "Model height 176cm / Wears Size S",
    careInstructions: ["Cold gentle wash", "Steam press"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 32 },
      { name: "Pure White", hex: "#FFFFFF", stock: 28 }
    ],
    stockBySize: { XS: 8, S: 14, M: 16, L: 12, XL: 6 },
    sizeChartNote: "Tailored trouser waist & length in inches",
    sizeChart: [
      { size: "XS", waist: '27"', length: '40.0"' },
      { size: "S", waist: '29"', length: '40.5"' },
      { size: "M", waist: '31"', length: '41.0"' },
      { size: "L", waist: '33"', length: '41.5"' },
      { size: "XL", waist: '35"', length: '42.0"' }
    ],
    image: "/src/assets/images/product_knit_sweater_1796288219661.jpg",
    galleryImages: [
      "/src/assets/images/product_knit_sweater_1796288219661.jpg",
      "/src/assets/images/denim_balloon_vintage_1796292611470.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
      "/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-30T09:00:00.000Z"
  },
  {
    id: "prod_belt_10",
    slug: "full-grain-bridle-leather-belt",
    sku: "AVR-AC-901",
    title: "FULL-GRAIN BRIDLE LEATHER BELT",
    subtitle: "UNISEX | ACCESSORIES",
    category: "Accessories",
    subCategory: "Accessories",
    gender: "UNISEX",
    collection: "Must-Haves",
    price: 3490,
    costPrice: 1250,
    description: "Hand-finished 32mm vegetable-tanned leather belt fitted with a brushed solid brass roller buckle.",
    fabric: "100% Full-Grain Bridle Leather",
    fit: "Standard Waist Sizing",
    modelInfo: "Width 3.2cm \xB7 5 adjustment holes",
    careInstructions: ["Condition periodically with leather balm"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Jet Black", hex: "#000000", stock: 45 },
      { name: "Espresso Brown", hex: "#4A3124", stock: 38 }
    ],
    stockBySize: { XS: 0, S: 15, M: 25, L: 20, XL: 12 },
    sizeChartNote: "Recommended waist fit by belt size (inches)",
    sizeChart: [
      { size: "S", waist: '28\u201330"', length: '38.0"' },
      { size: "M", waist: '31\u201333"', length: '40.0"' },
      { size: "L", waist: '34\u201336"', length: '42.0"' },
      { size: "XL", waist: '37\u201339"', length: '44.0"' }
    ],
    image: "/src/assets/images/product_denim_cargo_1796288218944.jpg",
    galleryImages: [
      "/src/assets/images/product_denim_cargo_1796288218944.jpg",
      "/src/assets/images/footwear_chelsea_boots_1796292611596.jpg",
      "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
      "/src/assets/images/denim_relaxed_charcoal_1796292611275.jpg"
    ],
    featured: true,
    active: true,
    supplierName: "Spocket EU Atelier",
    createdAt: "2026-11-30T10:00:00.000Z"
  },
  {
    id: "prod_junior_11",
    slug: "junior-varsity-fleece-hoodie",
    sku: "AVR-JR-801",
    title: "JUNIOR VARSITY FLEECE HOODIE",
    subtitle: "RELAXED FIT | JUNIORS",
    category: "Juniors",
    subCategory: "Sweatshirts & Hoodies",
    gender: "JUNIORS",
    collection: "Juniors Drop",
    price: 4490,
    costPrice: 1650,
    description: "Soft brushed cotton-fleece hoodie sized specifically for Juniors with reinforced elbows and kangaroo pocket.",
    fabric: "80% Combed Cotton, 20% Polyester Fleece (360 GSM)",
    fit: "Relaxed Youth Fit (Ages 8\u201314)",
    modelInfo: "Ages 10\u201312 wearing Size M",
    careInstructions: ["Machine wash cold", "Tumble dry low"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Forest Emerald", hex: "#104934", stock: 18 },
      { name: "Jet Black", hex: "#000000", stock: 24 }
    ],
    stockBySize: { XS: 0, S: 10, M: 14, L: 12, XL: 6 },
    sizeChartNote: "Juniors sizing in inches (ages 8\u201314)",
    sizeChart: [
      { size: "S", chest: '34"', length: '21.5"', shoulder: '15.0"' },
      { size: "M", chest: '36"', length: '22.5"', shoulder: '16.0"' },
      { size: "L", chest: '38"', length: '24.0"', shoulder: '17.0"' },
      { size: "XL", chest: '40"', length: '25.5"', shoulder: '18.0"' }
    ],
    image: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
    galleryImages: [
      "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
      "/src/assets/images/product_polo_emerald_1796288216364.jpg",
      "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
      "/src/assets/images/footwear_court_sneakers_1796292611873.jpg"
    ],
    badgeText: "Juniors",
    featured: true,
    active: true,
    supplierName: "AVOR Atelier Direct",
    createdAt: "2026-11-30T11:00:00.000Z"
  }
];
var SEED_DROPSHIPPERS = [
  {
    id: "ds_spocket",
    name: "Spocket EU & US Luxury",
    region: "Europe & North America",
    specialty: "Tailored Outerwear, Merino Knitwear & Boutique Basics",
    status: "connected",
    apiEndpoint: "https://api.spocket.co/v2/avor-sync",
    apiKeyMasked: "spk_live_\u2022\u2022\u2022\u2022\u2022\u202294a2",
    markupPercent: 135,
    autoSyncInventory: true,
    shippingDays: "3\u20135 Business Days",
    lastSyncedAt: "2026-12-02T18:40:00.000Z",
    catalogFeed: [
      {
        supplierSku: "SPK-TRN-771",
        title: "DOUBLE-BREASTED TECHNICAL TRENCH",
        category: "Women",
        subCategory: "Outerwear",
        gender: "WOMEN",
        collection: "Winter Tailoring",
        supplierCost: 7800,
        suggestedRetail: 18490,
        fabric: "Water-Repellent Gabardine Cotton",
        fit: "Relaxed Draped Tailoring",
        sizes: ["XS", "S", "M", "L"],
        colors: [
          { name: "Sandstone Khaki", hex: "#C2B39B", stock: 25 },
          { name: "Jet Black", hex: "#000000", stock: 18 }
        ],
        image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
        stockAvailable: 43
      },
      {
        supplierSku: "SPK-LTH-224",
        title: "HERITAGE TWILL DAD CAP",
        category: "Accessories",
        subCategory: "Accessories",
        gender: "UNISEX",
        collection: "Court Heritage",
        supplierCost: 950,
        suggestedRetail: 2490,
        fabric: "100% Brushed Chino Cotton Twill",
        fit: "Adjustable Strap One-Size",
        sizes: ["ONE SIZE"],
        colors: [
          { name: "Forest Emerald", hex: "#104934", stock: 50 },
          { name: "Jet Black", hex: "#000000", stock: 45 }
        ],
        image: "/src/assets/images/product_polo_emerald_1796288216364.jpg",
        stockAvailable: 95
      }
    ]
  },
  {
    id: "ds_cj",
    name: "CJ Dropshipping Global",
    region: "Global Express Warehouses",
    specialty: "High-Street Streetwear, Fleece Hoodies & Cargo Silhouettes",
    status: "disconnected",
    apiEndpoint: "https://developers.cjdropshipping.com/api2.0/v1",
    apiKeyMasked: "",
    markupPercent: 140,
    autoSyncInventory: true,
    shippingDays: "5\u20138 Business Days",
    lastSyncedAt: null,
    catalogFeed: [
      {
        supplierSku: "CJ-STR-501",
        title: "ACID-WASH HEAVY BOXY TEE",
        category: "New Arrivals",
        subCategory: "T-Shirts",
        gender: "UNISEX",
        collection: "Monolith Street",
        supplierCost: 1350,
        suggestedRetail: 3490,
        fabric: "280gsm Heavyweight Combed Jersey",
        fit: "Oversized Drop-Shoulder",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name: "Jet Black", hex: "#000000", stock: 60 },
          { name: "Crisp White", hex: "#FFFFFF", stock: 55 }
        ],
        image: "/src/assets/images/product_oversized_hoodie_1796288217124.jpg",
        stockAvailable: 115
      },
      {
        supplierSku: "CJ-CRG-812",
        title: "CRISP POPLIN ARCHITECTURAL SHIRT",
        category: "Men",
        subCategory: "Shirts",
        gender: "MEN",
        collection: "Winter Tailoring",
        supplierCost: 2400,
        suggestedRetail: 5990,
        fabric: "100% Mercerized Long-Staple Poplin",
        fit: "Relaxed Tailored Fit",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name: "Crisp White", hex: "#FFFFFF", stock: 34 },
          { name: "Jet Black", hex: "#000000", stock: 42 }
        ],
        image: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
        stockAvailable: 76
      }
    ]
  },
  {
    id: "ds_daraz",
    name: "Daraz.pk Seller Center & Mall Sync",
    region: "All-Pakistan Marketplace & DEX (150+ Cities)",
    specialty: "Sync AVOR Catalog with Daraz.pk Seller Center & Nationwide Daraz Express COD",
    status: "connected",
    apiEndpoint: "https://api.sellercenter.daraz.pk/rest",
    apiKeyMasked: "drz_pk_\u2022\u2022\u2022\u2022\u2022\u2022882c",
    markupPercent: 125,
    autoSyncInventory: true,
    shippingDays: "1\u20133 Working Days (All Pakistan COD)",
    lastSyncedAt: "2026-12-10T09:15:00.000Z",
    catalogFeed: [
      {
        supplierSku: "DRZ-KN-401",
        title: "MERINO BLEND FINE KNIT CREWNECK",
        category: "Men",
        subCategory: "Sweaters",
        gender: "MEN",
        collection: "Winter Tailoring",
        supplierCost: 2650,
        suggestedRetail: 5990,
        fabric: "60% Combed Cotton, 40% Fine Merino Wool",
        fit: "Tailored Regular Fit",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name: "Jet Black", hex: "#000000", stock: 38 },
          { name: "Forest Emerald", hex: "#104934", stock: 26 }
        ],
        image: "/src/assets/images/product_knit_sweater_1796288219661.jpg",
        stockAvailable: 64
      },
      {
        supplierSku: "DRZ-DN-408",
        title: "SELVEDGE TAPERED WORK DENIM",
        category: "Men",
        subCategory: "Denim",
        gender: "MEN",
        collection: "New Denim Drop",
        supplierCost: 2850,
        suggestedRetail: 6490,
        fabric: "13.5oz Rope-Dyed Indigo Selvedge Denim",
        fit: "Relaxed Tapered Fit",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name: "Raw Indigo", hex: "#233142", stock: 32 },
          { name: "Jet Black", hex: "#000000", stock: 28 }
        ],
        image: "/src/assets/images/denim_straight_indigo_1796292610560.jpg",
        stockAvailable: 60
      }
    ]
  },
  {
    id: "ds_alibaba",
    name: "Alibaba.com Wholesale & Dropship",
    region: "Global Factory Direct (Alibaba Trade Assurance)",
    specialty: "Verified Apparel Factories \xB7 Bulk & Dropship Sourcing with Auto PKR Margin",
    status: "connected",
    apiEndpoint: "https://open-api.alibaba.com/router/rest",
    apiKeyMasked: "alb_trd_\u2022\u2022\u2022\u2022\u2022\u2022419f",
    markupPercent: 145,
    autoSyncInventory: true,
    shippingDays: "5\u20139 Business Days (Air Express)",
    lastSyncedAt: "2026-12-10T11:30:00.000Z",
    catalogFeed: [
      {
        supplierSku: "ALB-OW-902",
        title: "TECHNICAL CROPPED FIELD JACKET",
        category: "New Arrivals",
        subCategory: "Outerwear",
        gender: "UNISEX",
        collection: "Artisanal Outerwear",
        supplierCost: 4900,
        suggestedRetail: 11990,
        fabric: "3-Layer Matte Nylon Cotton Canvas",
        fit: "Boxy Architectural Cut",
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: [
          { name: "Jet Black", hex: "#000000", stock: 45 },
          { name: "Forest Emerald", hex: "#104934", stock: 30 }
        ],
        image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
        stockAvailable: 75
      },
      {
        supplierSku: "ALB-FW-915",
        title: "MINIMALIST WELTED LEATHER DERBY",
        category: "Accessories",
        subCategory: "Footwear",
        gender: "MEN",
        collection: "Footwear Capsule",
        supplierCost: 3600,
        suggestedRetail: 8990,
        fabric: "Full-Grain Matte Leather \xB7 Stacked Crepe Sole",
        fit: "True to EU/UK Sizing",
        sizes: ["40", "41", "42", "43", "44"],
        colors: [
          { name: "Jet Black", hex: "#000000", stock: 32 }
        ],
        image: "/src/assets/images/footwear_penny_loafers_1796292610944.jpg",
        stockAvailable: 32
      }
    ]
  },
  {
    id: "ds_local_pakistan",
    name: "Pakistan National Express Hub",
    region: "All-Pakistan Nationwide Express (150+ Cities)",
    specialty: "Nationwide COD Dispatch \xB7 Karachi, Lahore, Islamabad, Peshawar, Quetta & All Cities",
    status: "connected",
    apiEndpoint: "https://hub.pakexpress-knit.pk/v1/inventory",
    apiKeyMasked: "pak_exp_\u2022\u2022\u2022\u2022\u2022\u2022310b",
    markupPercent: 145,
    autoSyncInventory: true,
    shippingDays: "1\u20133 Working Days (All Pakistan COD)",
    lastSyncedAt: "2026-12-03T06:15:00.000Z",
    catalogFeed: [
      {
        supplierSku: "PAK-PL-330",
        title: "RIBBED COLLAR COURT POLO",
        category: "Men",
        subCategory: "Polos",
        gender: "MEN",
        collection: "Court Heritage",
        supplierCost: 1950,
        suggestedRetail: 4990,
        fabric: "100% Mercerized Piqu\xE9 Cotton",
        fit: "Smart Regular Fit",
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name: "Forest Emerald", hex: "#104934", stock: 45 },
          { name: "Crisp White", hex: "#FFFFFF", stock: 30 }
        ],
        image: "/src/assets/images/product_polo_emerald_1796288216364.jpg",
        stockAvailable: 75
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
      fullName: "Hamza Tariq",
      email: "hamza.tariq@example.com",
      phone: "",
      address: "House 14, Street 6, Sector F-7/2",
      city: "Islamabad",
      postalCode: "44000",
      country: "Pakistan"
    },
    items: [
      {
        productId: "prod_polo_01",
        sku: "AVR-PL-104",
        title: "HERITAGE PIQU\xC9 KNIT POLO",
        price: 5490,
        costPrice: 2150,
        image: "/src/assets/images/product_polo_emerald_1796288216364.jpg",
        size: "M",
        colorName: "Forest Emerald",
        colorHex: "#104934",
        quantity: 2,
        supplierName: "AVOR Atelier Direct"
      }
    ],
    subtotal: 10980,
    shippingFee: 0,
    discountAmount: 0,
    total: 10980,
    totalCost: 4300,
    grossProfit: 6680,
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
        productId: "prod_jacket_03",
        sku: "AVR-OW-301",
        title: "SUEDE OVERLAY JACKET",
        price: 21990,
        costPrice: 9400,
        image: "/src/assets/images/product_jacket_obsidian_1796288217206.jpg",
        size: "S",
        colorName: "Jet Black",
        colorHex: "#000000",
        quantity: 1,
        supplierName: "Spocket EU Atelier"
      }
    ],
    subtotal: 21990,
    shippingFee: 0,
    discountCode: "AVOR10",
    discountAmount: 2199,
    total: 19791,
    totalCost: 9400,
    grossProfit: 10391,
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
    if (["#111111", "#141414", "#252720", "#2b2d30", "#383b40", "#22231f"].includes(lower)) {
      return { ...c, hex: "#000000" };
    }
    if (["#f4f4f2", "#f3f2ee", "#f0ece3", "#f7f5f0"].includes(lower)) {
      return { ...c, hex: "#FFFFFF" };
    }
    return c;
  }) : [];
  return {
    ...product,
    colors: normalizedColors,
    sizeChart: Array.isArray(product.sizeChart) && product.sizeChart.length > 0 ? product.sizeChart : seedMatch?.sizeChart,
    sizeChartNote: product.sizeChartNote || seedMatch?.sizeChartNote
  };
}
function normalizeAccentColor(hex) {
  if (hex === "#000000" || hex === "#104934") return hex;
  if (hex === "#111111") return "#000000";
  return "#104934";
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
function normalizePersistedStoreRecord(parsed) {
  const rawProducts = Array.isArray(parsed.products) ? parsed.products : SEED_PRODUCTS;
  const rawDropshippers = Array.isArray(parsed.dropshippers) ? parsed.dropshippers : SEED_DROPSHIPPERS;
  const upgradedDropshippers = rawDropshippers.map(
    (d) => d.id === "ds_local_lahore" || d.name === "Lahore Export Knitwear Hub" ? {
      ...d,
      id: "ds_local_pakistan",
      name: "Pakistan National Express Hub",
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
    products: rawProducts.map(
      (prod) => normalizePersistedProduct(
        prod.supplierName === "Lahore Export Knitwear Hub" ? { ...prod, supplierName: "Pakistan National Express Hub" } : prod
      )
    ),
    dropshippers: upgradedDropshippers,
    orders: Array.isArray(parsed.orders) ? parsed.orders : SEED_ORDERS,
    settings: parsed.settings ? {
      ...DEFAULT_SETTINGS,
      ...parsed.settings,
      ownerEmail: !parsed.settings.ownerEmail || parsed.settings.ownerEmail === "izhanali3335@gmail.com" ? DEFAULT_SETTINGS.ownerEmail : parsed.settings.ownerEmail,
      supportEmail: !parsed.settings.supportEmail || parsed.settings.supportEmail === "support@avor.store" || parsed.settings.supportEmail === "concierge@avor.store" ? DEFAULT_SETTINGS.supportEmail : parsed.settings.supportEmail,
      accentColor: normalizeAccentColor(parsed.settings.accentColor),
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
  return /^#[0-9a-fA-F]{3,8}$/.test(cleaned) ? cleaned : "#000000";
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
    opts.footerNote || "Dispatched from AVOR Contemporary Atelier \xB7 Client Concierge exclusively via email."
  );
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHeading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#000000;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f2;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;">
          <!-- Header -->
          <tr>
            <td style="background-color:#000000;padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" style="color:#ffffff;font-size:24px;font-weight:700;letter-spacing:0.28em;">
                    AVOR
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:#104934;color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:6px 12px;">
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
              <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;font-weight:600;color:#000000;letter-spacing:-0.01em;">
                ${safeHeading}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.65;color:#333333;">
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
            <td style="background-color:#000000;padding:26px 32px;color:#ffffff;">
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#d9d9d9;">
                Questions regarding sizing, delivery, or your order? Write directly to our atelier concierge:
              </p>
              <p style="margin:0 0 14px 0;font-size:13px;font-weight:600;">
                <a href="mailto:${safeSupport}" style="color:#ffffff;text-decoration:underline;">${safeSupport}</a>
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#8c8c8c;">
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
  if (method === "card") return "Credit / Debit Card";
  return "Digital Wallet";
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
        <td style="padding:14px 0;border-bottom:1px solid #ececec;">
          <p style="margin:0 0 5px 0;font-size:13px;font-weight:600;color:#000000;letter-spacing:0.01em;">${escapeHtml(item.title)}</p>
          <p style="margin:0;font-size:12px;color:#555555;">
            <span style="display:inline-block;width:9px;height:9px;border-radius:999px;background-color:${swatch};vertical-align:middle;margin-right:6px;"></span>
            ${escapeHtml(item.colorName)} &middot; Size ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)} &middot; <span style="font-family:monospace;font-size:11px;color:#777777;">${escapeHtml(item.sku)}</span>
          </p>
        </td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #ececec;font-size:13px;font-weight:600;color:#000000;white-space:nowrap;">
          ${escapeHtml(lineTotal)}
        </td>
      </tr>`;
  }).join("");
  const shippingLabel = order.shippingFee === 0 ? "Complimentary" : formatMoney(order.shippingFee, symbol, code);
  const discountHtml = order.discountAmount > 0 ? `<tr>
          <td style="padding:5px 0;font-size:13px;color:#104934;">Promo (${escapeHtml(order.discountCode || settings.promoCode)})</td>
          <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#104934;">-${escapeHtml(
    formatMoney(order.discountAmount, symbol, code)
  )}</td>
        </tr>` : "";
  const locationLine = [
    order.customer.city,
    order.customer.postalCode,
    order.customer.country
  ].filter((v) => Boolean(v && v.trim())).map(escapeHtml).join(", ");
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f9f7;padding:20px 22px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#104934;">
            Order Reference
          </p>
          <p style="margin:0;font-size:20px;font-weight:700;color:#000000;font-family:monospace;">
            #${escapeHtml(order.orderNumber)}
          </p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#444444;">
            Payment: ${escapeHtml(formatPaymentLabel(order.paymentMethod))} &middot; Estimated Delivery: 2&ndash;4 Working Days
          </p>
        </td>
      </tr>
    </table>

    <!-- Atelier Fulfillment Progress -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;background-color:#fafafa;padding:14px 16px;">
      <tr>
        <td width="33%" style="font-size:11px;font-weight:700;color:#104934;">&#10003; Order Placed</td>
        <td width="34%" align="center" style="font-size:11px;font-weight:600;color:#000000;">Atelier Inspection</td>
        <td width="33%" align="right" style="font-size:11px;color:#777777;">Express Dispatch</td>
      </tr>
      <tr>
        <td colspan="3" style="padding-top:8px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#e5e5e5;height:3px;">
            <tr>
              <td width="40%" style="background-color:#104934;height:3px;"></td>
              <td width="60%" style="height:3px;"></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#000000;">
      Garments Selected
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
      ${itemsRowsHtml}
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fafafa;padding:16px 20px;margin-bottom:24px;">
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#555555;">Subtotal</td>
        <td align="right" style="padding:5px 0;font-size:13px;color:#000000;">${escapeHtml(
    formatMoney(order.subtotal, symbol, code)
  )}</td>
      </tr>
      ${discountHtml}
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#555555;">Express Delivery</td>
        <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#104934;">${escapeHtml(
    shippingLabel
  )}</td>
      </tr>
      <tr>
        <td style="padding:12px 0 0 0;border-top:1px solid #e5e5e5;font-size:15px;font-weight:700;color:#000000;">Total</td>
        <td align="right" style="padding:12px 0 0 0;border-top:1px solid #e5e5e5;font-size:16px;font-weight:700;color:#000000;">${escapeHtml(
    formatMoney(order.total, symbol, code)
  )}</td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td style="padding:16px 20px;background-color:#f8f8f8;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#104934;">
            Delivery Destination
          </p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#000000;">${escapeHtml(
    order.customer.fullName
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#444444;">${escapeHtml(
    order.customer.address
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#444444;">${locationLine}</p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#666666;">Order Updates Email: ${escapeHtml(
    order.customer.email
  )}</p>
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#104934;padding:13px 26px;">
          <a href="mailto:${escapeHtml(supportEmail)}?subject=Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#ffffff;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none;display:inline-block;">
            Reply to AVOR Concierge
          </a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapAtelierLayout({
    eyebrow: "Order Confirmed",
    heading: `Thank you for your order, ${order.customer.fullName}.`,
    lead: "We sincerely appreciate your patronage. Your selected AVOR garments have been reserved and queued for atelier inspection and express dispatch. Dispatch details will arrive here via email.",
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
        <td style="padding:10px 0;border-bottom:1px solid #ececec;font-size:13px;color:#000000;">
          <strong>${escapeHtml(item.title)}</strong><br />
          <span style="font-size:11px;color:#555555;">SKU: ${escapeHtml(item.sku)} &middot; ${escapeHtml(
      item.colorName
    )} &middot; Size ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #ececec;font-size:13px;font-weight:600;color:#000000;white-space:nowrap;">
          ${escapeHtml(formatMoney(item.price * item.quantity, symbol, code))}
        </td>
      </tr>`
  ).join("");
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;color:#ffffff;padding:18px 20px;margin-bottom:22px;">
      <tr>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#a3a3a3;">Order Total</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#ffffff;">${escapeHtml(
    formatMoney(order.total, symbol, code)
  )}</p>
        </td>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#a3a3a3;">Gross Profit</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#4ade80;">${escapeHtml(
    formatMoney(order.grossProfit, symbol, code)
  )}</p>
        </td>
        <td width="34%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#a3a3a3;">Payment</p>
          <p style="margin:0;font-size:13px;font-weight:700;color:#ffffff;">${escapeHtml(
    formatPaymentLabel(order.paymentMethod)
  )}</p>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f9f7;padding:16px 20px;margin-bottom:22px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.14em;color:#104934;">Customer &amp; Delivery Destination</p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#000000;">${escapeHtml(
    order.customer.fullName
  )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#333333;">Email: <a href="mailto:${escapeHtml(
    order.customer.email
  )}" style="color:#104934;font-weight:600;">${escapeHtml(order.customer.email)}</a></p>
          <p style="margin:0;font-size:13px;color:#444444;">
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
        <td style="background-color:#000000;padding:12px 22px;">
          <a href="mailto:${escapeHtml(order.customer.email)}?subject=Your%20AVOR%20Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#ffffff;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;">
            Email Customer Directly
          </a>
        </td>
      </tr>
    </table>
  `;
  const html = wrapAtelierLayout({
    eyebrow: "New Store Order",
    heading: `Order #${order.orderNumber} Received`,
    lead: `A new customer order was just completed on AVOR for ${formatMoney(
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
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f6f9f7;padding:18px 20px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#104934;">Client Details</p>
          <p style="margin:0 0 4px 0;font-size:13px;font-weight:600;color:#000000;">${escapeHtml(payload.name)}</p>
          <p style="margin:0 0 4px 0;font-size:13px;color:#104934;">${escapeHtml(payload.email)}</p>
          ${payload.orderNumber ? `<p style="margin:4px 0 0 0;font-size:12px;color:#444444;">Order Reference: #${escapeHtml(
    payload.orderNumber
  )}</p>` : ""}
        </td>
      </tr>
    </table>
    <div style="background-color:#fafafa;padding:18px 20px;font-size:14px;line-height:1.65;color:#111111;white-space:pre-wrap;">${escapeHtml(
    payload.message
  )}</div>
  `;
  return {
    subject: `[AVOR Inquiry] ${payload.subject?.trim() || "Client Concierge Message"} \u2014 ${payload.name}`,
    html: wrapAtelierLayout({
      eyebrow: "Client Inquiry",
      heading: `New message from ${payload.name}`,
      lead: "A client submitted a concierge inquiry from the AVOR storefront. Hit reply to respond directly via email.",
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
    <div style="background-color:#f6f9f7;padding:18px 20px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#104934;">
        Your Message Summary
      </p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#333333;">
        ${escapeHtml(payload.message)}
      </p>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#444444;">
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
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#000000;color:#ffffff;padding:22px 24px;margin-bottom:22px;">
      <tr>
        <td align="center">
          <p style="margin:0 0 6px 0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#a3a3a3;">
            Private Client Privilege
          </p>
          <p style="margin:0 0 6px 0;font-size:24px;font-weight:700;letter-spacing:0.16em;color:#ffffff;">
            ${escapeHtml(promoCode)}
          </p>
          <p style="margin:0;font-size:12px;color:#4ade80;">
            Enjoy ${escapeHtml(discountPct)}% off your first AVOR selection at checkout
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.65;color:#444444;">
      Registered email: <strong>${escapeHtml(subscriberEmail)}</strong>. You will receive private previews of seasonal tailoring drops, heavyweight knitwear releases, and limited archival editions.
    </p>
  `;
  return {
    subject: `Welcome to AVOR Atelier \u2014 ${discountPct}% Privilege Inside`,
    html: wrapAtelierLayout({
      eyebrow: "Private Circle",
      heading: "Thank you for joining AVOR.",
      lead: "Welcome to our contemporary house. Your email is confirmed for early access to capsule drops and editorial releases.",
      bodyHtml,
      supportEmail
    }),
    text: `Thank you for joining AVOR (${subscriberEmail}). Use code ${promoCode} for ${discountPct}% off at checkout. Support: ${supportEmail}`
  };
}
function buildTestEmail(recipient, settings) {
  const bodyHtml = `
    <div style="background-color:#f6f9f7;padding:18px 20px;font-size:13px;line-height:1.65;color:#222222;">
      <p style="margin:0 0 8px 0;"><strong>Store Inbox:</strong> ${escapeHtml(recipient)}</p>
      <p style="margin:0 0 8px 0;"><strong>Order Alerts:</strong> ${settings.orderAlertsEnabled ? "Enabled" : "Paused"}</p>
      <p style="margin:0;">Customer thank-you receipts and owner order notifications are live and styled in the AVOR editorial template.</p>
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
      sleeve: cleanField(obj.sleeve),
      footLength: cleanField(obj.footLength)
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
    type: ["application/octet-stream", "image/*"],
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
    const isBinaryUpload = contentType.startsWith("application/octet-stream") || contentType.startsWith("image/");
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
    if (req._body || contentType.startsWith("application/octet-stream") || contentType.startsWith("image/")) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });
  app.use((req, res, next) => {
    const contentType = String(req.headers["content-type"] || "").toLowerCase();
    if (req._body || contentType.startsWith("application/octet-stream") || contentType.startsWith("image/")) {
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
    const meta = resolveImageMeta(rawName);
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
    if (isEphemeral && !hasCloudKvConfigured() && buf.byteLength <= 450 * 1024 && ext !== "svg") {
      return `data:${contentType};base64,${buf.toString("base64")}`;
    }
    return `/uploads/${outName}`;
  };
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
      const meta = resolveImageMeta(filename, mimeType);
      if (!meta) {
        res.status(400).json({
          error: "Unsupported file type. Please choose an image file (PNG, JPG, WEBP, AVIF, GIF, SVG, BMP, ICO, TIFF, or HEIC)."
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
      const completedMeta = resolveImageMeta(session.outName, session.contentType);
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
        const meta2 = resolveImageMeta(headerFilename, headerMime);
        if (!meta2) {
          res.status(400).json({
            error: "Unsupported file type. Please choose an image file (PNG, JPG, WEBP, AVIF, GIF, SVG, BMP, ICO, TIFF, or HEIC)."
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
          nextSlides.push({
            ...slide,
            image: cleanImg || data.settings.heroSlides[i]?.image || "/src/assets/images/hero_poprix_campaign_1796288216808.jpg"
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
            image: cleanImg || data.settings.categoryStripItems[i]?.image || "/src/assets/images/product_polo_emerald_1796288216364.jpg"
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
      data.settings = {
        ...data.settings,
        ...incoming,
        sectionImages: mergedSectionImages,
        categoryStripItems: sanitizedCategories,
        promoBanner: incoming.promoBanner ? { ...data.settings.promoBanner, ...incoming.promoBanner } : data.settings.promoBanner,
        sectionTitles: incoming.sectionTitles ? { ...data.settings.sectionTitles, ...incoming.sectionTitles } : data.settings.sectionTitles,
        sectionVisibility: incoming.sectionVisibility ? { ...data.settings.sectionVisibility, ...incoming.sectionVisibility } : data.settings.sectionVisibility,
        heroSlides: sanitizedSlides
      };
      await writeStoreDataAsync(data);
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
          fullName: "Aarav Khan",
          email: "client@example.com",
          phone: "",
          address: "House 14, Street 6, Sector F-7/2",
          city: "Islamabad",
          postalCode: "44000",
          country: "Pakistan"
        },
        items: [
          {
            productId: data.products[0]?.id || "prod_polo_01",
            sku: data.products[0]?.sku || "AVR-PL-104",
            title: data.products[0]?.title || "HERITAGE PIQU\xC9 KNIT POLO",
            price: data.products[0]?.price || 5490,
            costPrice: data.products[0]?.costPrice || 2150,
            image: data.products[0]?.image || "",
            size: "M",
            colorName: "Forest Emerald",
            colorHex: "#104934",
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
            fullName: "Aarav Khan (Test)",
            email: target,
            phone: "",
            address: "House 14, Street 6, Sector F-7/2",
            city: "Islamabad",
            postalCode: "44000",
            country: "Pakistan"
          },
          items: [
            {
              productId: firstProd?.id || "prod_polo_01",
              sku: firstProd?.sku || "AVR-PL-104",
              title: firstProd?.title || "HERITAGE PIQU\xC9 KNIT POLO",
              price: firstProd?.price || 5490,
              costPrice: firstProd?.costPrice || 2150,
              image: firstProd?.image || "",
              size: "M",
              colorName: "Forest Emerald",
              colorHex: "#104934",
              quantity: 1
            }
          ],
          subtotal: firstProd?.price || 5490,
          shippingFee: 0,
          discountAmount: 0,
          total: firstProd?.price || 5490,
          totalCost: firstProd?.costPrice || 2150,
          grossProfit: (firstProd?.price || 5490) - (firstProd?.costPrice || 2150),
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
      const safeMainImage = parsedImage || "/src/assets/images/product_polo_emerald_1796288216364.jpg";
      const safeGallery = Array.isArray(body.galleryImages) ? body.galleryImages.map((u) => sanitizeImageUrl(u)).filter((u) => Boolean(u)) : void 0;
      const safeColors = sanitizeColors(body.colors) || [
        { name: "Jet Black", hex: "#000000", stock: 25 },
        { name: "Forest Emerald", hex: "#104934", stock: 20 }
      ];
      const safeCare = sanitizeCareInstructions(body.careInstructions) || [
        "Machine wash cold gentle cycle",
        "Dry flat away from direct heat"
      ];
      const safeSizeChart = sanitizeSizeChart(body.sizeChart);
      const newProduct = {
        id,
        slug: `${slug}-${id.slice(-4)}`,
        sku: body.sku?.trim() || `AVR-${Math.floor(1e3 + Math.random() * 9e3)}`,
        title: body.title.trim(),
        subtitle: body.subtitle?.trim() || `CONTEMPORARY FIT | ${body.gender || "MEN"}`,
        category: body.category || "New Arrivals",
        subCategory: body.subCategory || "Outerwear",
        gender: body.gender || "MEN",
        collection: body.collection?.trim() || "AVOR Studio",
        price,
        compareAtPrice: body.compareAtPrice && Number(body.compareAtPrice) > price ? Number(body.compareAtPrice) : void 0,
        costPrice: Number.isFinite(costPrice) && costPrice >= 0 ? costPrice : 0,
        description: body.description?.trim() || "Crafted with precision tailoring and breathable heavyweight fabric for effortless daily wear.",
        fabric: body.fabric?.trim() || "100% Combed Cotton",
        fit: body.fit?.trim() || "Tailored Contemporary Fit",
        modelInfo: body.modelInfo?.trim() || "Model is 183cm wearing size M",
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
      data.products[index] = updated;
      await writeStoreDataAsync(data);
      res.json(updated);
    })
  );
  app.delete(
    "/api/products/:id",
    requireOwnerAuth,
    asyncHandler(async (req, res) => {
      const data = await readStoreDataAsync();
      const exists = data.products.some((p) => p.id === req.params.id);
      if (!exists) {
        res.status(404).json({ error: "Product not found." });
        return;
      }
      data.products = data.products.filter((p) => p.id !== req.params.id);
      await writeStoreDataAsync(data);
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
            title: `${name.trim()} Signature Relaxed Overshirt`,
            category: "New Arrivals",
            subCategory: "Outerwear",
            gender: "MEN",
            collection: "Supplier Capsule",
            supplierCost: 2600,
            suggestedRetail: applyMarkupRule(
              2600,
              Number(markupPercent) || 130,
              data.settings.currencyCode
            ),
            fabric: "100% Heavyweight Twill Cotton",
            fit: "Relaxed Contemporary Fit",
            sizes: ["S", "M", "L", "XL"],
            colors: [
              { name: "Jet Black", hex: "#000000", stock: 30 },
              { name: "Forest Emerald", hex: "#104934", stock: 22 }
            ],
            image: "/src/assets/images/hero_poprix_campaign_1796288216808.jpg",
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
        subtitle: `${item.fit.toUpperCase()} | ${item.gender || "UNISEX"}`,
        category: item.category,
        subCategory: item.subCategory || "Outerwear",
        gender: item.gender || "UNISEX",
        collection: item.collection,
        price: retailPrice,
        compareAtPrice: Math.round(retailPrice * 1.2),
        costPrice: item.supplierCost,
        description: `Curated high-street piece fulfilled directly via ${provider.name} (${provider.shippingDays}). Engineered with ${item.fabric.toLowerCase()} in a ${item.fit.toLowerCase()}.`,
        fabric: item.fabric,
        fit: item.fit,
        modelInfo: "Standard studio silhouette \xB7 True to size",
        careInstructions: ["Machine wash cold with similar colors", "Do not bleach \xB7 Dry flat"],
        sizes: item.sizes,
        colors: item.colors,
        stockBySize,
        sizeChartNote: "Standard studio measurements in inches",
        sizeChart: item.sizes.map((s) => ({
          size: s,
          chest: s === "XS" ? '38"' : s === "S" ? '40"' : s === "M" ? '42"' : s === "L" ? '44"' : '46"',
          length: s === "XS" ? '26.5"' : s === "S" ? '27.5"' : s === "M" ? '28.5"' : s === "L" ? '29.5"' : '30.5"'
        })),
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
      const cleanImage = sanitizeImageUrl(body.image) || "/src/assets/images/hero_poprix_campaign_1796288216808.jpg";
      const feedItem = {
        supplierSku: skuBase,
        title,
        category: body.category || "New Arrivals",
        subCategory: body.subCategory || "Outerwear",
        gender: body.gender || "UNISEX",
        collection: provider.name.split(" ")[0] + " Sync",
        supplierCost,
        suggestedRetail: applyMarkupRule(supplierCost, provider.markupPercent, data.settings.currencyCode),
        fabric: (body.fabric || "100% Combed Heavyweight Cotton").trim(),
        fit: (body.fit || "Relaxed Contemporary Fit").trim(),
        sizes: ["S", "M", "L", "XL"],
        colors: [
          { name: "Jet Black", hex: "#000000", stock: 30 },
          { name: "Forest Emerald", hex: "#104934", stock: 25 }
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
      const { customer, items, promoCode, paymentMethod } = readBodyObject(req);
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
        paymentMethod: paymentMethod || "cod",
        paymentStatus: paymentMethod === "cod" ? "pending_cod" : "paid",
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
      if (paymentStatus) order.paymentStatus = paymentStatus;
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
