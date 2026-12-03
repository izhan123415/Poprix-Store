import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Layers,
  Scissors,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type {
  CountryCode,
  Product,
  ProductCategory,
  ProductColor,
  ProductSubCategory,
  StoreSettings,
} from '../types/store';
import {
  filterCatalogProducts,
  formatDisplayPrice,
  validateNewsletterEmail,
} from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface StorefrontHomeProps {
  products: Product[];
  settings: StoreSettings;
  activeCategory: ProductCategory | 'All';
  activeSubCategory: ProductSubCategory | 'All';
  searchQuery: string;
  countryCode: CountryCode;
  wishlistIds: string[];
  onToggleWishlist: (product: Product) => void;
  onSelectCategory: (cat: ProductCategory | 'All') => void;
  onSelectSubCategory: (sub: ProductSubCategory | 'All') => void;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => void;
}

const DEFAULT_CATEGORY_STRIP: {
  label: string;
  subCategory: ProductSubCategory;
  image: string;
}[] = [
  {
    label: 'POLOS',
    subCategory: 'Polos',
    image: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
  },
  {
    label: 'SHIRTS',
    subCategory: 'Shirts',
    image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
  },
  {
    label: 'SWEATSHIRTS & HOODIES',
    subCategory: 'Sweatshirts & Hoodies',
    image: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
  },
  {
    label: 'SWEATERS',
    subCategory: 'Sweaters',
    image: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
  },
  {
    label: 'OUTERWEAR',
    subCategory: 'Outerwear',
    image: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
  },
  {
    label: 'DENIM',
    subCategory: 'Denim',
    image: '/src/assets/images/denim_straight_indigo_1796292610560.jpg',
  },
];

const FOCUS_TABS: ProductSubCategory[] = ['Outerwear', 'Sweatshirts & Hoodies', 'Sweaters'];

const DENIM_FIT_CHIPS = ['All Fits', 'Baggy', 'Straight', 'Relaxed', 'Balloon'] as const;
type DenimFitFilter = (typeof DENIM_FIT_CHIPS)[number];

const MUST_HAVE_TABS: {
  label: string;
  subCategory: ProductSubCategory;
  fabricNote: string;
}[] = [
  {
    label: 'T-SHIRTS',
    subCategory: 'T-Shirts',
    fabricNote: '260 GSM Combed Jersey · Pre-Shrunk Collar',
  },
  {
    label: 'SHIRTS | SHACKETS',
    subCategory: 'Outerwear',
    fabricNote: 'Brushed Cotton Twill & Carded Wool Blends',
  },
  {
    label: 'POLOS',
    subCategory: 'Polos',
    fabricNote: '240 GSM Double-Knit Petit Piqué Cotton',
  },
  {
    label: 'TROUSERS',
    subCategory: 'Trousers',
    fabricNote: 'Tailored Pleated Wool-Blend & Twill Cuts',
  },
  {
    label: 'ACCESSORIES',
    subCategory: 'Accessories',
    fabricNote: 'Full-Grain Matte Leather & Brushed Suede Goods',
  },
];

export function StorefrontHome({
  products,
  settings,
  activeCategory,
  activeSubCategory,
  searchQuery,
  countryCode,
  wishlistIds,
  onToggleWishlist,
  onSelectCategory,
  onSelectSubCategory,
  onSearchChange,
  onSelectProduct,
  onAddToCart,
}: StorefrontHomeProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [focusTab, setFocusTab] = useState<ProductSubCategory>('Outerwear');
  const [denimFitFilter, setDenimFitFilter] = useState<DenimFitFilter>('All Fits');
  const [mustHaveTab, setMustHaveTab] = useState<ProductSubCategory>('T-Shirts');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [communityStart, setCommunityStart] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const slides =
    settings.heroSlides && settings.heroSlides.length > 0
      ? settings.heroSlides
      : [
          {
            id: 'default',
            title: settings.heroTitle,
            subtitle: settings.heroSubtitle,
            ctaLabel: settings.heroCtaLabel,
            image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
            targetFilter: 'All',
          },
        ];
  const currentSlide = slides[heroIndex % slides.length];

  const categoryStrip =
    settings.categoryStripItems && settings.categoryStripItems.length > 0
      ? settings.categoryStripItems
      : DEFAULT_CATEGORY_STRIP;

  const sectionImages = settings.sectionImages || {
    focusBanner: '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
    denimBanner: '/src/assets/images/product_denim_cargo_1796288218944.jpg',
    moodBasics: '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
    moodKnits: '/src/assets/images/product_knit_sweater_1796288219661.jpg',
    footwearBanner: '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg',
    promoBannerBg: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
    womenSplit: '/src/assets/images/denim_balloon_vintage_1796292611470.jpg',
    juniorsSplit: '/src/assets/images/product_polo_emerald_1796288216364.jpg',
  };

  const accent = settings.accentColor || '#4A3222';

  const isFilteredCatalog =
    activeCategory !== 'All' || activeSubCategory !== 'All' || searchQuery.trim().length > 0;

  const filteredCatalog = useMemo(
    () =>
      filterCatalogProducts(products, {
        category: activeCategory,
        subCategory: activeSubCategory,
        query: searchQuery,
        sortBy,
      }),
    [products, activeCategory, activeSubCategory, searchQuery, sortBy]
  );

  const focusProducts = useMemo(() => {
    const matched = products.filter((p) => p.active && p.subCategory === focusTab);
    return (matched.length > 0 ? matched : products.filter((p) => p.active)).slice(0, 3);
  }, [products, focusTab]);

  const allDenimProducts = useMemo(() => {
    return products.filter((p) => p.active && p.subCategory === 'Denim');
  }, [products]);

  const denimProducts = useMemo(() => {
    if (denimFitFilter === 'All Fits') {
      return allDenimProducts.slice(0, 4);
    }
    const needle = denimFitFilter.toLowerCase();
    const matched = allDenimProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        p.fit.toLowerCase().includes(needle) ||
        p.subtitle.toLowerCase().includes(needle)
    );
    return (matched.length > 0 ? matched : allDenimProducts).slice(0, 4);
  }, [allDenimProducts, denimFitFilter]);

  const footwearProducts = useMemo(() => {
    return products.filter((p) => p.active && p.subCategory === 'Footwear').slice(0, 3);
  }, [products]);

  const mustHaveProducts = useMemo(() => {
    const matched = products.filter((p) => p.active && p.subCategory === mustHaveTab);
    return (matched.length > 0 ? matched : products.filter((p) => p.active)).slice(0, 4);
  }, [products, mustHaveTab]);

  const activeMustHaveNote =
    MUST_HAVE_TABS.find((t) => t.subCategory === mustHaveTab)?.fabricNote ||
    'Essential silhouettes crafted for daily rotation';

  const communityCards = useMemo(() => {
    const pool = [
      {
        id: 'com1',
        image:
          sectionImages.promoBannerBg ||
          '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
        handle: '@poprix.lahore',
        product: products.find((p) => p.id === 'prod_overshirt_06') || products[0],
      },
      {
        id: 'com2',
        image:
          sectionImages.focusBanner ||
          '/src/assets/images/product_jacket_obsidian_1796288217206.jpg',
        handle: '@atelier.karachi',
        product: products.find((p) => p.id === 'prod_jacket_03') || products[0],
      },
      {
        id: 'com3',
        image:
          sectionImages.moodBasics ||
          '/src/assets/images/product_oversized_hoodie_1796288217124.jpg',
        handle: '@street.isb',
        product: products.find((p) => p.id === 'prod_hoodie_02') || products[0],
      },
      {
        id: 'com4',
        image:
          sectionImages.juniorsSplit ||
          '/src/assets/images/product_polo_emerald_1796288216364.jpg',
        handle: '@court.poprix',
        product: products.find((p) => p.id === 'prod_polo_01') || products[0],
      },
      {
        id: 'com5',
        image:
          sectionImages.moodKnits ||
          '/src/assets/images/product_knit_sweater_1796288219661.jpg',
        handle: '@knit.journal',
        product: products.find((p) => p.id === 'prod_knit_05') || products[0],
      },
      {
        id: 'com6',
        image:
          sectionImages.denimBanner ||
          '/src/assets/images/product_denim_cargo_1796288218944.jpg',
        handle: '@denim.studio',
        product: products.find((p) => p.id === 'prod_denim_04') || products[0],
      },
    ];
    return Array.from({ length: 5 }, (_, idx) => pool[(communityStart + idx) % pool.length]);
  }, [products, communityStart, sectionImages]);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateNewsletterEmail(newsletterEmail)) {
      setNewsletterStatus({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewsletterStatus({ type: 'error', message: data.error || 'Subscription failed.' });
        return;
      }
      setNewsletterEmail('');
      setNewsletterStatus({
        type: 'success',
        message: 'Thank you — you are on the POPRIX early access list.',
      });
    } catch {
      setNewsletterStatus({ type: 'error', message: 'Network error. Please try again.' });
    }
  };

  const resetAllFilters = () => {
    onSearchChange('');
    onSelectCategory('All');
    onSelectSubCategory('All');
    window.scrollTo(0, 0);
  };

  const vis = settings.sectionVisibility;

  return (
    <main className="bg-[#FAF7F2] text-[#1D1511]">
      {isFilteredCatalog ? (
        /* FILTERED COLLECTION / SEARCH CATALOG VIEW */
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 min-h-[70vh]">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E3D9CB]">
            <div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A6B5D] hover:text-[#4A3222] mb-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Editorial Home</span>
              </button>
              <h1
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1511]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {searchQuery.trim()
                  ? `Search Results: "${searchQuery}"`
                  : activeSubCategory !== 'All'
                  ? activeSubCategory
                  : activeCategory}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-[#7A6B5D] tabular-nums">
                {filteredCatalog.length} {filteredCatalog.length === 1 ? 'Piece' : 'Pieces'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort collection"
                className="px-3 py-2 text-xs font-medium bg-[#FAF7F2] border border-[#D4C7B7] text-[#1D1511]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-20 text-center bg-[#F2ECE3] border border-[#E3D9CB]">
              <p className="text-base font-semibold text-[#1D1511] mb-2">
                No pieces matched this selection
              </p>
              <p className="text-xs text-[#7A6B5D] mb-6">
                Reset your filters to explore the full POPRIX editorial collection.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                View All Collections
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10">
              {filteredCatalog.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  settings={settings}
                  countryCode={countryCode}
                  wishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        /* AWWWARDS / SHOPIFY WOOD-BROWN EDITORIAL STOREFRONT */
        <>
          {/* SECTION 1: FULL-BLEED EDITORIAL HERO */}
          <section className="relative bg-[#150E0A] text-white overflow-hidden">
            <div className="relative h-[500px] sm:h-[580px] lg:h-[640px] w-full">
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/20" />

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-white/85 mb-2.5">
                  {settings.heroEyebrow}
                </p>
                <h1
                  className="text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-white mb-4 max-w-3xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {currentSlide.title}
                </h1>
                <p className="text-xs sm:text-sm text-white/85 max-w-lg mb-7 leading-relaxed">
                  {currentSlide.subtitle}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (currentSlide.targetFilter && currentSlide.targetFilter !== 'All') {
                        onSelectSubCategory(currentSlide.targetFilter as ProductSubCategory);
                      } else {
                        const el = document.getElementById('categories-in-focus');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#FAF7F2] text-[#1D1511] text-xs font-semibold uppercase tracking-widest hover:bg-[#4A3222] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>{currentSlide.ctaLabel || 'Explore Collection'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Denim')}
                    className="inline-flex items-center gap-2 px-6 py-3 border border-white/50 bg-black/35 backdrop-blur-sm text-white text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-[#1D1511] transition-colors cursor-pointer"
                  >
                    <span>Explore Denim</span>
                  </button>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="absolute bottom-5 inset-x-0 flex items-center justify-center gap-2">
                  {slides.map((sl, idx) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Hero slide ${idx + 1}`}
                      className={`h-1.5 transition-all cursor-pointer ${
                        heroIndex % slides.length === idx ? 'w-7 bg-white' : 'w-2.5 bg-white/45'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 1B: POST-HERO ARCHITECTURAL CRAFT & SERVICE BAR (CRISP ICONS) */}
          <section className="bg-[#F2ECE3] border-b border-[#E3D9CB]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DFD5C7]">
              <div className="py-5 px-3 sm:px-6 flex items-center gap-3.5">
                <div className="w-9 h-9 bg-[#FAF7F2] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#4A3222]">
                  <Layers className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                    480 GSM Mill Cotton
                  </p>
                  <p className="text-[10px] text-[#7A6B5D] truncate">
                    Pre-shrunk heavyweight fleece &amp; knit
                  </p>
                </div>
              </div>

              <div className="py-5 px-3 sm:px-6 flex items-center gap-3.5">
                <div className="w-9 h-9 bg-[#FAF7F2] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#4A3222]">
                  <Scissors className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                    Tailored Silhouettes
                  </p>
                  <p className="text-[10px] text-[#7A6B5D] truncate">
                    Boxy, relaxed &amp; straight grading
                  </p>
                </div>
              </div>

              <div className="py-5 px-3 sm:px-6 flex items-center gap-3.5">
                <div className="w-9 h-9 bg-[#FAF7F2] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#4A3222]">
                  <Truck className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                    Global Dispatch &amp; COD
                  </p>
                  <p className="text-[10px] text-[#7A6B5D] truncate">
                    Same-day courier handoff
                  </p>
                </div>
              </div>

              <div className="py-5 px-3 sm:px-6 flex items-center gap-3.5">
                <div className="w-9 h-9 bg-[#FAF7F2] border border-[#DDD3C5] flex items-center justify-center shrink-0 text-[#4A3222]">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                    7-Day Size Exchange
                  </p>
                  <p className="text-[10px] text-[#7A6B5D] truncate">
                    Hassle-free fit guarantee
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: AWWWARDS / SHOPIFY CURATED DEPARTMENT LOOKBOOK STRIP */}
          {vis.categoryStrip && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1">
                    CURATED DEPARTMENTS
                  </p>
                  <h2
                    className="text-xl sm:text-2xl font-semibold text-[#1D1511]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Shop by Silhouette
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory('New Arrivals')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3222] hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>View Full Archive</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {categoryStrip.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onSelectSubCategory(item.subCategory)}
                    className="group relative aspect-[3/4] overflow-hidden bg-[#1D1511] border border-[#E3D9CB] hover:border-[#4A3222] transition-colors cursor-pointer text-left"
                  >
                    <img
                      src={item.image}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
                      <span className="px-1.5 py-0.5 bg-white/85 backdrop-blur-sm text-[#1D1511] text-[9px] font-mono font-semibold">
                        0{idx + 1}
                      </span>
                      <span className="w-6 h-6 bg-white/85 backdrop-blur-sm text-[#1D1511] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="absolute inset-x-3 bottom-3">
                      <span className="block text-white text-[11px] font-semibold tracking-[0.14em] uppercase">
                        {item.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-white/75 mt-0.5">
                        <span>Explore Drop</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 3: CATEGORIES IN FOCUS (WARM PARCHMENT EDITORIAL BAND) */}
          {vis.categoriesInFocus && (
            <section
              id="categories-in-focus"
              className="bg-[#F2ECE3] border-y border-[#E3D9CB] py-12 lg:py-16"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                <div className="lg:col-span-4 relative aspect-[3/4] lg:aspect-[3/4.35] overflow-hidden bg-[#221812] border border-[#D8CBB8]">
                  <img
                    src={sectionImages.focusBanner}
                    alt="POPRIX Seasonal Outerwear Focus"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-white/75 mb-1">
                      SEASONAL FOCUS
                    </p>
                    <p
                      className="text-2xl font-medium mb-3"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {focusTab}
                    </p>
                    <div className="border-t border-white/25 pt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[9px] font-semibold tracking-[0.16em] uppercase text-white/80">
                      <span>TAILORED SILHOUETTE</span>
                      <span>·</span>
                      <span>PRE-SHRUNK FINISH</span>
                      <span>·</span>
                      <span>REINFORCED SEAMS</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#7B5A44] mb-1">
                        ATELIER SPOTLIGHT
                      </p>
                      <h2
                        className="text-xl sm:text-2xl font-semibold text-[#1D1511]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {settings.sectionTitles.categoriesInFocus}
                      </h2>
                      <div className="flex items-center gap-6 mt-3 border-b border-[#D8CBB8]">
                        {FOCUS_TABS.map((tab) => {
                          const active = focusTab === tab;
                          return (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => setFocusTab(tab)}
                              className={`pb-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px whitespace-nowrap cursor-pointer ${
                                active
                                  ? 'text-[#4A3222] border-[#4A3222]'
                                  : 'text-[#7A6B5D] border-transparent hover:text-[#1D1511]'
                              }`}
                            >
                              {tab}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSubCategory(focusTab)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3222] hover:underline underline-offset-4 cursor-pointer"
                    >
                      <span>View All {focusTab}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {focusProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        settings={settings}
                        countryCode={countryCode}
                        wishlisted={wishlistIds.includes(product.id)}
                        onToggleWishlist={onToggleWishlist}
                        onSelectProduct={onSelectProduct}
                        onAddToCart={onAddToCart}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 4: NEW DENIM DROP (AUTHENTIC REAL DENIM PHOTOGRAPHY + INTERACTIVE FIT CHIPS) */}
          {vis.denimDrop && (
            <section className="relative bg-[#191411] text-white overflow-hidden py-16">
              <img
                src={sectionImages.denimBanner}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-32 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#191411]/85 via-[#191411]/70 to-[#191411]/90 pointer-events-none" />

              <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-white/70 mb-1">
                      DENIM ATELIER · ROPE-DYED INDIGO
                    </p>
                    <h2
                      className="text-xl sm:text-3xl font-semibold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {settings.sectionTitles.denimDrop}
                    </h2>
                    <p className="text-xs text-white/75 mt-1">
                      {settings.sectionTitles.denimSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Denim')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>Explore All Denim</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Wide Denim Feature Banner */}
                <div
                  onClick={() => onSelectSubCategory('Denim')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectSubCategory('Denim')}
                  className="relative h-56 sm:h-72 lg:h-80 w-full overflow-hidden bg-[#221914] border border-white/15 mb-6 cursor-pointer group"
                >
                  <img
                    src={sectionImages.denimBanner}
                    alt="POPRIX New Denim Drop"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />
                  <div className="absolute inset-y-0 left-6 sm:left-10 flex flex-col justify-center text-white max-w-lg">
                    <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-white/75 mb-2">
                      13.5 OZ ROPE INDIGO · STONE ENZYME WASH · STEEL HARDWARE
                    </span>
                    <p
                      className="text-2xl sm:text-4xl font-medium"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Baggy. Straight. Relaxed. Balloon.
                    </p>
                    <p className="text-xs text-white/75 mt-2 hidden sm:block">
                      Architectural trouser silhouettes finished with triple-stitched outseams and
                      heavy tack buttons.
                    </p>
                  </div>
                </div>

                {/* Clean Interactive Denim Fit Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-3 border-b border-white/15">
                  <div className="flex flex-wrap items-center gap-2">
                    {DENIM_FIT_CHIPS.map((fitChip) => {
                      const active = denimFitFilter === fitChip;
                      return (
                        <button
                          key={fitChip}
                          type="button"
                          onClick={() => setDenimFitFilter(fitChip)}
                          className={`px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                            active
                              ? 'bg-white text-[#191411] border-white'
                              : 'bg-black/35 text-white/80 border-white/25 hover:border-white hover:text-white'
                          }`}
                        >
                          {fitChip}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[11px] font-mono text-white/70">
                    Showing {denimProducts.length} silhouettes
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {denimProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      settings={settings}
                      countryCode={countryCode}
                      dark
                      wishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={onToggleWishlist}
                      onSelectProduct={onSelectProduct}
                      onAddToCart={onAddToCart}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 5: SHOP THE MOOD DUAL SPLIT */}
          {vis.shopTheMood && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1">
                    STYLING CAPSULES
                  </p>
                  <h2
                    className="text-xl sm:text-2xl font-semibold text-[#1D1511]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {settings.sectionTitles.shopTheMood}
                  </h2>
                  <p className="text-xs text-[#7A6B5D] mt-1">
                    Dress for the mood you&apos;re in. Explore curated silhouettes cut for warmth
                    and drape.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onSelectSubCategory('Sweatshirts & Hoodies')}
                  className="group relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#1D1511] border border-[#E3D9CB] text-left cursor-pointer"
                >
                  <img
                    src={sectionImages.moodBasics}
                    alt="Fall Basics"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/75 mb-1">
                        480 GSM COMBED FLEECE · ENZYME WASHED
                      </p>
                      <p
                        className="text-2xl sm:text-3xl font-medium"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Fall Basics
                      </p>
                      <p className="text-xs text-white/80 mt-1">
                        Heavyweight boxy hoodies &amp; daily jersey tees
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] text-[#1D1511] text-[10px] font-semibold uppercase tracking-wider shrink-0">
                      <span>Shop</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectSubCategory('Sweaters')}
                  className="group relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#1D1511] border border-[#E3D9CB] text-left cursor-pointer"
                >
                  <img
                    src={sectionImages.moodKnits}
                    alt="Knit Stories"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/75 mb-1">
                        12-GAUGE MERINO WOOL · RIBBED COLLAR
                      </p>
                      <p
                        className="text-2xl sm:text-3xl font-medium"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Knit Stories
                      </p>
                      <p className="text-xs text-white/80 mt-1">
                        Fine-gauge merino &amp; seasonal ribbed knitwear
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF7F2] text-[#1D1511] text-[10px] font-semibold uppercase tracking-wider shrink-0">
                      <span>Shop</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              </div>
            </section>
          )}

          {/* SECTION 6: FOOTWEAR CAPSULE (VIVID STUDIO BACKDROP + 3 REAL FOOTWEAR PHOTOS) */}
          {vis.footwearCapsule && (
            <section className="relative bg-[#211813] text-white overflow-hidden py-16">
              <img
                src={sectionImages.footwearBanner}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1A130F]/88 via-[#211813]/75 to-[#1A130F]/88 pointer-events-none" />

              <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-white/70 mb-1">
                      CRAFTED LASTS · STUDIO FOOTWEAR
                    </p>
                    <h2
                      className="text-xl sm:text-3xl font-semibold text-white"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {settings.sectionTitles.footwear}
                    </h2>
                    <p className="text-xs text-white/75 mt-1">
                      Structured boots, penny loafers, and paneled court trainers finished in
                      espresso and chalk.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Footwear')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>View All Footwear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Footwear Showcase Banner with Clean Glass Hairline Spec Strip */}
                <div
                  onClick={() => onSelectSubCategory('Footwear')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectSubCategory('Footwear')}
                  className="relative bg-[#19120D] border border-white/15 text-white overflow-hidden mb-7 cursor-pointer group"
                >
                  <img
                    src={sectionImages.footwearBanner}
                    alt="POPRIX Footwear Studio"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-[1.02] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/75" />

                  <div className="relative z-10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6">
                      <p className="text-[10px] font-semibold tracking-[0.25em] uppercase text-white/75 mb-2">
                        POPRIX FOOTWEAR STUDIO
                      </p>
                      <h3
                        className="text-2xl sm:text-3xl font-normal mb-3"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        Chelsea Boots, Loafers &amp; Court Trainers
                      </h3>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 text-white">
                        <span>Explore Footwear Capsule</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 bg-black/45 backdrop-blur-md divide-y sm:divide-y-0 sm:divide-x divide-white/15">
                      <div className="p-3.5">
                        <p className="text-[10px] font-mono text-white/60 mb-1">01.</p>
                        <p className="text-xs font-semibold text-white">Burnished Leather</p>
                        <p className="text-[10px] text-white/65 mt-0.5">
                          Matte grain &amp; split suede
                        </p>
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-mono text-white/60 mb-1">02.</p>
                        <p className="text-xs font-semibold text-white">Cushioned Footbed</p>
                        <p className="text-[10px] text-white/65 mt-0.5">
                          All-day memory support
                        </p>
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-mono text-white/60 mb-1">03.</p>
                        <p className="text-xs font-semibold text-white">Lugged Crepe Sole</p>
                        <p className="text-[10px] text-white/65 mt-0.5">
                          High-traction storm welt
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {footwearProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      settings={settings}
                      countryCode={countryCode}
                      dark
                      wishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={onToggleWishlist}
                      onSelectProduct={onSelectProduct}
                      onAddToCart={onAddToCart}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 7: MUST-HAVES TABBED PRODUCT GRID */}
          {vis.mustHaves && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="mb-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1">
                      ESSENTIAL ROTATION
                    </p>
                    <h2
                      className="text-xl sm:text-2xl font-semibold text-[#1D1511]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {settings.sectionTitles.mustHaves}
                    </h2>
                    <p className="text-xs text-[#7A6B5D] mt-1">{activeMustHaveNote}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 mt-5 border-b border-[#E3D9CB] overflow-x-auto">
                  {MUST_HAVE_TABS.map((tab) => {
                    const active = mustHaveTab === tab.subCategory;
                    return (
                      <button
                        key={tab.label}
                        type="button"
                        onClick={() => setMustHaveTab(tab.subCategory)}
                        className={`pb-2.5 text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                          active
                            ? 'text-[#4A3222] border-[#4A3222]'
                            : 'text-[#847567] border-transparent hover:text-[#1D1511]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-9">
                {mustHaveProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    settings={settings}
                    countryCode={countryCode}
                    wishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => onSelectSubCategory(mustHaveTab)}
                  className="inline-flex items-center gap-2 px-7 py-2.5 border border-[#4A3222] text-xs font-semibold uppercase tracking-widest text-[#4A3222] hover:bg-[#4A3222] hover:text-white transition-colors cursor-pointer"
                >
                  <span>View All {mustHaveTab}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          )}

          {/* SECTION 8: MID-PAGE CLEAN PROMO BANNER (NO GOLD FRAME) */}
          {vis.promoBanner && settings.promoBanner.enabled && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div
                onClick={() => onSelectCategory('New Arrivals')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelectCategory('New Arrivals')}
                className="relative h-64 sm:h-80 overflow-hidden bg-[#1B130E] text-white cursor-pointer group flex items-center justify-center text-center px-6"
              >
                <img
                  src={sectionImages.promoBannerBg}
                  alt={settings.promoBanner.headline}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/45" />
                <div className="relative z-10 max-w-xl">
                  <p className="text-[10px] font-semibold tracking-[0.28em] uppercase text-white/80 mb-2">
                    {settings.promoBanner.badgeText}
                  </p>
                  <p className="text-lg sm:text-2xl font-medium tracking-wider uppercase mb-1">
                    {settings.promoBanner.headline}
                  </p>
                  <h3
                    className="text-3xl sm:text-5xl font-bold tracking-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {settings.promoBanner.subheadline}
                  </h3>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 9: SHOPPABLE COMMUNITY LOOKBOOK GRID */}
          {vis.communityGrid && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="text-center mb-8">
                <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#7B5A44] mb-1">
                  WORN BY THE ATELIER COLLECTIVE
                </p>
                <h2
                  className="text-xl sm:text-2xl font-semibold tracking-[0.12em] uppercase text-[#1D1511]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {settings.sectionTitles.community}
                </h2>
                <p className="text-xs text-[#7A6B5D] mt-1">
                  Tap any look to inspect tailoring specs, fabric GSM, and shop the exact piece
                </p>
                <button
                  type="button"
                  onClick={() => onSelectCategory('New Arrivals')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A3222] underline underline-offset-4 mt-2.5 cursor-pointer"
                >
                  <span>Shop Featured Looks</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="relative">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {communityCards.map((card) => (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => card.product && onSelectProduct(card.product)}
                      className="group relative aspect-[3/4] overflow-hidden bg-[#221914] border border-[#E3D9CB] hover:border-[#4A3222] text-left cursor-pointer transition-colors"
                    >
                      <img
                        src={card.image}
                        alt={`Styled by ${card.handle}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/65 backdrop-blur-sm text-[10px] font-medium text-white">
                        {card.handle}
                      </div>

                      <div className="absolute inset-x-2.5 bottom-2.5 bg-black/70 backdrop-blur-md border border-white/15 p-2.5 flex items-center justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-wide truncate text-white">
                            {card.product?.title || 'POPRIX Piece'}
                          </p>
                          {card.product && (
                            <p className="text-[10px] text-white/80 tabular-nums mt-0.5">
                              {formatDisplayPrice(
                                card.product.price,
                                settings.currencyCode,
                                countryCode
                              )}
                            </p>
                          )}
                        </div>
                        <span className="w-6 h-6 bg-white text-[#1D1511] flex items-center justify-center shrink-0">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCommunityStart((s) => (s + 5) % 6)}
                  aria-label="Previous lookbook cards"
                  className="hidden lg:flex absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#FAF7F2] border border-[#D4C7B7] text-[#1D1511] items-center justify-center shadow-sm hover:bg-[#4A3222] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCommunityStart((s) => (s + 1) % 6)}
                  aria-label="Next lookbook cards"
                  className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#FAF7F2] border border-[#D4C7B7] text-[#1D1511] items-center justify-center shadow-sm hover:bg-[#4A3222] hover:text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* SECTION 10: THE POPRIX CRAFTSMANSHIP ATELIER (VISIBLE PHOTOGRAPHY BACKDROP, NO GOLD OUTLINES) */}
          <section className="relative bg-[#15100D] text-white overflow-hidden py-16 lg:py-20">
            <img
              src={currentSlide.image}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#140E0B]/90 via-[#140E0B]/70 to-[#140E0B]/90 pointer-events-none" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-[10px] font-semibold tracking-[0.28em] uppercase text-white/70">
                    THE POPRIX STANDARD
                  </p>
                  <h2
                    className="text-2xl sm:text-4xl font-normal tracking-tight text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Tailored Silhouette. Heavyweight Mill Cotton.
                  </h2>
                  <p className="text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
                    Every capsule is cut in numbered batches from combed 480 GSM fleece, 13.5oz
                    rope-dyed denim, and extra-fine merino knit — finished with discreet matte
                    hardware and shipped worldwide.
                  </p>
                </div>
                <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Men')}
                    className="px-6 py-2.5 bg-[#FAF7F2] text-[#1D1511] text-xs font-semibold uppercase tracking-widest hover:bg-[#4A3222] hover:text-white transition-colors cursor-pointer"
                  >
                    Shop Men
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Women')}
                    className="px-6 py-2.5 border border-white/45 bg-black/30 text-white text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-[#1D1511] transition-colors cursor-pointer"
                  >
                    Shop Women
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/15">
                <div className="flex items-start gap-3.5">
                  <Layers className="w-5 h-5 text-white/80 shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div>
                    <p className="text-sm font-semibold text-white mb-1">480 GSM &amp; 13.5oz Mills</p>
                    <p className="text-xs text-white/70 leading-relaxed">
                      Long-staple organic yarns brushed and enzyme-washed to hold structure wash
                      after wash.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Compass className="w-5 h-5 text-white/80 shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div>
                    <p className="text-sm font-semibold text-white mb-1">
                      Boxy, Relaxed &amp; Tailored Cuts
                    </p>
                    <p className="text-xs text-white/70 leading-relaxed">
                      Precision pattern grading engineered for clean shoulder drape and balanced
                      proportions.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Globe className="w-5 h-5 text-white/80 shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div>
                    <p className="text-sm font-semibold text-white mb-1">
                      Multi-Currency &amp; Express COD
                    </p>
                    <p className="text-xs text-white/70 leading-relaxed">
                      Same-day courier handoff with live regional currency pricing and 7-day size
                      exchanges.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 11: DUAL GENDER SPLIT (WOMEN / JUNIORS) */}
          {vis.genderSplit && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => onSelectCategory('Women')}
                  className="group relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#1D1511] border border-[#E3D9CB] text-left cursor-pointer"
                >
                  <img
                    src={sectionImages.womenSplit}
                    alt="POPRIX Women Collection"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/75 mb-1">
                        DRAPE &amp; TAILORING
                      </p>
                      <span className="text-xl sm:text-2xl font-semibold tracking-widest uppercase">
                        WOMEN
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCategory('Juniors')}
                  className="group relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#1D1511] border border-[#E3D9CB] text-left cursor-pointer"
                >
                  <img
                    src={sectionImages.juniorsSplit}
                    alt="POPRIX Juniors Collection"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                    <div>
                      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/75 mb-1">
                        NEXT-GEN CAPSULE
                      </p>
                      <span className="text-xl sm:text-2xl font-semibold tracking-widest uppercase">
                        JUNIORS
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </div>
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {/* SECTION 12: WARM PARCHMENT NEWSLETTER SIGNUP BAR */}
      {vis.newsletter && (
        <section className="border-t border-[#E3D9CB] bg-[#F2ECE3]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1">
                PRIVATE DISPATCH LIST
              </p>
              <h3
                className="text-xl sm:text-2xl font-semibold uppercase tracking-wide text-[#1D1511]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                BE THE FIRST TO KNOW
              </h3>
            </div>
            <div className="lg:col-span-7">
              <p className="text-[11px] font-medium tracking-wider uppercase text-[#7A6B5D] mb-4">
                GET AN UPDATE OF ALL OUR LATEST COLLECTIONS, DISCOUNTS &amp; ATELIER RELEASES
              </p>
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="ENTER YOUR EMAIL"
                  aria-label="Newsletter email address"
                  className="flex-1 border-b border-[#4A3222] py-2.5 text-xs tracking-wider uppercase bg-transparent text-[#1D1511] placeholder:text-[#9A8B7D] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-7 py-3 text-white text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: accent }}
                >
                  SIGN ME UP!
                </button>
              </form>
              {newsletterStatus.type !== 'idle' && (
                <p
                  className={`mt-2.5 text-xs font-medium flex items-center gap-1.5 ${
                    newsletterStatus.type === 'success' ? 'text-[#4A3222]' : 'text-red-700'
                  }`}
                >
                  {newsletterStatus.type === 'success' && <Check className="w-3.5 h-3.5" />}
                  <span>{newsletterStatus.message}</span>
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
