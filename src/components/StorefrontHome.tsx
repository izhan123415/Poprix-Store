import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import gsap from 'gsap';
import { ensureGsapRegistered, prefersReducedMotion, revealOnScroll } from '../utils/gsapAnimations';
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

  const mainRef = useRef<HTMLElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const heroImageRef = useRef<HTMLImageElement | null>(null);
  const catSectionRef = useRef<HTMLElement | null>(null);
  const newArrivalsRef = useRef<HTMLElement | null>(null);
  const campaignSplitRef = useRef<HTMLElement | null>(null);
  const bestSellersRef = useRef<HTMLElement | null>(null);
  const duoSectionRef = useRef<HTMLElement | null>(null);
  const newsletterRef = useRef<HTMLElement | null>(null);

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
      const notInNew = active.filter((p) => !newArrivalsProducts.some((n) => n.id === p.id));
      const featuredFirst = [
        ...notInNew.filter((p) => p.featured !== false),
        ...notInNew.filter((p) => p.featured === false),
      ];
      return (featuredFirst.length >= 4 ? featuredFirst : active).slice(0, 4);
    }
    const matched = active.filter((p) => p.subCategory === bestSellerTab);
    return (matched.length > 0 ? matched : active).slice(0, 4);
  }, [products, bestSellerTab, newArrivalsProducts]);

  useEffect(() => {
    if (isFilteredCatalog || prefersReducedMotion() || !mainRef.current) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (heroImageRef.current) {
        gsap.fromTo(
          heroImageRef.current,
          { scale: 1.07 },
          { scale: 1, duration: 1.45, ease: 'power3.out', clearProps: 'transform' }
        );
      }
      if (heroContentRef.current) {
        gsap.fromTo(
          heroContentRef.current.children,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            stagger: 0.09,
            delay: 0.15,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      if (catSectionRef.current) {
        revealOnScroll('.avor-cat-tile', catSectionRef.current, {
          y: 26,
          stagger: 0.06,
          start: 'top 86%',
        });
      }
      if (newArrivalsRef.current) {
        revealOnScroll('.avor-new-card', newArrivalsRef.current, {
          y: 28,
          stagger: 0.07,
          start: 'top 85%',
        });
      }
      if (campaignSplitRef.current) {
        revealOnScroll('.avor-campaign-reveal', campaignSplitRef.current, {
          y: 28,
          stagger: 0.1,
          start: 'top 82%',
        });
      }
      if (bestSellersRef.current) {
        revealOnScroll('.avor-best-card', bestSellersRef.current, {
          y: 28,
          stagger: 0.07,
          start: 'top 85%',
        });
      }
      if (duoSectionRef.current) {
        revealOnScroll('.avor-duo-item', duoSectionRef.current, {
          y: 28,
          stagger: 0.1,
          start: 'top 84%',
        });
      }
      if (newsletterRef.current) {
        revealOnScroll('.avor-newsletter-inner', newsletterRef.current, {
          y: 24,
          start: 'top 88%',
        });
      }
    }, mainRef);

    return () => ctx.revert();
  }, [isFilteredCatalog]);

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
        message: 'Welcome to AVOR — you are subscribed to our private updates.',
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
    <main ref={mainRef} className="bg-white text-black">
      {isFilteredCatalog ? (
        <section className="w-full py-10 sm:py-14 min-h-[70vh]">
          <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 pb-6 mb-6">
            <div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-black/60 hover:text-black mb-3 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Storefront</span>
              </button>
              <h1
                className="text-2xl sm:text-4xl font-medium tracking-tight text-black"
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
              <span className="text-xs text-black/60 tabular-nums">
                {filteredCatalog.length} {filteredCatalog.length === 1 ? 'Piece' : 'Pieces'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort collection"
                className="px-4 py-2.5 text-xs font-medium bg-white/85 backdrop-blur-md text-black shadow-[0_6px_22px_rgba(0,0,0,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#104934]/40 cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-24 text-center bg-white">
              <p className="text-base font-medium text-black mb-2">
                No garments matched your selection
              </p>
              <p className="text-xs text-black/60 mb-7">
                Return to the full catalog to browse current AVOR collections.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] transition-colors cursor-pointer"
              >
                View All Collections
              </button>
            </div>
          ) : (
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-1 gap-y-8">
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
          {/* FULL-WIDTH FLAGSHIP CAMPAIGN HERO WITH FROSTED GLASS CTA PANEL */}
          <section className="relative bg-black text-white overflow-hidden">
            <div className="relative h-[540px] sm:h-[640px] lg:h-[740px] w-full overflow-hidden">
              <img
                ref={heroImageRef}
                src={currentSlide.image}
                alt={currentSlide.title}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = '1';
                    img.src = '/src/assets/images/hero_poprix_campaign_1796288216808.jpg';
                  }
                }}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />

              <div className="w-full px-6 sm:px-10 lg:px-14 absolute inset-0 flex flex-col justify-end pb-14 sm:pb-22">
                <div ref={heroContentRef} className="max-w-xl">
                  {settings.heroEyebrow && (
                    <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-white/85 mb-3">
                      {settings.heroEyebrow}
                    </p>
                  )}
                  <h1
                    className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-white leading-[1.06] mb-4"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentSlide.title}
                  </h1>
                  <p className="text-sm text-white/85 max-w-md mb-8 leading-relaxed">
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
                    className="group inline-flex items-center gap-3 px-8 py-4 bg-white/85 backdrop-blur-xl text-black text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#104934] hover:text-white transition-colors duration-300 shadow-[0_18px_40px_rgba(0,0,0,0.22)] cursor-pointer"
                  >
                    <span>{currentSlide.ctaLabel || 'SHOP NOW'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="absolute bottom-7 right-6 sm:right-10 flex items-center gap-2 bg-black/35 backdrop-blur-md px-3 py-2">
                  {slides.map((sl, idx) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Hero slide ${idx + 1}`}
                      className={`h-1 transition-all cursor-pointer ${
                        heroIndex % slides.length === idx
                          ? 'w-8 bg-white'
                          : 'w-3 bg-white/45 hover:bg-white/85'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SHOP BY CATEGORY — EDGE-TO-EDGE FULL-WIDTH TILES */}
          {vis.categoryStrip && (
            <section
              ref={catSectionRef}
              className="w-full py-12 lg:py-16 bg-white"
            >
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Shop by Category
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Clothing')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-[#104934] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  <span>Browse Clothing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-1 gap-y-4">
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
                    className="avor-cat-tile group text-left cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-white mb-2">
                      <img
                        src={item.image}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = '1';
                            img.src = '/src/assets/images/product_polo_emerald_1796288216364.jpg';
                          }
                        }}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/75 backdrop-blur-xl text-black flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-[0_8px_20px_rgba(0,0,0,0.12)]">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="px-2.5 text-[11px] sm:text-[12px] font-semibold tracking-tight text-black group-hover:text-[#104934] transition-colors">
                      {item.label}
                    </p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* NEW ARRIVALS — EDGE-TO-EDGE FULL-WIDTH REPRESENT STUDIO GRID */}
          <section ref={newArrivalsRef} id="new-arrivals" className="bg-white py-10 lg:py-14">
            <div className="w-full">
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  New Arrivals
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategory('New Arrivals')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#104934] transition-colors cursor-pointer"
                >
                  <span>View All New Arrivals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-1 gap-y-8">
                {newArrivalsProducts.map((product) => (
                  <div key={product.id} className="avor-new-card">
                    <ProductCard
                      product={product}
                      settings={settings}
                      countryCode={countryCode}
                      labelOverride="NEW ARRIVAL"
                      wishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={onToggleWishlist}
                      onSelectProduct={onSelectProduct}
                      onAddToCart={onAddToCart}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* JET BLACK CAMPAIGN SPLIT — EDGE-TO-EDGE FULL-BLEED CONTRAST */}
          <section ref={campaignSplitRef} className="bg-black text-white my-8 lg:my-12">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="avor-campaign-reveal lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-black group">
                <img
                  src={sectionImages.focusBanner}
                  alt="AVOR Winter Tailoring Campaign"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/src/assets/images/product_jacket_obsidian_1796288217206.jpg';
                    }
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="avor-campaign-reveal lg:col-span-5 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 space-y-5">
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-tight text-white leading-[1.12]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Winter Outerwear &amp; Heavyweight Fleece
                </h2>
                <p className="text-sm text-white/75 leading-relaxed">
                  Structured wool-blend overcoats, 480 GSM brushed hoodies, and 13.5oz rope-dyed
                  denim cut for crisp winter layering.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Outerwear')}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-black text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Shop Outerwear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Denim')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#104934] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-white hover:text-black transition-colors cursor-pointer"
                  >
                    <span>Shop Denim</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* BEST SELLERS — EDGE-TO-EDGE FULL-WIDTH REPRESENT STUDIO GRID */}
          <section ref={bestSellersRef} className="bg-white py-12 lg:py-16">
            <div className="w-full">
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-6 mb-6">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Best Sellers
                </h2>

                <div className="flex items-center gap-7 overflow-x-auto">
                  {BEST_SELLER_TABS.map((tab) => {
                    const active = bestSellerTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setBestSellerTab(tab.key)}
                        className={`relative pb-2 text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'text-[#104934]'
                            : 'text-black/55 hover:text-black'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {active && (
                          <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#104934]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-1 gap-y-8 mb-10">
                {bestSellerProducts.map((product) => (
                  <div key={product.id} className="avor-best-card">
                    <ProductCard
                      product={product}
                      settings={settings}
                      countryCode={countryCode}
                      wishlisted={wishlistIds.includes(product.id)}
                      onToggleWishlist={onToggleWishlist}
                      onSelectProduct={onSelectProduct}
                      onAddToCart={onAddToCart}
                    />
                  </div>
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
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#104934] transition-colors cursor-pointer"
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

          {/* EDITORIAL DUO LOOKBOOK — FULL-WIDTH KNITWEAR & LEATHER FOOTWEAR */}
          <section
            ref={duoSectionRef}
            className="w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16 bg-white"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="avor-duo-item lg:col-span-5 space-y-5">
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-tight text-black leading-[1.12]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Fine Merino Knitwear &amp; Calfskin Footwear
                </h2>
                <p className="text-sm text-black/65 leading-relaxed">
                  Extra-fine Australian merino sweaters paired with Goodyear-welted full-grain leather
                  Chelsea boots, built to hold clean lines season after season.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Sweaters')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-black hover:text-[#104934] underline underline-offset-4 cursor-pointer"
                  >
                    <span>Shop Knitwear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Footwear')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#104934] hover:text-black underline underline-offset-4 cursor-pointer"
                  >
                    <span>Shop Footwear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="avor-duo-item lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onSelectSubCategory('Sweaters')}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-white">
                    <img
                      src={sectionImages.moodKnits}
                      alt="AVOR Merino Knitwear"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/src/assets/images/product_knit_sweater_1796288219661.jpg';
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSubCategory('Footwear')}
                  className="group text-left mt-8 sm:mt-12 cursor-pointer"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-white">
                    <img
                      src={sectionImages.footwearBanner}
                      alt="AVOR Leather Footwear"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/src/assets/images/footwear_chelsea_boots_1796292611596.jpg';
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {/* MINIMAL NEWSLETTER BAND */}
      {vis.newsletter && (
        <section ref={newsletterRef} className="bg-white py-16 lg:py-22">
          <div className="avor-newsletter-inner max-w-xl mx-auto px-4 sm:px-6 text-center">
            <h3
              className="text-2xl sm:text-3xl font-medium text-black mb-2.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Stay in Style
            </h3>
            <p className="text-sm text-black/60 mb-7 max-w-md mx-auto leading-relaxed">
              Early access to seasonal drops, restocks, and private trunk releases.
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
                className="flex-1 px-5 py-3.5 text-xs bg-[#104934]/[0.05] text-black placeholder:text-black/45 focus:outline-none focus:bg-[#104934]/[0.09] transition-colors"
              />
              <button
                type="submit"
                className="px-8 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] transition-colors cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
            {newsletterStatus.type !== 'idle' && (
              <p
                className={`mt-4 text-xs font-medium inline-flex items-center gap-1.5 ${
                  newsletterStatus.type === 'success' ? 'text-[#104934]' : 'text-red-700'
                }`}
              >
                {newsletterStatus.type === 'success' && <Check className="w-3.5 h-3.5 text-[#104934]" />}
                <span>{newsletterStatus.message}</span>
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
