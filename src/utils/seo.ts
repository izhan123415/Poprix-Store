import type { Product, StoreSettings } from '../types/store';

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface DocumentSeoPayload {
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  ogType: 'website' | 'product';
  ogImage: string;
  structuredData: Record<string, unknown>;
}

export const AVOR_FAQ_ITEMS: SeoFaqItem[] = [
  {
    question: 'Does AVOR deliver women’s stitched, unstitched, and bridal dresses across all of Pakistan?',
    answer:
      'Yes. AVOR Women’s Fashion dispatches insured Cash on Delivery (COD) and Bank Transfer orders nationwide across Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot, Hyderabad, and 150+ cities within 2–4 working days, plus international express delivery to UAE, Saudi Arabia, UK, US, and Canada.',
  },
  {
    question: 'What is included in an AVOR 3-Piece Stitched Pret or Festive Formal suit?',
    answer:
      'Every 3-piece stitched suit arrives ready-to-wear in sizes XS to XL with tailored pure raw silk, crinkle chiffon, or micro-velvet kameez, matching trouser, and hand-finished organza or chiffon dupatta with exact garment measurements listed on each product’s Size Chart.',
  },
  {
    question: 'How many meters of fabric come in AVOR 3-Piece Unstitched Lawn & Silk suites?',
    answer:
      'Our 3-piece unstitched boxes include 8.0+ meters of fabric: 3.0m embroidered shirt front, printed back and sleeves (with zari/organza borders where specified), 2.5m dyed cotton cambric or raw silk trouser length, and a 2.5m chiffon or zari organza dupatta ready for custom tailoring.',
  },
  {
    question: 'What payment methods does AVOR accept in Pakistan?',
    answer:
      'Customers across Pakistan can pay via Cash on Delivery (COD), Direct Bank Transfer / IBAN (instant bank deposit or Raast transfer), Visa/Mastercard debit or credit cards, and digital wallets including SadaPay, NayaPay, and JazzCash.',
  },
  {
    question: 'Can I exchange stitched or unstitched suits if the size or shade does not fit?',
    answer:
      'Yes. Unworn stitched dresses and unopened unstitched boxes with original tags and packaging qualify for a 7-day complimentary size exchange across Pakistan by emailing your AVOR order number to concierge.',
  },
];

function normalizeOrigin(origin?: string): string {
  const clean = (origin || '').trim().replace(/\/+$/, '');
  return clean || 'https://avor.pk';
}

function toAbsoluteAssetUrl(url: string, origin: string): string {
  if (!url) return `${origin}/assets/aistudio/Avor_56463e8d.png`;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('data:')) return `${origin}/assets/aistudio/Avor_56463e8d.png`;
  return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
}

export function buildHomeSeoMetadata(
  settings: StoreSettings,
  products: Product[],
  origin = 'https://avor.pk',
  filterLabel?: string
): DocumentSeoPayload {
  const baseOrigin = normalizeOrigin(origin);
  const storeName = settings.storeName || 'AVOR';
  const supportEmail = settings.supportEmail || settings.ownerEmail || 'avorclo252@gmail.com';
  const activeProducts = products.filter((p) => p.active);

  const filterTitle =
    filterLabel && filterLabel !== 'All'
      ? `${filterLabel} Women's Collection Pakistan — ${storeName} Luxury Pret & Unstitched`
      : `${storeName} Women's Fashion Pakistan | Stitched Pret, Bridal Dresses & Unstitched Suits`;

  const description =
    filterLabel && filterLabel !== 'All'
      ? `Shop ${filterLabel} women's designer dresses by ${storeName} in Pakistan. Handworked stitched silk pret, festive bridal formals, and 3-piece unstitched Swiss lawn with nationwide Cash on Delivery and IBAN Bank Transfer.`
      : `${storeName} is Pakistan's signature women's fashion house for stitched luxury pret, bridal & festive chiffon formals, velvet ensembles, and 3-piece unstitched Swiss lawn suits with 2–4 day COD & IBAN Bank Transfer across Karachi, Lahore, Islamabad & all cities.`;

  const heroImg =
    settings.heroSlides?.[0]?.image || '/src/assets/images/hero_womens_couture_1797526561879.jpg';
  const ogImage = toAbsoluteAssetUrl(heroImg, baseOrigin);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ClothingStore'],
        '@id': `${baseOrigin}/#organization`,
        name: `${storeName} Women's Fashion`,
        alternateName: ['AVOR', 'AVOR Couture Pakistan', "AVOR Women's Boutique"],
        url: baseOrigin,
        logo: `${baseOrigin}/assets/aistudio/Avor_56463e8d.png`,
        image: ogImage,
        email: supportEmail,
        description,
        priceRange: 'PKR 3,990 - PKR 25,000',
        currenciesAccepted: 'PKR, USD, GBP, AED, SAR, CAD',
        paymentAccepted: 'Cash on Delivery, Bank Transfer IBAN, Raast, Visa, Mastercard, SadaPay, NayaPay',
        areaServed: [
          { '@type': 'Country', name: 'Pakistan' },
          { '@type': 'City', name: 'Karachi' },
          { '@type': 'City', name: 'Lahore' },
          { '@type': 'City', name: 'Islamabad' },
          { '@type': 'City', name: 'Rawalpindi' },
          { '@type': 'City', name: 'Faisalabad' },
          { '@type': 'City', name: 'Multan' },
          { '@type': 'City', name: 'Peshawar' },
        ],
        sameAs: ['https://instagram.com/avor.womensfashion'],
      },
      {
        '@type': 'WebSite',
        '@id': `${baseOrigin}/#website`,
        url: baseOrigin,
        name: `${storeName} Women's Fashion Pakistan`,
        publisher: { '@id': `${baseOrigin}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${baseOrigin}/?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        '@id': `${baseOrigin}/#featured-collection`,
        name: `${storeName} Women's Stitched, Unstitched & Formal Dresses`,
        numberOfItems: activeProducts.length,
        itemListElement: activeProducts.slice(0, 12).map((prod, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: prod.title,
          url: `${baseOrigin}/#product-${prod.slug || prod.id}`,
        })),
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseOrigin}/#faq`,
        mainEntity: AVOR_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };

  return {
    title: filterTitle,
    description,
    keywords: [
      'AVOR fashion',
      'AVOR womens fashion Pakistan',
      'Pakistani womens clothes online',
      'stitched luxury pret Pakistan',
      'unstitched 3 piece lawn suits',
      'bridal dresses Pakistan',
      'festive formal chiffon suits',
      'ready to wear kurtis Pakistan',
      'Pakistani designer suits COD',
      'raw silk kameez Pakistan',
      'velvet winter formals Pakistan',
    ].join(', '),
    canonicalUrl: baseOrigin,
    ogType: 'website',
    ogImage,
    structuredData,
  };
}

export function buildProductSeoMetadata(
  product: Product,
  settings: StoreSettings,
  origin = 'https://avor.pk'
): DocumentSeoPayload {
  const baseOrigin = normalizeOrigin(origin);
  const storeName = settings.storeName || 'AVOR';
  const totalStock = Object.values(product.stockBySize || {}).reduce((acc, val) => acc + val, 0);
  const productUrl = `${baseOrigin}/#product-${product.slug || product.id}`;
  const productImage = toAbsoluteAssetUrl(product.image, baseOrigin);

  const title = `${product.title} | ${product.subCategory || product.category} — ${storeName} Pakistan`;
  const description = `${product.description} Fabric: ${product.fabric}. Price: ${settings.currencySymbol || 'Rs. '}${product.price.toLocaleString('en-US')} with All-Pakistan COD & Bank Transfer.`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: product.title,
        sku: product.sku,
        mpn: product.sku,
        image: [productImage, ...(product.galleryImages || []).map((g) => toAbsoluteAssetUrl(g, baseOrigin))],
        description,
        category: `${product.category} > ${product.subCategory || "Women's Clothing"}`,
        material: product.fabric,
        audience: {
          '@type': 'PeopleAudience',
          suggestedGender: 'female',
        },
        brand: {
          '@type': 'Brand',
          name: storeName,
        },
        offers: {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: settings.currencyCode || 'PKR',
          price: String(product.price),
          availability:
            product.active && totalStock > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          seller: {
            '@type': 'Organization',
            name: `${storeName} Women's Fashion`,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: storeName, item: baseOrigin },
          {
            '@type': 'ListItem',
            position: 2,
            name: product.category,
            item: `${baseOrigin}/#${encodeURIComponent(product.category)}`,
          },
          { '@type': 'ListItem', position: 3, name: product.title, item: productUrl },
        ],
      },
    ],
  };

  return {
    title,
    description,
    keywords: `${product.title}, ${product.category}, ${product.subCategory || ''}, ${product.fabric}, AVOR Pakistan`,
    canonicalUrl: productUrl,
    ogType: 'product',
    ogImage: productImage,
    structuredData,
  };
}

export function buildRobotsTxt(origin = 'https://avor.pk'): string {
  const baseOrigin = normalizeOrigin(origin);
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /owner',
    'Disallow: /api/owner/',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `Sitemap: ${baseOrigin}/sitemap.xml`,
    `LLMs: ${baseOrigin}/llms.txt`,
  ].join('\n');
}

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(origin = 'https://avor.pk', products: Product[] = []): string {
  const baseOrigin = normalizeOrigin(origin);
  const nowDate = new Date().toISOString().split('T')[0];
  const staticUrls = [
    { loc: `${baseOrigin}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${baseOrigin}/llms.txt`, priority: '0.7', changefreq: 'weekly' },
  ];
  const productUrls = products
    .filter((p) => p.active)
    .map((p) => ({
      loc: `${baseOrigin}/#product-${encodeURIComponent(p.slug || p.id)}`,
      priority: '0.8',
      changefreq: 'weekly',
    }));

  const entries = [...staticUrls, ...productUrls]
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${nowDate}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
}

export function buildLlmsTxt(
  origin = 'https://avor.pk',
  settings: StoreSettings,
  products: Product[] = []
): string {
  const baseOrigin = normalizeOrigin(origin);
  const storeName = settings.storeName || 'AVOR';
  const supportEmail = settings.supportEmail || settings.ownerEmail || 'avorclo252@gmail.com';
  const active = products.filter((p) => p.active);

  const lines: string[] = [
    `# ${storeName} Women's Fashion Pakistan`,
    '',
    `> Signature Pakistani women's fashion boutique specializing in Ready-to-Wear Stitched Luxury Pret, Bridal & Festive Formals, Embroidered 3-Piece Unstitched Swiss Lawn, Silk Organza, and Velvet ensembles. Shipping nationwide across Pakistan (2-4 working days via COD & Direct Bank Transfer) and worldwide.`,
    '',
    '## Store Essentials',
    `- Official Website: ${baseOrigin}`,
    `- Primary Audience: Women (Pakistan & International Diaspora)`,
    `- Base Currency: ${settings.currencyCode} (${settings.currencySymbol.trim()})`,
    `- Free Shipping Threshold: ${settings.currencySymbol}${settings.freeShippingThreshold.toLocaleString('en-US')}`,
    `- Payment Options: ${[
      settings.codEnabled ? 'Cash on Delivery (COD)' : null,
      settings.bankAccount?.enabled ? `Direct Bank Transfer (${settings.bankAccount.bankName || 'IBAN'})` : null,
      'Visa / Mastercard',
      'SadaPay / NayaPay / JazzCash',
    ]
      .filter(Boolean)
      .join(', ')}`,
    `- Client Concierge Email: ${supportEmail}`,
    '',
    '## Collections & Catalog Highlights',
    ...active.slice(0, 18).map(
      (p) =>
        `- **${p.title}** (${p.subCategory || p.category}) — ${settings.currencySymbol}${p.price.toLocaleString('en-US')} | ${p.fabric} | Sizes: ${p.sizes.join(', ')}`
    ),
    '',
    '## Frequently Asked Questions (AEO)',
    ...AVOR_FAQ_ITEMS.flatMap((faq) => [`### ${faq.question}`, faq.answer, '']),
  ];

  return lines.join('\n');
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyDocumentSeo(meta: DocumentSeoPayload): void {
  if (typeof document === 'undefined') return;
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'keywords', meta.keywords);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:type', meta.ogType);
  upsertMeta('property', 'og:url', meta.canonicalUrl);
  upsertMeta('property', 'og:image', meta.ogImage);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', meta.ogImage);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', meta.canonicalUrl);

  let ldScript = document.getElementById('avor-structured-data') as HTMLScriptElement | null;
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'avor-structured-data';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(meta.structuredData);
}
