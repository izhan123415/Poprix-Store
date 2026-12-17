import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Star,
} from 'lucide-react';
import gsap from 'gsap';
import { ensureGsapRegistered, prefersReducedMotion } from '../utils/gsapAnimations';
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

const ATELIER_PILLARS = [
  {
    index: '01',
    title: 'Stitched Luxury Prêt',
    description:
      'Ready-to-wear 2-piece and 3-piece ensembles crafted in pure raw silk, Korean silk, and fine linen with balanced Pakistani proportions.',
    details: 'Sizes XS–XL · Hand-finished piping · Ready to ship',
    category: 'Stitched' as StoreCategoryFilter,
  },
  {
    index: '02',
    title: 'Unstitched 3-Pc Lawn & Silk',
    description:
      'Generous 8.0m+ heritage fabric boxes woven in Swiss voile lawn and zari organza, giving your tailor complete freedom for custom silhouettes.',
    details: '3.0m Embroidered Shirt · 2.5m Trouser · 2.5m Dupatta',
    category: 'Unstitched' as StoreCategoryFilter,
  },
  {
    index: '03',
    title: 'Bridal & Festive Chiffon',
    description:
      'Luminous crinkle chiffon peshwas, hand-worked gotta-patti dupattas, and micro-velvet formals composed for Nikah, Walima, and Eid evenings.',
    details: 'Zari & Resham Work · Blush, Ivory & Champagne',
    category: 'Formals' as StoreCategoryFilter,
  },
  {
    index: '04',
    title: 'Nationwide COD & Bank Dispatch',
    description:
      'Same-day insured courier dispatch before 4:00 PM PKT across 150+ cities in Pakistan via Cash on Delivery or Direct Bank Transfer (IBAN / Raast).',
    details: '2–4 Working Days · 7-Day Complimentary Size Exchange',
    category: 'All' as StoreCategoryFilter,
  },
];

const CLIENT_TESTIMONIALS = [
  {
    name: 'Sana Tariq',
    city: 'Islamabad · Stitched Raw Silk Client',
    quote:
      'The fall of the Noor Ivory raw silk kurta looks genuinely bespoke. Measurements matched the chart to the quarter-inch and arrived in two days via COD.',
    rating: '4.9 / 5',
  },
  {
    name: 'Hira Zubair',
    city: 'Karachi · Festive Chiffon Client',
    quote:
      'Finally a Pakistani boutique whose colors look identical in daylight to the editorial campaign. The zari dupatta finish feels understated and heirloom-grade.',
    rating: '5.0 / 5',
  },
  {
    name: 'Ayesha Kamran',
    city: 'Lahore · Unstitched 3-Pc Client',
    quote:
      'Ordered three unstitched Swiss lawn boxes via IBAN transfer — generous fabric yards, clean embroidery, and wrapped like a couture gift box.',
    rating: '4.9 / 5',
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
  const [heroPaused, setHeroPaused] = useState(false);
  const [bestSellerTab, setBestSellerTab] = useState<BestSellerFilter>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const mainRef = useRef<HTMLElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const heroImageRef = useRef<HTMLImageElement | null>(null);

  const slides =
    settings.heroSlides && settings.heroSlides.length > 0
      ? settings.heroSlides
      : [
          {
            id: 'default',
            title: settings.heroTitle,
            subtitle: settings.heroSubtitle,
            ctaLabel: settings.heroCtaLabel || 'Explore Collection',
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
          { scale: 1.06 },
          { scale: 1, duration: 1.35, ease: 'power3.out', clearProps: 'transform' }
        );
      }
      if (heroContentRef.current) {
        gsap.fromTo(
          heroContentRef.current.children,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.08,
            delay: 0.12,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, mainRef);

    return () => ctx.revert();
  }, [isFilteredCatalog, heroIndex]);

  useEffect(() => {
    if (isFilteredCatalog || heroPaused || slides.length <= 1 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % slides.length);
    }, 6800);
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
        message: "Welcome to AVOR Women's Fashion — you are subscribed to private collection releases.",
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
  const activeReview = CLIENT_TESTIMONIALS[testimonialIndex % CLIENT_TESTIMONIALS.length];

  return (
    <main ref={mainRef} className="bg-[#F9F7F3] text-[#3A2C26]">
      {isFilteredCatalog ? (
        <section className="w-full py-10 sm:py-14 min-h-[70vh]">
          <div className="w-full px-4 sm:px-6 lg:px-10 flex flex-wrap items-end justify-between gap-4 pb-6 mb-8 border-b border-[#D7C2A8]/55">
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
                className="px-4 py-2.5 text-xs font-medium bg-white border border-[#D7C2A8]/65 text-[#3A2C26] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6F63]/40 cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="py-24 text-center bg-[#F9F7F3] px-4">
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
            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-10 px-4 sm:px-6 lg:px-10">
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
          {/* 1. ARCHITECTURAL FULL-BLEED HERO (FORMA STUDIO / COLE NAVARRO INSPIRED) */}
          <section
            aria-label="Featured seasonal campaigns"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            onFocus={() => setHeroPaused(true)}
            onBlur={() => setHeroPaused(false)}
            className="relative bg-[#1E1613] text-[#F9F7F3] overflow-hidden border-b border-[#D7C2A8]/40"
          >
            <div className="relative h-[580px] sm:h-[660px] lg:h-[760px] w-full overflow-hidden">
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
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1613]/92 via-[#1E1613]/45 to-[#1E1613]/15" />

              {/* Subtle Top Editorial Controls */}
              {slides.length > 1 && (
                <div className="hidden sm:flex items-center gap-2 absolute top-7 right-6 lg:right-10 z-20">
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev - 1 + slides.length) % slides.length)}
                    aria-label="Previous campaign slide"
                    className="w-10 h-10 bg-[#1E1613]/55 backdrop-blur-md border border-[#F9F7F3]/25 text-[#F9F7F3] hover:bg-[#F9F7F3] hover:text-[#1E1613] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIndex((prev) => (prev + 1) % slides.length)}
                    aria-label="Next campaign slide"
                    className="w-10 h-10 bg-[#1E1613]/55 backdrop-blur-md border border-[#F9F7F3]/25 text-[#F9F7F3] hover:bg-[#F9F7F3] hover:text-[#1E1613] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Forma Studio Editorial Bottom Split */}
              <div className="w-full px-5 sm:px-8 lg:px-10 absolute inset-0 flex flex-col justify-end pb-12 sm:pb-14 z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
                  <div ref={heroContentRef} className="lg:col-span-8">
                    {settings.heroEyebrow && (
                      <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#D9A7A7] mb-3">
                        {settings.heroEyebrow}
                      </p>
                    )}
                    <h1
                      className="text-[clamp(2.55rem,5.4vw,4.85rem)] font-medium tracking-tight text-[#F9F7F3] leading-[0.98] mb-4 text-balance"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {currentSlide.title}
                    </h1>
                    <p className="text-sm sm:text-[15px] text-[#F9F7F3]/85 max-w-xl mb-7 leading-relaxed">
                      {currentSlide.subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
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
                        className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#F9F7F3] text-[#1E1613] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#D9A7A7] transition-colors duration-200 cursor-pointer"
                      >
                        <span>{currentSlide.ctaLabel || 'Explore Collection'}</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCategory('Unstitched')}
                        className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#1E1613]/60 backdrop-blur-md border border-[#F9F7F3]/40 text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#F9F7F3] hover:text-[#1E1613] transition-colors duration-200 cursor-pointer"
                      >
                        <span>Unstitched Edit</span>
                      </button>
                    </div>
                  </div>

                  {slides.length > 1 && (
                    <div className="lg:col-span-4 flex lg:justify-end">
                      <div className="inline-flex items-center gap-1 bg-[#1E1613]/70 backdrop-blur-xl border border-[#F9F7F3]/25 p-1">
                        {slides.map((sl, idx) => {
                          const isActive = heroIndex % slides.length === idx;
                          return (
                            <button
                              key={sl.id}
                              type="button"
                              onClick={() => setHeroIndex(idx)}
                              aria-label={`Hero slide ${idx + 1}: ${sl.title}`}
                              className={`px-3 py-1.5 text-[11px] font-mono font-medium tracking-[0.14em] tabular-nums transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-[#F9F7F3] text-[#1E1613]'
                                  : 'text-[#F9F7F3]/75 hover:text-[#F9F7F3]'
                              }`}
                            >
                              0{idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Column Couture Assurance Bar */}
            <div className="bg-[#EFE7DA] text-[#3A2C26] border-t border-[#D7C2A8]/65">
              <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 text-[11px] font-medium tracking-[0.04em]">
                <div className="flex items-center gap-2.5">
                  <span className="text-[#8B6F63] font-mono shrink-0">01</span>
                  <span className="leading-snug">Ready-to-Wear Stitched Pret</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#8B6F63] font-mono shrink-0">02</span>
                  <span className="leading-snug">3-Pc Unstitched Swiss Lawn</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#8B6F63] font-mono shrink-0">03</span>
                  <span className="leading-snug">Bridal &amp; Festive Chiffon</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#8B6F63] font-mono shrink-0">04</span>
                  <span className="leading-snug">Pakistan COD &amp; Bank Transfer</span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. SCULPTURAL HOUSE STATEMENT & METRICS (FORMA STUDIO SECTION 2) */}
          <section className="w-full px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-b border-[#D7C2A8]/55">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-3">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63]">
                  01. The House
                </p>
              </div>

              <div className="lg:col-span-9 space-y-10">
                <div className="max-w-3xl space-y-5">
                  <h2
                    className="text-2xl sm:text-4xl lg:text-[42px] font-medium text-[#3A2C26] leading-[1.12] tracking-tight text-balance"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    We craft Pakistani women&apos;s ensembles that balance restrained artistry,
                    pure natural textiles, and effortless drape across every season.
                  </h2>
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectCategory('Clothing')}
                      className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#3A2C26] hover:text-[#8B6F63] border-b border-[#3A2C26] hover:border-[#8B6F63] pb-1 transition-colors cursor-pointer"
                    >
                      <span>View Full House Catalog</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Forma Studio Counter Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8 border-t border-[#D7C2A8]/55 tabular-nums">
                  <div>
                    <p
                      className="text-4xl sm:text-5xl font-medium text-[#3A2C26]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      150+
                    </p>
                    <p className="text-xs text-[#3A2C26]/70 mt-1.5">
                      Cities Served Nationwide Across Pakistan
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-4xl sm:text-5xl font-medium text-[#3A2C26]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      8.0m+
                    </p>
                    <p className="text-xs text-[#3A2C26]/70 mt-1.5">
                      Full Embroidered Yardage per Unstitched Box
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-4xl sm:text-5xl font-medium text-[#3A2C26]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      98%
                    </p>
                    <p className="text-xs text-[#3A2C26]/70 mt-1.5">
                      Verified Client Fit &amp; Fabric Satisfaction
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. ASYMMETRIC EDITORIAL LOOKBOOK PLATES (COLE NAVARRO + FORMA STUDIO) */}
          <section className="w-full px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-b border-[#D7C2A8]/55">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63] mb-2">
                  02. Selected Collections
                </p>
                <h2
                  className="text-2xl sm:text-4xl font-medium text-[#3A2C26] tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  A Curated Edit of Silhouettes &amp; Craft
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory('Clothing')}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
              >
                <span>See All Suits</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Row 1: 7 cols + 5 cols asymmetric */}
              <button
                type="button"
                onClick={() => onSelectCategory('Stitched')}
                className="lg:col-span-7 group text-left cursor-pointer"
              >
                <div className="aspect-[16/10] sm:aspect-[16/11] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63] transition-colors">
                  <img
                    src={sectionImages.womenSplit}
                    alt="Stitched Raw Silk & Luxury Pret"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/src/assets/images/stitched_luxury_pret_1797526561347.jpg';
                      }
                    }}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 pb-1 border-b border-[#D7C2A8]/45">
                  <div>
                    <p
                      className="text-lg sm:text-xl font-medium text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Stitched Raw Silk &amp; Prêt-à-Porter
                    </p>
                    <p className="text-xs text-[#3A2C26]/65">Ready-to-Wear · XS–XL Tailoring</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8B6F63] shrink-0">
                    <span>01</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectCategory('Unstitched')}
                className="lg:col-span-5 group text-left cursor-pointer"
              >
                <div className="aspect-[4/3] lg:aspect-[4/4.25] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63] transition-colors">
                  <img
                    src={sectionImages.moodKnits}
                    alt="Unstitched 3-Piece Swiss Voile Lawn"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg';
                      }
                    }}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 pb-1 border-b border-[#D7C2A8]/45">
                  <div>
                    <p
                      className="text-lg sm:text-xl font-medium text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Unstitched 3-Pc Swiss Lawn
                    </p>
                    <p className="text-xs text-[#3A2C26]/65">8.0m+ Box · Chiffon &amp; Organza Dupatta</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8B6F63] shrink-0">
                    <span>02</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              {/* Row 2: 5 cols + 7 cols asymmetric */}
              <button
                type="button"
                onClick={() => onSelectCategory('Formals')}
                className="lg:col-span-5 group text-left cursor-pointer"
              >
                <div className="aspect-[4/3] lg:aspect-[4/4.25] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63] transition-colors">
                  <img
                    src={sectionImages.focusBanner}
                    alt="Bridal and Festive Chiffon Formals"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/src/assets/images/stitched_blush_formal_1797526563596.jpg';
                      }
                    }}
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 pb-1 border-b border-[#D7C2A8]/45">
                  <div>
                    <p
                      className="text-lg sm:text-xl font-medium text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Bridal &amp; Festive Formals
                    </p>
                    <p className="text-xs text-[#3A2C26]/65">Crinkle Chiffon · Gotta &amp; Tilla Work</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8B6F63] shrink-0">
                    <span>03</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSelectSubCategory('Dupattas & Shawls')}
                className="lg:col-span-7 group text-left cursor-pointer"
              >
                <div className="aspect-[16/10] sm:aspect-[16/11] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63] transition-colors">
                  <img
                    src={sectionImages.footwearBanner}
                    alt="Zari Organza Dupattas & Heritage Silk"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.fallbackApplied) {
                        img.dataset.fallbackApplied = '1';
                        img.src = '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg';
                      }
                    }}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 pb-1 border-b border-[#D7C2A8]/45">
                  <div>
                    <p
                      className="text-lg sm:text-xl font-medium text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Zari Organza &amp; Seasonal Shawls
                    </p>
                    <p className="text-xs text-[#3A2C26]/65">Loomed Borders · Heirloom Finishing</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8B6F63] shrink-0">
                    <span>04</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            </div>
          </section>

          {/* 4. SHOP BY EDIT RAIL (COMPACT EDITORIAL STRIP) */}
          {vis.categoryStrip && (
            <section className="w-full px-4 sm:px-6 lg:px-10 py-12 bg-[#EFE7DA]/55 border-b border-[#D7C2A8]/55">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <h2
                  className="text-xl sm:text-2xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Browse by Silhouette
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

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
                      className="group text-left cursor-pointer"
                    >
                      <div className="aspect-[3/4] overflow-hidden bg-[#EFE7DA] border border-[#D7C2A8]/55 group-hover:border-[#8B6F63] transition-colors mb-2">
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
                      <p className="text-[12px] font-semibold tracking-tight text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors">
                        {item.label}
                      </p>
                      <p className="text-[10.5px] text-[#3A2C26]/60 tabular-nums">
                        {itemCount} {itemCount === 1 ? 'Design' : 'Designs'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 5. NEW ARRIVALS — STITCHED & UNSTITCHED STUDIO GRID */}
          <section id="new-arrivals" className="bg-[#F9F7F3] px-4 sm:px-6 lg:px-10 py-14 lg:py-18 border-b border-[#D7C2A8]/55">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63] mb-1.5">
                  Latest Releases
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  New Arrivals
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory('New Arrivals')}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E1613] text-[#F9F7F3] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                <span>View All New Arrivals</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-10">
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
          </section>

          {/* 6. DARK ESPRESSO OBSIDIAN ATELIER CRAFT (FORMA STUDIO DARK SERVICES STICKY SPLIT) */}
          <section className="bg-[#1E1613] text-[#F9F7F3] px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
              <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
                <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#D9A7A7]">
                  03. Atelier Craft
                </p>
                <h2
                  className="text-3xl sm:text-4xl lg:text-[44px] font-medium text-[#F9F7F3] leading-[1.08] tracking-tight text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Tailored for Grace, Built to Endure
                </h2>
                <p className="text-sm text-[#F9F7F3]/75 max-w-md leading-relaxed">
                  Every stitch, zari motif, and lawn weave goes through strict atelier quality
                  inspection before sealed courier dispatch across Pakistan.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Stitched')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F9F7F3] text-[#1E1613] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#D9A7A7] transition-colors cursor-pointer"
                  >
                    <span>Shop Stitched</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCategory('Unstitched')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#F9F7F3]/35 text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] hover:border-[#8B6F63] transition-colors cursor-pointer"
                  >
                    <span>Shop Unstitched</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 divide-y divide-[#D7C2A8]/20 border-y border-[#D7C2A8]/20">
                {ATELIER_PILLARS.map((pillar) => (
                  <button
                    key={pillar.index}
                    type="button"
                    onClick={() => onSelectCategory(pillar.category)}
                    className="w-full py-7 sm:py-8 text-left group flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#F9F7F3]/[0.03] px-2 transition-colors cursor-pointer"
                  >
                    <div className="space-y-2.5 max-w-xl">
                      <span className="font-mono text-xs text-[#D9A7A7] block">
                        /{pillar.index}
                      </span>
                      <h3
                        className="text-xl sm:text-2xl font-medium text-[#F9F7F3] group-hover:text-[#D9A7A7] transition-colors"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F9F7F3]/75 leading-relaxed">
                        {pillar.description}
                      </p>
                      <p className="text-[11px] font-mono text-[#D7C2A8] pt-1">
                        {pillar.details}
                      </p>
                    </div>
                    <span className="inline-flex items-center justify-center w-9 h-9 border border-[#D7C2A8]/30 text-[#F9F7F3]/80 group-hover:bg-[#F9F7F3] group-hover:text-[#1E1613] transition-colors shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 7. KINETIC TYPOGRAPHIC MARQUEE (COLE NAVARRO INSPIRED) */}
          <div
            aria-hidden="true"
            className="bg-[#EFE7DA] border-y border-[#D7C2A8]/65 py-4 overflow-hidden avor-marquee-wrapper"
          >
            <div className="avor-marquee-track flex items-center gap-10 whitespace-nowrap w-max">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-10 text-lg sm:text-xl font-medium text-[#3A2C26]" style={{ fontFamily: 'var(--font-display)' }}>
                  <span>Stitched Raw Silk Prêt</span>
                  <span className="text-[#8B6F63]">·</span>
                  <span>Unstitched 3-Pc Swiss Lawn</span>
                  <span className="text-[#8B6F63]">·</span>
                  <span>Bridal &amp; Festive Chiffon</span>
                  <span className="text-[#8B6F63]">·</span>
                  <span>Nationwide COD &amp; Bank Transfer</span>
                  <span className="text-[#8B6F63]">·</span>
                  <span>All-Pakistan Couture House</span>
                  <span className="text-[#8B6F63]">·</span>
                </div>
              ))}
            </div>
          </div>

          {/* 8. MOST LOVED ENSEMBLES FILTERABLE SHOWCASE */}
          <section className="bg-[#F9F7F3] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-b border-[#D7C2A8]/55">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63] mb-1.5">
                  Client Favorites
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Most Loved Ensembles
                </h2>
              </div>

              <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto pb-1">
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

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-10 mb-10">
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
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#1E1613] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                <span>
                  {bestSellerTab === 'All'
                    ? 'Shop Full Collection'
                    : `Explore All ${bestSellerTab}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* 9. CLIENT PRAISE SWITCHER (FORMA STUDIO TESTIMONIAL BLOCK) */}
          <section className="bg-[#EFE7DA]/60 px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-b border-[#D7C2A8]/55">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63]">
                  04. Client Praise
                </p>
                <div className="flex items-center gap-1.5 text-[#8B6F63] pt-1">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-[#8B6F63] text-[#8B6F63]" />
                  ))}
                  <span className="ml-1.5 text-xs font-mono font-semibold text-[#3A2C26] tabular-nums">
                    {activeReview.rating}
                  </span>
                </div>
                <p className="text-xs text-[#3A2C26]/65">
                  Verified Pakistani &amp; International Clients
                </p>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <blockquote
                  className="text-2xl sm:text-3xl font-medium text-[#3A2C26] leading-[1.24] text-balance"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  &ldquo;{activeReview.quote}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#D7C2A8]/55">
                  <div>
                    <p className="text-sm font-semibold text-[#3A2C26]">{activeReview.name}</p>
                    <p className="text-xs text-[#3A2C26]/65">{activeReview.city}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialIndex(
                          (prev) => (prev - 1 + CLIENT_TESTIMONIALS.length) % CLIENT_TESTIMONIALS.length
                        )
                      }
                      aria-label="Previous client review"
                      className="w-10 h-10 bg-white border border-[#D7C2A8]/70 text-[#3A2C26] hover:bg-[#1E1613] hover:text-[#F9F7F3] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTestimonialIndex((prev) => (prev + 1) % CLIENT_TESTIMONIALS.length)
                      }
                      aria-label="Next client review"
                      className="w-10 h-10 bg-white border border-[#D7C2A8]/70 text-[#3A2C26] hover:bg-[#1E1613] hover:text-[#F9F7F3] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 10. AEO FAQ ACCORDION (FORMA STUDIO HAIRLINE + / - ROW STYLE) */}
          <section
            id="faq"
            aria-label="Frequently asked questions"
            className="bg-[#F9F7F3] px-4 sm:px-6 lg:px-10 py-14 lg:py-20 border-b border-[#D7C2A8]/55"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-3">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B6F63]">
                  05. Client Guide
                </p>
                <h2
                  className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Sizing, Unstitched Cuts &amp; Nationwide Delivery
                </h2>
                <p className="text-xs text-[#3A2C26]/70 leading-relaxed">
                  All-Pakistan dispatch in 2–4 working days via Cash on Delivery (COD) &amp;
                  Direct Bank Transfer (IBAN / Raast).
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-[#D7C2A8]/60 border-y border-[#D7C2A8]/60">
                {AVOR_FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.question} className="bg-[#F9F7F3]">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-sm sm:text-[15px] font-semibold text-[#3A2C26] group-hover:text-[#8B6F63] transition-colors">
                          {item.question}
                        </span>
                        <span className="w-7 h-7 border border-[#D7C2A8]/70 flex items-center justify-center text-[#8B6F63] shrink-0">
                          {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="pb-5 pr-10 text-xs sm:text-sm text-[#3A2C26]/75 leading-relaxed">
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

      {/* PRIVATE ATELIER NEWSLETTER BAND */}
      {vis.newsletter && (
        <section className="bg-[#F9F7F3] px-4 sm:px-6 lg:px-10 py-16 lg:py-20">
          <div className="max-w-xl mx-auto text-center">
            <h3
              className="text-2xl sm:text-3xl font-medium text-[#3A2C26] mb-2.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Join the AVOR Circle
            </h3>
            <p className="text-sm text-[#3A2C26]/70 mb-7 max-w-md mx-auto leading-relaxed">
              Early access to festive stitched collections, unstitched lawn volumes, and private
              trunk releases.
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
                className="flex-1 px-5 py-3.5 text-xs bg-white border border-[#D7C2A8]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:border-[#8B6F63] transition-colors"
              />
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#1E1613] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] transition-colors cursor-pointer whitespace-nowrap"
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
