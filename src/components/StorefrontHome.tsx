import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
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
import { AVOR_FAQ_ITEMS } from '../utils/seo';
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
    label: 'Stitched Suits',
    subCategory: '3-Piece Stitched',
    targetCategory: 'Stitched',
    image: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
  },
  {
    label: 'Unstitched 3-Pc',
    subCategory: '3-Piece Unstitched',
    targetCategory: 'Unstitched',
    image: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
  },
  {
    label: 'Luxury Pret',
    subCategory: 'Luxury Pret',
    targetCategory: 'Luxury Pret',
    image: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
  },
  {
    label: 'Festive Formals',
    subCategory: 'Festive Formals',
    targetCategory: 'Formals',
    image: '/src/assets/images/stitched_blush_formal_1797526563596.jpg',
  },
  {
    label: 'Co-Ords & Kurtis',
    subCategory: 'Co-Ords & Kurtis',
    image: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
  },
  {
    label: 'Dupattas & Shawls',
    subCategory: 'Dupattas & Shawls',
    targetCategory: 'Accessories',
    image: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg',
  },
];

type BestSellerFilter =
  | 'All'
  | '3-Piece Stitched'
  | '3-Piece Unstitched'
  | 'Festive Formals';

const BEST_SELLER_TABS: { key: BestSellerFilter; label: string }[] = [
  { key: 'All', label: 'Signature' },
  { key: '3-Piece Stitched', label: '3-Piece Stitched' },
  { key: '3-Piece Unstitched', label: '3-Piece Unstitched' },
  { key: 'Festive Formals', label: 'Festive Formals' },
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
  const [heroPaused, setHeroPaused] = useState(false);
  const [bestSellerTab, setBestSellerTab] = useState<BestSellerFilter>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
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
            ctaLabel: settings.heroCtaLabel || 'SHOP COLLECTION',
            image: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
            targetFilter: 'All',
          },
        ];
  const currentSlide = slides[heroIndex % slides.length];

  const categoryCards =
    settings.categoryStripItems && settings.categoryStripItems.length > 0
      ? settings.categoryStripItems
      : DEFAULT_CATEGORIES;

  const sectionImages = settings.sectionImages || {
    focusBanner: '/src/assets/images/stitched_blush_formal_1797526563596.jpg',
    denimBanner: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
    moodBasics: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
    moodKnits: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
    footwearBanner: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg',
    promoBannerBg: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
    womenSplit: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
    juniorsSplit: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg',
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

  useEffect(() => {
    if (isFilteredCatalog || heroPaused || slides.length <= 1 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isFilteredCatalog, heroPaused, slides.length]);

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
        message: "Welcome to AVOR Women's Fashion — you are subscribed to our private updates.",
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
    <main ref={mainRef} className="bg-[#F9F7F3] text-[#3A2C26]">
      {isFilteredCatalog ? (
        <section className="w-full py-10 sm:py-14 min-h-[70vh]">
          <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 pb-6 mb-6 border-b border-[#D7C2A8]/45">
            <div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6F63] hover:text-[#3A2C26] mb-3 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Storefront</span>
              </button>
              <h1
                className="text-2xl sm:text-4xl font-medium tracking-tight text-[#3A2C26]"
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
              <span className="text-xs text-[#3A2C26]/65 tabular-nums">
                {filteredCatalog.length} {filteredCatalog.length === 1 ? 'Suit' : 'Suits'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
                aria-label="Sort collection"
                className="px-4 py-2.5 text-xs font-medium bg-white border border-[#D7C2A8]/60 text-[#3A2C26] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6F63]/40 cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-24 text-center bg-[#F9F7F3]">
              <p className="text-base font-medium text-[#3A2C26] mb-2">
                No ensembles matched your selection
              </p>
              <p className="text-xs text-[#3A2C26]/65 mb-7">
                Return to the full catalog to browse AVOR stitched and unstitched collections.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-7 py-3.5 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                View All Collections
              </button>
            </div>
          ) : (
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-8 px-1 sm:px-2">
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
          {/* FULL-WIDTH FLAGSHIP COUTURE CAMPAIGN HERO */}
          <section
            aria-label="Featured seasonal campaigns"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            onFocus={() => setHeroPaused(true)}
            onBlur={() => setHeroPaused(false)}
            className="relative bg-[#3A2C26] text-[#F9F7F3] overflow-hidden border-b border-[#D7C2A8]/35"
          >
            <div className="relative h-[560px] sm:h-[640px] lg:h-[740px] w-full overflow-hidden">
              <img
                key={currentSlide.id}
                ref={heroImageRef}
                src={currentSlide.image}
                alt={currentSlide.title}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = '1';
                    img.src = '/src/assets/images/hero_womens_couture_1797526561879.jpg';
                  }
                }}
                className="w-full h-full object-cover object-center editorial-fade-up"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#241A15]/92 via-[#241A15]/46 to-[#241A15]/15 sm:bg-gradient-to-r sm:from-[#241A15]/84 sm:via-[#241A15]/40 sm:to-transparent" />

              {/* Hairline Editorial Carousel Navigation Arrows */}
              {slides.length > 1 && (
                <div className="hidden sm:flex items-center gap-2 absolute top-7 right-6 lg:right-12 z-20">
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                    aria-label="Previous campaign slide"
                    className="w-10 h-10 bg-[#3A2C26]/55 backdrop-blur-md border border-[#F9F7F3]/25 text-[#F9F7F3] hover:bg-[#F9F7F3] hover:text-[#3A2C26] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % slides.length)}
                    aria-label="Next campaign slide"
                    className="w-10 h-10 bg-[#3A2C26]/55 backdrop-blur-md border border-[#F9F7F3]/25 text-[#F9F7F3] hover:bg-[#F9F7F3] hover:text-[#3A2C26] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="w-full px-5 sm:px-10 lg:px-14 absolute inset-0 flex flex-col justify-end pb-24 sm:pb-24 z-10">
                <div ref={heroContentRef} className="max-w-2xl">
                  {settings.heroEyebrow && (
                    <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#D9A7A7] mb-3">
                      {settings.heroEyebrow}
                    </p>
                  )}
                  <h1
                    className="text-[clamp(2.5rem,5vw,4.35rem)] font-medium tracking-tight text-[#F9F7F3] leading-[1.03] mb-4 text-balance"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {currentSlide.title}
                  </h1>
                  <p className="text-sm sm:text-[15px] text-[#F9F7F3]/90 max-w-lg mb-8 leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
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
                      className="group inline-flex items-center gap-3 px-8 py-4 bg-[#F9F7F3] text-[#3A2C26] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#8B6F63] hover:text-[#F9F7F3] transition-colors duration-300 shadow-[0_18px_40px_rgba(36,26,21,0.34)] cursor-pointer"
                    >
                      <span>{currentSlide.ctaLabel || 'SHOP COLLECTION'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('Unstitched')}
                      className="inline-flex items-center gap-2 px-7 py-4 bg-[#3A2C26]/55 backdrop-blur-md border border-[#F9F7F3]/40 text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#F9F7F3] hover:text-[#3A2C26] transition-colors duration-300 cursor-pointer"
                    >
                      <span>Unstitched Edit</span>
                    </button>
                  </div>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="absolute bottom-4 right-5 sm:bottom-6 sm:right-10 lg:right-12 z-20 flex items-center gap-1.5 bg-[#241A15]/65 backdrop-blur-xl border border-[#F9F7F3]/20 p-1.5">
                  {slides.map((sl, idx) => {
                    const isActive = heroIndex % slides.length === idx;
                    return (
                      <button
                        key={sl.id}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`Hero slide ${idx + 1}: ${sl.title}`}
                        className={`px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] tabular-nums transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#F9F7F3] text-[#3A2C26]'
                            : 'text-[#F9F7F3]/75 hover:text-[#F9F7F3]'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Crisp Shopify Architectural Atelier Assurance Bar */}
            <div className="bg-[#EFE7DA] text-[#3A2C26] border-t border-[#D7C2A8]/65">
              <div className="w-full px-4 sm:px-6 lg:px-8 py-3 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-2 text-[10.5px] sm:text-[11px] font-medium tracking-[0.04em] sm:tracking-[0.06em]">
                <div className="flex items-start sm:items-center justify-start gap-2">
                  <span className="text-[#8B6F63] font-mono shrink-0">01</span>
                  <span className="leading-snug">Ready-to-Wear Stitched Pret</span>
                </div>
                <div className="flex items-start sm:items-center justify-start gap-2">
                  <span className="text-[#8B6F63] font-mono shrink-0">02</span>
                  <span className="leading-snug">3-Pc Unstitched Swiss Lawn</span>
                </div>
                <div className="flex items-start sm:items-center justify-start gap-2">
                  <span className="text-[#8B6F63] font-mono shrink-0">03</span>
                  <span className="leading-snug">Bridal &amp; Festive Chiffon</span>
                </div>
                <div className="flex items-start sm:items-center justify-start gap-2">
                  <span className="text-[#8B6F63] font-mono shrink-0">04</span>
                  <span className="leading-snug">Pakistan COD &amp; Bank Transfer</span>
                </div>
              </div>
            </div>
          </section>

          {/* SHOP BY CATEGORY — CLEAN EDGE-TO-EDGE FRAMES WITHOUT OVERLAY CLUTTER */}
          {vis.categoryStrip && (
            <section
              ref={catSectionRef}
              className="w-full py-12 lg:py-16 bg-[#F9F7F3]"
            >
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Shop by Edit
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Stitched')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#3A2C26] hover:text-[#8B6F63] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  <span>Explore Ready-to-Wear</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-2 gap-y-4 px-1 sm:px-2">
                {categoryCards.map((item) => {
                  const itemCount = products.filter(
                    (p) =>
                      p.active &&
                      (item.targetCategory
                        ? p.category === item.targetCategory || p.subCategory === item.subCategory
                        : p.subCategory === item.subCategory)
                  ).length;
                  return (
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
                      <div className="aspect-[3/4] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63]/75 transition-colors mb-2.5">
                        <img
                          src={item.image}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackApplied) {
                              img.dataset.fallbackApplied = '1';
                              img.src = '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
                            }
                          }}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <p className="px-2 text-[12px] font-semibold tracking-tight text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors">
                        {item.label}
                      </p>
                      <p className="px-2 text-[10.5px] text-[#3A2C26]/55 tabular-nums">
                        {itemCount} {itemCount === 1 ? 'Design' : 'Designs'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* NEW ARRIVALS — STITCHED & UNSTITCHED STUDIO GRID */}
          <section ref={newArrivalsRef} id="new-arrivals" className="bg-[#F9F7F3] py-10 lg:py-14">
            <div className="w-full">
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  New Arrivals
                </h2>
                <button
                  type="button"
                  onClick={() => onSelectCategory('New Arrivals')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#3A2C26] text-[#F9F7F3] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
                >
                  <span>View All New Arrivals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-8 px-1 sm:px-2">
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

          {/* ESPRESSO CAMPAIGN SPLIT — STITCHED PRET & FESTIVE FORMALS */}
          <section ref={campaignSplitRef} className="bg-[#3A2C26] text-[#F9F7F3] my-8 lg:my-12">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="avor-campaign-reveal lg:col-span-7 relative aspect-[4/3] sm:aspect-[16/10] overflow-hidden bg-[#3A2C26] group">
                <img
                  src={sectionImages.focusBanner}
                  alt="AVOR Stitched Luxury Pret and Festive Formals"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.dataset.fallbackApplied) {
                      img.dataset.fallbackApplied = '1';
                      img.src = '/src/assets/images/stitched_blush_formal_1797526563596.jpg';
                    }
                  }}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              <div className="avor-campaign-reveal lg:col-span-5 px-6 sm:px-10 lg:px-14 py-12 lg:py-16 space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9A7A7]">
                  Ready-To-Wear &amp; Festive Formals
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-tight text-[#F9F7F3] leading-[1.12] text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Stitched Luxury Pret &amp; Handworked Chiffon
                </h2>
                <p className="text-sm text-[#F9F7F3]/80 leading-relaxed">
                  Luminous raw silk kurtas, blush crinkle chiffon peshwas, and heirloom gotta-work
                  dupattas tailored for effortless elegance across every gathering.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Stitched')}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#F9F7F3] text-[#3A2C26] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#D9A7A7] transition-colors cursor-pointer"
                  >
                    <span>Shop Stitched</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Unstitched')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#8B6F63] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#F9F7F3] hover:text-[#3A2C26] transition-colors cursor-pointer"
                  >
                    <span>Shop Unstitched</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* BEST SELLERS — STITCHED & UNSTITCHED EDIT */}
          <section ref={bestSellersRef} className="bg-[#F9F7F3] py-12 lg:py-16">
            <div className="w-full">
              <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-6 mb-6">
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Most Loved Ensembles
                </h2>

                <div className="flex items-center gap-7 overflow-x-auto">
                  {BEST_SELLER_TABS.map((tab) => {
                    const active = bestSellerTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setBestSellerTab(tab.key)}
                        className={`relative pb-2 text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'text-[#8B6F63]'
                            : 'text-[#3A2C26]/55 hover:text-[#3A2C26]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {active && (
                          <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#8B6F63]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-8 mb-10 px-1 sm:px-2">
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
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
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

          {/* EDITORIAL DUO LOOKBOOK — UNSTITCHED SWISS LAWN & ZARI ORGANZA */}
          <section
            ref={duoSectionRef}
            className="w-full px-4 sm:px-6 lg:px-8 py-12 lg:py-16 bg-[#EFE7DA]/55 border-y border-[#D7C2A8]/45"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="avor-duo-item lg:col-span-5 space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B6F63]">
                  Unstitched Heritage Atelier
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-medium tracking-tight text-[#3A2C26] leading-[1.12] text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Embroidered Swiss Lawn &amp; Zari Organza Suites
                </h2>
                <p className="text-sm text-[#3A2C26]/75 leading-relaxed">
                  Unstitched 3-piece ensembles curated for bespoke tailoring — breathable embroidered
                  lawn shirts paired with crinkle chiffon dupattas and lustrous zari organza borders.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-6">
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('3-Piece Unstitched')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#3A2C26] hover:text-[#8B6F63] underline underline-offset-4 cursor-pointer"
                  >
                    <span>Shop Unstitched Lawn</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory('Silk & Organza')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#8B6F63] hover:text-[#3A2C26] underline underline-offset-4 cursor-pointer"
                  >
                    <span>Shop Organza &amp; Silk</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="avor-duo-item lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onSelectSubCategory('3-Piece Unstitched')}
                  className="group text-left cursor-pointer"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55">
                    <img
                      src={sectionImages.moodKnits}
                      alt="AVOR Unstitched Swiss Lawn Collection"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg';
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSubCategory('Dupattas & Shawls')}
                  className="group text-left mt-8 sm:mt-12 cursor-pointer"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55">
                    <img
                      src={sectionImages.footwearBanner}
                      alt="AVOR Embroidered Zari Organza & Shawls"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg';
                        }
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </button>
              </div>
            </div>
          </section>

          {/* AEO / BUYER GUIDE ACCORDION — ANSWERS SEARCH & SHOPPER QUESTIONS DIRECTLY */}
          <section id="faq" aria-label="Frequently asked questions" className="bg-[#F9F7F3] py-12 lg:py-16 border-b border-[#D7C2A8]/45">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B6F63] mb-2">
                    Atelier Client Guide
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Sizing, Unstitched Cuts &amp; Nationwide Delivery
                  </h2>
                </div>
                <p className="text-xs text-[#3A2C26]/65 max-w-xs">
                  All-Pakistan dispatch in 2–4 working days via COD &amp; IBAN Bank Transfer.
                </p>
              </div>

              <div className="divide-y divide-[#D7C2A8]/60 border-y border-[#D7C2A8]/60">
                {AVOR_FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.question} className="bg-[#F9F7F3]">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-sm sm:text-[15px] font-semibold text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#8B6F63] shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-5 pr-8 text-xs sm:text-sm text-[#3A2C26]/75 leading-relaxed">
                          {item.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}

      {/* MINIMAL NEWSLETTER BAND */}
      {vis.newsletter && (
        <section ref={newsletterRef} className="bg-[#F9F7F3] py-16 lg:py-22">
          <div className="avor-newsletter-inner max-w-xl mx-auto px-4 sm:px-6 text-center">
            <h3
              className="text-2xl sm:text-3xl font-medium text-[#3A2C26] mb-2.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Join the AVOR Circle
            </h3>
            <p className="text-sm text-[#3A2C26]/70 mb-7 max-w-md mx-auto leading-relaxed">
              Early access to festive stitched collections, unstitched lawn volumes, and private trunk releases.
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
                className="flex-1 px-5 py-3.5 text-xs bg-white border border-[#D7C2A8]/65 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:border-[#8B6F63] transition-colors"
              />
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] transition-colors cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
            {newsletterStatus.type !== 'idle' && (
              <p
                className={`mt-4 text-xs font-medium inline-flex items-center gap-1.5 ${
                  newsletterStatus.type === 'success' ? 'text-[#8B6F63]' : 'text-red-700'
                }`}
              >
                {newsletterStatus.type === 'success' && <Check className="w-3.5 h-3.5 text-[#8B6F63]" />}
                <span>{newsletterStatus.message}</span>
              </p>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
