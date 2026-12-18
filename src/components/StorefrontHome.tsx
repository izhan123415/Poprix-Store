import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  CountryCode,
  Product,
  ProductColor,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreSettings,
} from '../types/store';
import { filterCatalogProducts } from '../utils/commerce';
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

type CollectionTab = 'All' | 'Stitched' | 'Unstitched' | 'Sale';

const COLLECTION_TABS: { key: CollectionTab; label: string }[] = [
  { key: 'All', label: 'All' },
  { key: 'Stitched', label: 'Stitched' },
  { key: 'Unstitched', label: 'Unstitched' },
  { key: 'Sale', label: 'Sale' },
];

const VIDEO_URL_PATTERN = /\.(mp4|m4v|webm|mov|ogg|ogv)(\?.*)?$/i;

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
  const [heroPaused, setHeroPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState<Record<string, boolean>>({});
  const [collectionTab, setCollectionTab] = useState<CollectionTab>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const mainRef = useRef<HTMLElement | null>(null);

  const slides =
    settings.heroSlides && settings.heroSlides.length > 0
      ? settings.heroSlides
      : [
          {
            id: 'default',
            title: settings.heroTitle,
            subtitle: settings.heroSubtitle,
            ctaLabel: settings.heroCtaLabel || 'Shop Now',
            image: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
            targetFilter: 'All',
          },
        ];
  const currentSlide = slides[heroIndex % slides.length];

  const activeVideoSrc = (() => {
    if (videoFailed[currentSlide.id]) return '';
    if (currentSlide.videoUrl && currentSlide.videoUrl.trim()) return currentSlide.videoUrl.trim();
    if (currentSlide.image && VIDEO_URL_PATTERN.test(currentSlide.image)) return currentSlide.image;
    return '';
  })();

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

  const shopCollectionProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (collectionTab === 'All') {
      return active.slice(0, 8);
    }
    if (collectionTab === 'Sale') {
      const saleItems = active.filter(
        (p) => Boolean(p.compareAtPrice) && (p.compareAtPrice ?? 0) > p.price
      );
      return (saleItems.length > 0 ? saleItems : active).slice(0, 8);
    }
    const matched = active.filter(
      (p) =>
        p.category === collectionTab ||
        (p.subCategory || '').toLowerCase().includes(collectionTab.toLowerCase())
    );
    return (matched.length > 0 ? matched : active).slice(0, 8);
  }, [products, collectionTab]);

  useEffect(() => {
    if (isFilteredCatalog || heroPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % slides.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [isFilteredCatalog, heroPaused, slides.length]);

  const resetAllFilters = () => {
    onSearchChange('');
    onSelectCategory('All');
    onSelectSubCategory('All');
    window.scrollTo(0, 0);
  };

  return (
    <main ref={mainRef} className="bg-[#F9F7F3] text-[#3A2C26]">
      {isFilteredCatalog ? (
        <section className="w-full py-10 sm:py-14 min-h-[70vh]">
          <div className="w-full px-4 sm:px-6 lg:px-10 flex flex-wrap items-end justify-between gap-4 pb-6 mb-6">
            <div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6F63] hover:text-[#3A2C26] mb-3 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Home</span>
              </button>
              <h1
                className="text-2xl sm:text-4xl font-medium tracking-tight text-[#3A2C26]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {searchQuery.trim()
                  ? `"${searchQuery}"`
                  : activeSubCategory !== 'All'
                  ? activeSubCategory
                  : activeCategory === 'Sale'
                  ? 'Sale'
                  : activeCategory}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-[#3A2C26]/60 tabular-nums">
                {filteredCatalog.length} {filteredCatalog.length === 1 ? 'Item' : 'Items'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort collection"
                className="px-3.5 py-2 text-xs font-medium bg-white text-[#3A2C26] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-24 text-center px-4">
              <p className="text-base font-medium text-[#3A2C26] mb-2">
                No suits matched your selection
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 px-7 py-3 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                View All
              </button>
            </div>
          ) : (
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-[3px] gap-y-7 sm:gap-y-8 px-0">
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
          {/* 1. CLEAN FULL-BLEED HERO (VIDEO OR IMAGE) */}
          <section
            aria-label="Featured seasonal campaigns"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            className="relative bg-[#1E1613] text-[#F9F7F3] overflow-hidden"
          >
            <div className="relative h-[calc(100svh-90px)] min-h-[540px] w-full overflow-hidden">
              {activeVideoSrc ? (
                <video
                  key={activeVideoSrc}
                  src={activeVideoSrc}
                  poster={currentSlide.image}
                  autoPlay
                  muted
                  loop
                  playsInline
                  onError={() =>
                    setVideoFailed((prev) => ({ ...prev, [currentSlide.id]: true }))
                  }
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <img
                  key={currentSlide.id}
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/src/assets/images/hero_womens_couture_1797526561879.jpg';
                    }
                  }}
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1613]/82 via-[#1E1613]/42 sm:via-[#1E1613]/20 to-transparent pointer-events-none" />

              {/* Bare Vector Prev / Next Arrows — Zero Box, Zero Border */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                    aria-label="Previous campaign slide"
                    className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 p-2 text-[#F9F7F3]/85 hover:text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-7 h-7" strokeWidth={1.35} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % slides.length)}
                    aria-label="Next campaign slide"
                    className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 p-2 text-[#F9F7F3]/85 hover:text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-7 h-7" strokeWidth={1.35} />
                  </button>
                </>
              )}

              {/* Minimal Editorial Copy & CTA */}
              <div className="w-full px-5 sm:px-8 lg:px-12 absolute inset-0 flex flex-col justify-end pb-11 sm:pb-14 z-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="max-w-xl">
                    <h1
                      className="text-[clamp(2.4rem,5vw,4.5rem)] font-medium tracking-tight text-[#F9F7F3] leading-[1.02] mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {currentSlide.title}
                    </h1>
                    {currentSlide.subtitle && (
                      <p className="text-sm text-[#F9F7F3]/92 mb-6 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                        {currentSlide.subtitle}
                      </p>
                    )}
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
                      className="px-7 py-3.5 bg-[#F9F7F3] text-[#1E1613] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#D9A7A7] transition-colors cursor-pointer"
                    >
                      {currentSlide.ctaLabel || 'Shop Now'}
                    </button>
                  </div>

                  {/* Bare Slide Index Numbers — Zero Box, Zero Border */}
                  {slides.length > 1 && (
                    <div className="flex items-center gap-4">
                      {slides.map((sl, idx) => {
                        const isActive = heroIndex % slides.length === idx;
                        return (
                          <button
                            key={sl.id}
                            type="button"
                            onClick={() => setHeroIndex(idx)}
                            aria-label={`Hero slide ${idx + 1}: ${sl.title}`}
                            className={`text-xs font-mono tracking-[0.14em] tabular-nums pb-1 transition-all cursor-pointer ${
                              isActive
                                ? 'text-white underline underline-offset-8 decoration-1'
                                : 'text-white/55 hover:text-white'
                            }`}
                          >
                            0{idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 2. NEW ARRIVALS — CLEAN BORDERLESS SHOPIFY GRID */}
          <section id="new-arrivals" className="bg-[#F9F7F3] px-0 pt-10 pb-8 lg:pt-14 lg:pb-12">
            <div className="flex items-baseline justify-between gap-4 mb-4 px-3 sm:px-5">
              <h2
                className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                New Arrivals
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('New Arrivals')}
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.12em] uppercase text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-[3px] gap-y-7 sm:gap-y-8">
              {newArrivalsProducts.map((product) => (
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
          </section>

          {/* 3. SHOP COLLECTION — SIMPLE FILTERABLE GRID */}
          <section className="bg-[#F9F7F3] px-0 pt-4 pb-14 lg:pt-6 lg:pb-20">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4 px-3 sm:px-5">
              <h2
                className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Shop Collection
              </h2>

              <div className="flex items-center gap-6 overflow-x-auto">
                {COLLECTION_TABS.map((tab) => {
                  const active = collectionTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCollectionTab(tab.key)}
                      className={`pb-1 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'text-[#3A2C26] underline underline-offset-8 decoration-1'
                          : 'text-[#3A2C26]/55 hover:text-[#3A2C26]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-[3px] gap-y-7 sm:gap-y-8 mb-10">
              {shopCollectionProducts.map((product) => (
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
                  onSelectCategory(collectionTab === 'All' ? 'Clothing' : collectionTab)
                }
                className="px-9 py-3.5 bg-[#1E1613] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                View All Suits
              </button>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
