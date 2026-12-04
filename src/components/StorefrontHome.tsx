import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Feather,
  Layers,
  Scissors,
} from 'lucide-react';
import type {
  CountryCode,
  Product,
  ProductColor,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreSettings,
} from '../types/store';
import { filterCatalogProducts, validateNewsletterEmail } from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface StorefrontHomeProps {
  products: Product[];
  settings: StoreSettings;
  activeCategory: StoreCategoryFilter;
  activeSubCategory: ProductSubCategory | 'All';
  searchQuery: string;
  countryCode: CountryCode;
  wishlistIds: string[];
  onToggleWishlist: (product: Product) => void;
  onSelectCategory: (cat: StoreCategoryFilter) => void;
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

const DEFAULT_CATEGORIES: {
  label: string;
  subCategory: ProductSubCategory;
  targetCategory?: StoreCategoryFilter;
  image: string;
}[] = [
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
];

type BestSellerFilter = 'All' | 'Outerwear' | 'Denim' | 'Footwear';
const BEST_SELLER_TABS: { key: BestSellerFilter; label: string }[] = [
  { key: 'All', label: 'Signature' },
  { key: 'Outerwear', label: 'Outerwear' },
  { key: 'Denim', label: 'Denim' },
  { key: 'Footwear', label: 'Footwear' },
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
  const [bestSellerTab, setBestSellerTab] = useState<BestSellerFilter>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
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
            ctaLabel: settings.heroCtaLabel || 'SHOP NOW',
            image: '/src/assets/images/hero_poprix_campaign_1796288216808.jpg',
            targetFilter: 'All',
          },
        ];
  const currentSlide = slides[heroIndex % slides.length];

  const categoryCards =
    settings.categoryStripItems && settings.categoryStripItems.length > 0
      ? settings.categoryStripItems
      : DEFAULT_CATEGORIES;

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

  const newArrivalsProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    const tagged = active.filter(
      (p) =>
        p.category === 'New Arrivals' ||
        (p.badgeText || '').toLowerCase().includes('new')
    );
    const ordered = [...tagged, ...active.filter((p) => !tagged.includes(p))];
    return ordered.slice(0, 4);
  }, [products]);

  const bestSellerProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (bestSellerTab === 'All') {
      const signature = active.filter((p) => !newArrivalsProducts.some((n) => n.id === p.id));
      return (signature.length >= 4 ? signature : active).slice(0, 4);
    }
    const matched = active.filter((p) => p.subCategory === bestSellerTab);
    return (matched.length > 0 ? matched : active).slice(0, 4);
  }, [products, bestSellerTab, newArrivalsProducts]);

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
        message: 'Welcome to POPRIX — you are subscribed to our private updates.',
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
    <main className="bg-[#F7F5F0] text-[#252720]">
      {isFilteredCatalog ? (
        /* FILTERED COLLECTION / SEARCH CATALOG VIEW */
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 min-h-[70vh]">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E6E0D6]">
            <div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77736C] hover:text-[#252720] mb-3 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Editorial Home</span>
              </button>
              <h1
                className="text-2xl sm:text-4xl font-medium tracking-tight text-[#252720]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {searchQuery.trim()
                  ? `Search: "${searchQuery}"`
                  : activeSubCategory !== 'All'
                  ? activeSubCategory
                  : activeCategory === 'Sale'
                  ? 'Seasonal Sale'
                  : activeCategory}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-[#77736C] tabular-nums">
                {filteredCatalog.length} {filteredCatalog.length === 1 ? 'Piece' : 'Pieces'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort collection"
                className="px-3.5 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-20 text-center bg-[#FFFFFF] border border-[#E6E0D6]">
              <p className="text-base font-medium text-[#252720] mb-2">
                No garments matched your selection
              </p>
              <p className="text-xs text-[#77736C] mb-6">
                Return to the full catalog to browse current POPRIX collections.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#22231F] transition-colors cursor-pointer"
              >
                View All Collections
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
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
        <>
          {/* SECTION 4: FULL-WIDTH EDITORIAL HERO */}
          <section className="relative bg-[#22231F] text-[#F7F5F0] overflow-hidden">
            <div className="relative h-[500px] sm:h-[600px] lg:h-[680px] w-full">
              <img
                src={currentSlide.image}
                alt={currentSlide.title}
                className="w-full h-full object-cover object-center transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#22231F]/70 via-[#22231F]/25 to-[#22231F]/15" />

              <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 absolute inset-0 flex flex-col justify-end pb-14 sm:pb-20">
                <div className="max-w-xl editorial-fade-up">
                  <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#F7F5F0]/85 mb-3">
                    {settings.heroEyebrow}
                  </p>
                  <h1
                    className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#FFFFFF] leading-[1.08] mb-4"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentSlide.title}
                  </h1>
                  <p className="text-sm text-[#F7F5F0]/85 max-w-md mb-7 leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (currentSlide.targetFilter && currentSlide.targetFilter !== 'All') {
                        onSelectSubCategory(currentSlide.targetFilter as ProductSubCategory);
                      } else {
                        const el = document.getElementById('new-arrivals');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.18em] border border-[#F7F5F0]/25 hover:bg-[#FFFFFF] hover:text-[#252720] transition-colors cursor-pointer"
                  >
                    <span>SHOP NOW</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="absolute bottom-6 right-6 sm:right-10 flex items-center gap-2">
                  {slides.map((sl, idx) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Hero slide ${idx + 1}`}
                      className={`h-1 transition-all cursor-pointer ${
                        heroIndex % slides.length === idx
                          ? 'w-7 bg-[#FFFFFF]'
                          : 'w-2.5 bg-[#F7F5F0]/45 hover:bg-[#F7F5F0]/75'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 5: SHOP BY CATEGORY (6 EDITORIAL CARDS) */}
          {vis.categoryStrip && (
            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A58B65] mb-1.5">
                    CURATED DEPARTMENTS
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-medium text-[#252720]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Shop by Category
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Clothing')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#252720] hover:text-[#A58B65] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  <span>Browse Full Clothing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {categoryCards.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.targetCategory) {
                        onSelectCategory(item.targetCategory);
                      } else {
                        onSelectSubCategory(item.subCategory);
                      }
                    }}
                    className="group text-left cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#FFFFFF] border border-[#E6E0D6] group-hover:border-[#A58B65] transition-colors mb-3">
                      <img
                        src={item.image}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 right-2.5 w-7 h-7 bg-[#FFFFFF]/90 text-[#252720] border border-[#E6E0D6] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="text-xs font-medium tracking-wide text-[#252720] group-hover:text-[#A58B65] transition-colors">
                      {item.label}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 6: NEW ARRIVALS (4-COL DESKTOP / 2-COL MOBILE GRID) */}
          <section
            id="new-arrivals"
            className="bg-[#FFFFFF] border-y border-[#E6E0D6] py-16 lg:py-20"
          >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A58B65] mb-1.5">
                    SEASONAL RELEASE
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-medium text-[#252720]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    New Arrivals
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCategory('New Arrivals')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720] text-xs font-medium hover:border-[#252720] transition-colors cursor-pointer"
                >
                  <span>View All New Arrivals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
                {newArrivalsProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    settings={settings}
                    countryCode={countryCode}
                    labelOverride="New Arrival"
                    wishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 7: EDITORIAL FASHION CAMPAIGN SECTION */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#FFFFFF] border border-[#E6E0D6] group">
                <img
                  src={sectionImages.focusBanner}
                  alt="POPRIX Winter Tailoring Campaign"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>

              <div className="lg:col-span-5 lg:pl-4 space-y-5">
                <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A58B65]">
                  EDITORIAL CAMPAIGN · ISSUE 04
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-tight text-[#252720] leading-[1.15]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Quiet Architecture for Modern Daily Wear
                </h2>
                <p className="text-sm text-[#77736C] leading-relaxed">
                  Designed between clean tailoring and effortless drape, each POPRIX capsule pairs
                  structured wool-blend outerwear with enzyme-washed 480 GSM fleece and 13.5oz
                  rope-dyed indigo denim.
                </p>
                <p className="text-sm text-[#77736C] leading-relaxed">
                  Cut in small numbered runs, our silhouettes favor enduring proportions and muted
                  tactile neutrals over fleeting seasonal excess.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Outerwear')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#22231F] transition-colors cursor-pointer"
                  >
                    <span>Explore Campaign</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Denim')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#F7F5F0] border border-[#252720] text-[#252720] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
                  >
                    <span>Denim Capsule</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 8: BEST SELLERS */}
          <section className="bg-[#FFFFFF] border-y border-[#E6E0D6] py-16 lg:py-20">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#A58B65] mb-1.5">
                    CLIENT FAVORITES
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-medium text-[#252720]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Best Sellers
                  </h2>
                </div>

                <div className="flex items-center gap-6 border-b border-[#E6E0D6] overflow-x-auto">
                  {BEST_SELLER_TABS.map((tab) => {
                    const active = bestSellerTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setBestSellerTab(tab.key)}
                        className={`pb-2.5 text-xs font-medium tracking-wider uppercase whitespace-nowrap border-b-2 -mb-px transition-colors cursor-pointer ${
                          active
                            ? 'text-[#252720] border-[#252720]'
                            : 'text-[#77736C] border-transparent hover:text-[#252720]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 mb-10">
                {bestSellerProducts.map((product) => (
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
                  onClick={() =>
                    bestSellerTab === 'All'
                      ? onSelectCategory('Clothing')
                      : onSelectSubCategory(bestSellerTab)
                  }
                  className="inline-flex items-center gap-2 px-7 py-3 bg-[#F7F5F0] border border-[#252720] text-[#252720] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#252720] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  <span>
                    {bestSellerTab === 'All'
                      ? 'Shop Full Collection'
                      : `Explore All ${bestSellerTab}`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 9: BRAND EXPERIENCE & CRAFTSMANSHIP */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A58B65] mb-2">
                    THE POPRIX STANDARD
                  </p>
                  <h2
                    className="text-3xl sm:text-4xl font-medium tracking-tight text-[#252720] leading-[1.15] mb-4"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Crafted in Tactile Fibers. Tailored for Longevity.
                  </h2>
                  <p className="text-sm text-[#77736C] leading-relaxed max-w-xl">
                    Every garment begins at partner textile mills—selecting long-staple Egyptian
                    cotton, extra-fine 12-gauge Australian merino, and heavyweight brushed fleece
                    built to retain shape across seasons.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#E6E0D6]">
                  <div className="py-5 pr-4 border-b border-[#E6E0D6] space-y-1.5">
                    <div className="flex items-center gap-2 text-[#A58B65]">
                      <Layers className="w-4 h-4" strokeWidth={1.65} />
                      <span className="text-[10px] font-mono uppercase">01 · Mill Quality</span>
                    </div>
                    <p className="text-sm font-medium text-[#252720]">480 GSM &amp; 13.5oz Fabrics</p>
                    <p className="text-xs text-[#77736C] leading-relaxed">
                      Pre-shrunk enzyme washes for enduring hand-feel and structure.
                    </p>
                  </div>

                  <div className="py-5 sm:pl-5 border-b border-[#E6E0D6] space-y-1.5">
                    <div className="flex items-center gap-2 text-[#A58B65]">
                      <Scissors className="w-4 h-4" strokeWidth={1.65} />
                      <span className="text-[10px] font-mono uppercase">02 · Tailoring</span>
                    </div>
                    <p className="text-sm font-medium text-[#252720]">Contemporary Silhouettes</p>
                    <p className="text-xs text-[#77736C] leading-relaxed">
                      Clean shoulder drops and balanced proportions tailored for layering.
                    </p>
                  </div>

                  <div className="py-5 pr-4 border-b sm:border-b-0 border-[#E6E0D6] space-y-1.5">
                    <div className="flex items-center gap-2 text-[#A58B65]">
                      <Feather className="w-4 h-4" strokeWidth={1.65} />
                      <span className="text-[10px] font-mono uppercase">03 · Comfort</span>
                    </div>
                    <p className="text-sm font-medium text-[#252720]">Breathable Daily Ease</p>
                    <p className="text-xs text-[#77736C] leading-relaxed">
                      Natural breathable linings and soft brushed seams against skin.
                    </p>
                  </div>

                  <div className="py-5 sm:pl-5 space-y-1.5">
                    <div className="flex items-center gap-2 text-[#A58B65]">
                      <Clock className="w-4 h-4" strokeWidth={1.65} />
                      <span className="text-[10px] font-mono uppercase">04 · Longevity</span>
                    </div>
                    <p className="text-sm font-medium text-[#252720]">Timeless Palette</p>
                    <p className="text-xs text-[#77736C] leading-relaxed">
                      Mineral ivory, charcoal, and warm stone tones built to outlast trends.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <div className="aspect-[3/4] overflow-hidden bg-[#FFFFFF] border border-[#E6E0D6]">
                  <img
                    src={sectionImages.moodKnits}
                    alt="POPRIX Merino Knitwear Craft"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[3/4] overflow-hidden bg-[#FFFFFF] border border-[#E6E0D6] mt-6 sm:mt-10">
                  <img
                    src={sectionImages.footwearBanner}
                    alt="POPRIX Leather Footwear Finish"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* SECTION 10: MINIMALIST NEWSLETTER ("Stay in Style") */}
      {vis.newsletter && (
        <section className="bg-[#FFFFFF] border-t border-[#E6E0D6]">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 lg:py-20 text-center">
            <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#A58B65] mb-2">
              PRIVATE DISPATCH
            </p>
            <h3
              className="text-2xl sm:text-3xl font-medium text-[#252720] mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Stay in Style
            </h3>
            <p className="text-sm text-[#77736C] mb-7 max-w-md mx-auto leading-relaxed">
              Discover new collections, exclusive updates and the latest fashion trends.
            </p>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Newsletter email address"
                className="flex-1 px-4 py-3 text-xs bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720] placeholder:text-[#77736C] focus:outline-none focus:border-[#252720]"
              />
              <button
                type="submit"
                className="px-7 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#22231F] transition-colors cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
            {newsletterStatus.type !== 'idle' && (
              <p
                className={`mt-3 text-xs font-medium inline-flex items-center gap-1.5 ${
                  newsletterStatus.type === 'success' ? 'text-[#252720]' : 'text-red-700'
                }`}
              >
                {newsletterStatus.type === 'success' && <Check className="w-3.5 h-3.5 text-[#A58B65]" />}
                <span>{newsletterStatus.message}</span>
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
