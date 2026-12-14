import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import gsap from 'gsap';
import { ensureGsapRegistered, prefersReducedMotion, revealOnScroll } from '../utils/gsapAnimations';
import type {
  CountryCode,
  Product,
  ProductColor,
  ProductSizeChartRow,
  StoreSettings,
} from '../types/store';
import { formatDisplayPrice } from '../utils/commerce';
import { ProductCard } from './ProductCard';
import { StudioProductMedia } from './StudioProductMedia';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  settings: StoreSettings;
  countryCode: CountryCode;
  cartCount?: number;
  promoCode?: string;
  wishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onApplyPromoCode?: (code: string) => void;
  onOpenCart?: () => void;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => void;
  onBuyNow: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => void;
}

const DEFAULT_SIZE_MEASUREMENTS: ProductSizeChartRow[] = [
  { size: 'XS', chest: '38"', length: '26.5"', shoulder: '17.5"' },
  { size: 'S', chest: '40"', length: '27.5"', shoulder: '18.2"' },
  { size: 'M', chest: '42"', length: '28.5"', shoulder: '19.0"' },
  { size: 'L', chest: '44"', length: '29.5"', shoulder: '19.8"' },
  { size: 'XL', chest: '47"', length: '30.5"', shoulder: '20.5"' },
];

type SizeColumnKey = Exclude<keyof ProductSizeChartRow, 'size'>;
const SIZE_COLUMN_META: { key: SizeColumnKey; label: string }[] = [
  { key: 'chest', label: 'Chest' },
  { key: 'waist', label: 'Waist' },
  { key: 'shoulder', label: 'Shoulder' },
  { key: 'sleeve', label: 'Sleeve' },
  { key: 'length', label: 'Length' },
  { key: 'footLength', label: 'Foot CM' },
];

type DossierTab = 'craft' | 'sizing' | 'care' | 'shipping';

export function ProductDetailPage({
  product,
  relatedProducts,
  settings,
  countryCode,
  cartCount = 0,
  promoCode = '',
  wishlisted,
  onToggleWishlist,
  onApplyPromoCode,
  onOpenCart,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const firstAvailableSize =
    product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0] || 'M';

  const [selectedSize, setSelectedSize] = useState<string>(firstAvailableSize);
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product.colors[0] || { name: 'Jet Black', hex: '#000000', stock: 15 }
  );
  const [quantity, setQuantity] = useState(1);
  const [activeStripIndex, setActiveStripIndex] = useState(0);
  const [marqueeRunning, setMarqueeRunning] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeChartInlineOpen, setSizeChartInlineOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DossierTab>('craft');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showStickyDock, setShowStickyDock] = useState(false);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroCardBodyRef = useRef<HTMLDivElement | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const marqueeOffsetRef = useRef(0);
  const editorialRef = useRef<HTMLElement | null>(null);
  const craftBandRef = useRef<HTMLElement | null>(null);
  const tabContentRef = useRef<HTMLDivElement | null>(null);
  const lookbookDuoRef = useRef<HTMLElement | null>(null);
  const relatedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const nextSize =
      product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0] || 'M';
    setSelectedSize(nextSize);
    setSelectedColor(product.colors[0] || { name: 'Jet Black', hex: '#000000', stock: 15 });
    setQuantity(1);
    setSizeChartInlineOpen(false);
  }, [product]);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyDock(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // GSAP page entrance + scroll choreography
  useEffect(() => {
    if (prefersReducedMotion() || !pageRef.current) return;
    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pdp-hero-card',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          delay: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
      if (editorialRef.current) {
        revealOnScroll('.pdp-editorial-reveal', editorialRef.current, {
          y: 30,
          stagger: 0.12,
          start: 'top 84%',
        });
      }
      if (craftBandRef.current) {
        revealOnScroll('.pdp-craft-reveal', craftBandRef.current, {
          y: 28,
          stagger: 0.1,
          start: 'top 84%',
        });
      }
      if (lookbookDuoRef.current) {
        revealOnScroll('.pdp-duo-plate', lookbookDuoRef.current, {
          y: 26,
          stagger: 0.1,
          start: 'top 85%',
        });
      }
      if (relatedRef.current) {
        revealOnScroll('.pdp-related-card', relatedRef.current, {
          y: 26,
          stagger: 0.07,
          start: 'top 86%',
        });
      }
    }, pageRef);
    return () => ctx.revert();
  }, [product.id]);

  // Smooth GSAP transition when toggling inline Size Chart inside the floating purchase card
  useEffect(() => {
    if (prefersReducedMotion() || !heroCardBodyRef.current) return;
    gsap.fromTo(
      heroCardBodyRef.current,
      { opacity: 0, y: sizeChartInlineOpen ? 12 : -10 },
      { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [sizeChartInlineOpen]);

  // Smooth GSAP crossfade when switching editorial tabs below hero
  useEffect(() => {
    if (prefersReducedMotion() || !tabContentRef.current) return;
    gsap.fromTo(
      tabContentRef.current,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [activeTab]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 64);
      lastTime = now;

      const track = marqueeTrackRef.current;
      if (track && marqueeRunning && !lightboxOpen) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          marqueeOffsetRef.current = (marqueeOffsetRef.current + (dt / 1000) * 44) % halfWidth;
          track.style.transform = `translate3d(-${marqueeOffsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [marqueeRunning, lightboxOpen]);

  const nudgeMarquee = (deltaPx: number) => {
    const track = marqueeTrackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2 || 1200;
    let next = (marqueeOffsetRef.current + deltaPx) % halfWidth;
    if (next < 0) next += halfWidth;
    marqueeOffsetRef.current = next;
    track.style.transform = `translate3d(-${next.toFixed(2)}px, 0, 0)`;
  };

  const hasDiscount =
    Boolean(product.compareAtPrice) && (product.compareAtPrice ?? 0) > product.price;
  const savingsPercent = hasDiscount
    ? Math.round(
        (((product.compareAtPrice ?? 0) - product.price) / (product.compareAtPrice ?? 1)) * 100
      )
    : 0;

  const sizeStock = product.stockBySize[selectedSize] ?? 0;

  const galleryPool = useMemo(() => {
    const raw = [product.image, ...(product.galleryImages || [])].filter(Boolean);
    return Array.from(new Set(raw));
  }, [product.image, product.galleryImages]);

  const lookbookFrames = useMemo(() => {
    const focalConfigs = [
      { label: 'Front Look', imgClass: 'object-cover object-center' },
      { label: 'Atelier Pairing', imgClass: 'object-cover object-top' },
      { label: 'Silhouette Profile', imgClass: 'object-cover object-[50%_22%]' },
      { label: 'Texture & Finish', imgClass: 'object-cover object-center' },
    ];
    return focalConfigs.map((cfg, idx) => ({
      id: `panel-${idx + 1}`,
      src: galleryPool[idx % galleryPool.length],
      label: cfg.label,
      imgClass: cfg.imgClass,
    }));
  }, [galleryPool]);

  const styledPairings = useMemo(() => {
    const complementary = relatedProducts.filter((p) => p.subCategory !== product.subCategory);
    const sameCategory = relatedProducts.filter((p) => p.subCategory === product.subCategory);
    return [...complementary, ...sameCategory].slice(0, 4);
  }, [relatedProducts, product.subCategory]);

  const sizeChartRows = useMemo(() => {
    if (product.sizeChart && product.sizeChart.length > 0) {
      return product.sizeChart;
    }
    return DEFAULT_SIZE_MEASUREMENTS;
  }, [product.sizeChart]);

  const activeSizeColumns = useMemo(() => {
    const cols = SIZE_COLUMN_META.filter((col) =>
      sizeChartRows.some((row) => Boolean(row[col.key]?.trim()))
    );
    return cols.length > 0
      ? cols
      : [
          { key: 'chest' as const, label: 'Chest' },
          { key: 'length' as const, label: 'Length' },
          { key: 'shoulder' as const, label: 'Shoulder' },
        ];
  }, [sizeChartRows]);

  const activeMeasurement = useMemo(() => {
    const exact = sizeChartRows.find(
      (r) => r.size.trim().toLowerCase() === selectedSize.trim().toLowerCase()
    );
    return exact || sizeChartRows[Math.min(2, sizeChartRows.length - 1)] || sizeChartRows[0];
  }, [sizeChartRows, selectedSize]);

  const activeMeasurementSummary = useMemo(() => {
    if (!activeMeasurement) return `Size ${selectedSize}`;
    const parts = activeSizeColumns
      .map((col) => {
        const val = activeMeasurement[col.key]?.trim();
        return val ? `${col.label} ${val}` : '';
      })
      .filter(Boolean);
    return parts.length > 0
      ? `Size ${activeMeasurement.size}: ${parts.join(' · ')}`
      : `Size ${selectedSize}`;
  }, [activeMeasurement, activeSizeColumns, selectedSize]);

  const handleAdd = () => {
    if (sizeStock <= 0) return;
    onAddToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuy = () => {
    if (sizeStock <= 0) return;
    onBuyNow(product, selectedSize, selectedColor, quantity);
  };

  const handleSelectSizeFromChart = (rawSize: string) => {
    const matched =
      product.sizes.find((s) => s.trim().toLowerCase() === rawSize.trim().toLowerCase()) || rawSize;
    const qty = product.stockBySize[matched];
    if (qty !== undefined && qty <= 0) return;
    setSelectedSize(matched);
  };

  const stepFrame = (delta: number) => {
    setActiveStripIndex((prev) => (prev + delta + lookbookFrames.length) % lookbookFrames.length);
  };

  const isPromoApplied =
    Boolean(settings.promoCode) &&
    promoCode.trim().toUpperCase() === settings.promoCode.trim().toUpperCase();

  const effectiveUnitPrice = isPromoApplied
    ? Math.round(product.price * (1 - settings.promoDiscountPercent / 100))
    : product.price;

  const installmentAmount = formatDisplayPrice(
    Math.round(effectiveUnitPrice / 3),
    settings.currencyCode,
    countryCode
  );

  const qualifiesFreeDelivery =
    effectiveUnitPrice * quantity >= settings.freeShippingThreshold;

  const secondaryFeatureImage = galleryPool[1 % galleryPool.length] || product.image;
  const thirdFeatureImage = galleryPool[2 % galleryPool.length] || secondaryFeatureImage;
  const fourthFeatureImage = galleryPool[3 % galleryPool.length] || product.image;

  return (
    <div ref={pageRef} className="bg-white text-black overflow-x-clip">
      {/* FULL-BLEED AUTO-SLIDING MARQUEE LOOKBOOK + INLINE SIZE CHART LIQUID GLASS CARD */}
      <section className="relative bg-white overflow-hidden">
        {/* Distraction-Free Conversion Top Bar (No Header Nav Links) */}
        <div className="absolute top-4 left-4 right-4 sm:left-6 sm:right-6 z-20 flex items-center justify-between gap-3 pointer-events-none">
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/80 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-[11px] font-medium uppercase tracking-wider text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Store</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-[11px] text-black/65">
              <img
                src="/assets/aistudio/Avore_f9baab46.png"
                alt="AVOR"
                style={{ filter: 'url(#avor-alpha-knockout)' }}
                className="h-2.5 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
              <ChevronRight className="w-3 h-3" />
              <span className="font-medium text-black truncate max-w-[210px]">{product.title}</span>
            </div>
          </div>

          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 bg-white/80 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.1)] text-[11px] font-semibold uppercase tracking-wider text-black hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>
          )}
        </div>

        {/* Continuous Seamless Horizontal Marquee Slider */}
        <div
          className="relative w-full overflow-hidden select-none"
          aria-label="Product editorial lookbook marquee"
        >
          <div ref={marqueeTrackRef} className="flex w-max will-change-transform">
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="flex gap-1 pr-1 bg-white shrink-0">
                {lookbookFrames.map((frame, idx) => (
                  <button
                    key={`${dupIndex}-${frame.id}`}
                    type="button"
                    onClick={() => {
                      setActiveStripIndex(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Inspect ${frame.label}`}
                    className="relative w-[74vw] sm:w-[46vw] lg:w-[27vw] xl:w-[25.5vw] h-[440px] sm:h-[540px] lg:h-[690px] shrink-0 overflow-hidden bg-white group cursor-zoom-in"
                  >
                    <StudioProductMedia
                      src={frame.src}
                      alt={`${product.title} — ${frame.label}`}
                      tintHex={selectedColor.hex}
                      className={`${frame.imgClass} transition-transform duration-700 group-hover:scale-[1.04]`}
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/82 backdrop-blur-md text-[10px] font-medium uppercase tracking-wider text-black opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {frame.label}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Floating Frosted Liquid-Glass Marquee Controls */}
          <div className="flex items-center gap-1.5 absolute bottom-4 right-4 lg:right-auto lg:bottom-6 lg:left-[34%] lg:-translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => nudgeMarquee(-340)}
              aria-label="Slide marquee left"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom lookbook photography"
              title="Expand Gallery"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMarqueeRunning((v) => !v)}
              aria-label={marqueeRunning ? 'Pause lookbook marquee' : 'Play lookbook marquee'}
              title={marqueeRunning ? 'Pause Marquee Slider' : 'Resume Auto Marquee'}
              className="w-9 h-9 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              {marqueeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => nudgeMarquee(340)}
              aria-label="Slide marquee right"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FLOATING RIGHT-SIDE LIQUID GLASS PURCHASE CARD (WITH IN-PLACE ANIMATED SIZE CHART) */}
        <div className="pdp-hero-card lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:w-[432px] z-30 p-4 sm:p-6 lg:p-0">
          <div className="bg-white/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 shadow-[0_32px_84px_-14px_rgba(0,0,0,0.22)] p-6 sm:p-7">
            <div ref={heroCardBodyRef}>
              {sizeChartInlineOpen ? (
                /* INLINE ANIMATED SIZE CHART VIEW (REPLACES HEADING & PURCHASE CONTROLS IN-PLACE) */
                <div>
                  <div className="flex items-start justify-between gap-3 pb-4 mb-4 shadow-[0_1px_0_rgba(0,0,0,0.06)]">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Ruler className="w-3.5 h-3.5 text-[#104934]" />
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#104934]">
                          Interactive Size Chart
                        </span>
                      </div>
                      <h2
                        className="text-base font-medium text-black leading-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {product.title}
                      </h2>
                      <p className="text-[11px] text-black/60 mt-1">
                        {product.sizeChartNote || 'Flat garment measurements in inches · Tap a row to select'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSizeChartInlineOpen(false)}
                      aria-label="Close inline size chart"
                      className="w-8 h-8 bg-black/[0.05] text-black hover:bg-black hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Interactive Selectable Size Chart Table */}
                  <div className="overflow-x-auto mb-4">
                    <table className="w-full text-[11px] text-left tabular-nums">
                      <thead>
                        <tr className="bg-black text-white">
                          <th className="py-2 px-2.5 font-semibold uppercase tracking-wider">Size</th>
                          {activeSizeColumns.map((col) => (
                            <th
                              key={col.key}
                              className="py-2 px-2.5 font-semibold uppercase tracking-wider"
                            >
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sizeChartRows.map((row, idx) => {
                          const normalizedSize =
                            product.sizes.find(
                              (s) => s.trim().toLowerCase() === row.size.trim().toLowerCase()
                            ) || row.size;
                          const rowStock = product.stockBySize[normalizedSize];
                          const outOfStock = rowStock !== undefined && rowStock <= 0;
                          const isSelected =
                            selectedSize.trim().toLowerCase() === row.size.trim().toLowerCase();

                          return (
                            <tr
                              key={`${row.size}-${idx}`}
                              onClick={() => !outOfStock && handleSelectSizeFromChart(row.size)}
                              role="button"
                              tabIndex={outOfStock ? -1 : 0}
                              aria-label={`Select size ${row.size}`}
                              onKeyDown={(e) => {
                                if (!outOfStock && (e.key === 'Enter' || e.key === ' ')) {
                                  e.preventDefault();
                                  handleSelectSizeFromChart(row.size);
                                }
                              }}
                              className={`transition-colors ${
                                outOfStock
                                  ? 'bg-black/[0.03] text-black/30 line-through cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#104934] text-white font-semibold cursor-pointer'
                                  : idx % 2 === 0
                                  ? 'bg-[#104934]/[0.045] text-black hover:bg-black hover:text-white cursor-pointer'
                                  : 'bg-white/75 text-black hover:bg-black hover:text-white cursor-pointer'
                              }`}
                            >
                              <td className="py-2.5 px-2.5 font-semibold">
                                <span className="inline-flex items-center gap-1.5">
                                  <span>{row.size}</span>
                                  {isSelected && <Check className="w-3 h-3 shrink-0" />}
                                </span>
                              </td>
                              {activeSizeColumns.map((col) => (
                                <td key={col.key} className="py-2.5 px-2.5">
                                  {row[col.key] || '—'}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Active Selection Summary + Direct Return / Bag CTAs */}
                  <div className="bg-[#104934]/[0.06] px-3.5 py-2.5 mb-4 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-black">
                      Active Size: <strong className="text-[#104934]">{selectedSize}</strong>
                      {sizeStock > 0 && sizeStock <= 5 ? ` · ${sizeStock} left` : ''}
                    </span>
                    <span className="text-black/60">{product.fit}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSizeChartInlineOpen(false)}
                      className="py-3 px-4 bg-black/[0.06] text-black text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      Done ({selectedSize})
                    </button>
                    <button
                      type="button"
                      disabled={sizeStock <= 0}
                      onClick={() => {
                        handleAdd();
                        setSizeChartInlineOpen(false);
                      }}
                      className="py-3 px-4 bg-[#104934] text-white text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-black disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      Add {selectedSize} to Bag
                    </button>
                  </div>
                </div>
              ) : (
                /* STANDARD FLOATING PURCHASE VIEW */
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src="/assets/aistudio/Avore_f9baab46.png"
                        alt="AVOR"
                        style={{ filter: 'url(#avor-alpha-knockout)' }}
                        className="h-3 w-auto object-contain shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#104934] font-semibold truncate">
                        {product.collection}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      aria-label={wishlisted ? 'Remove from saved items' : 'Save to wishlist'}
                      className="p-1 text-black hover:text-[#104934] transition-colors shrink-0 cursor-pointer"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${wishlisted ? 'fill-[#104934] text-[#104934]' : ''}`}
                      />
                    </button>
                  </div>

                  <h1
                    className="text-base sm:text-lg font-medium text-black leading-snug mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {product.title}
                  </h1>

                  <div className="flex items-center gap-2.5 mb-3.5 tabular-nums">
                    <span className="text-base font-semibold text-black">
                      {formatDisplayPrice(effectiveUnitPrice, settings.currencyCode, countryCode)}
                    </span>
                    {(hasDiscount || isPromoApplied) && (
                      <>
                        <span className="text-sm text-black/45 line-through">
                          {formatDisplayPrice(
                            isPromoApplied && !hasDiscount
                              ? product.price
                              : product.compareAtPrice || product.price,
                            settings.currencyCode,
                            countryCode
                          )}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#104934] text-white">
                          -{isPromoApplied ? settings.promoDiscountPercent : savingsPercent}%
                        </span>
                      </>
                    )}
                  </div>

                  {/* Interactive Marketing Strip: Instant Promo Claim + Installment Breakdown */}
                  <div className="flex items-center justify-between gap-2 py-2.5 px-3 mb-4 bg-[#104934]/[0.07] text-[11px] text-black">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#104934] shrink-0" />
                      <span className="truncate">
                        {isPromoApplied ? (
                          <strong className="text-[#104934]">
                            Code {settings.promoCode} applied ({settings.promoDiscountPercent}% off)
                          </strong>
                        ) : (
                          <>
                            Pay in 3x of <strong className="tabular-nums">{installmentAmount}</strong> ·{' '}
                            <strong className="text-[#104934]">{settings.promoCode}</strong>
                          </>
                        )}
                      </span>
                    </div>
                    {onApplyPromoCode && settings.promoCode && (
                      <button
                        type="button"
                        onClick={() =>
                          onApplyPromoCode(isPromoApplied ? '' : settings.promoCode)
                        }
                        className={`px-2 py-1 text-[10px] font-semibold uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                          isPromoApplied
                            ? 'bg-black text-white'
                            : 'bg-[#104934] text-white hover:bg-black'
                        }`}
                      >
                        {isPromoApplied ? 'Active' : `Save ${settings.promoDiscountPercent}%`}
                      </button>
                    )}
                  </div>

                  {/* SKU + Circular Color Dots */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 text-[11px]">
                    <span className="font-mono text-black/55 tracking-wider uppercase">
                      {product.sku}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="text-black/65">{selectedColor.name}</span>
                      <div className="flex items-center gap-1.5">
                        {product.colors.map((color) => {
                          const isSelected = selectedColor.name === color.name;
                          return (
                            <button
                              key={color.name}
                              type="button"
                              onClick={() => setSelectedColor(color)}
                              aria-label={`Select color ${color.name}`}
                              className={`w-3 h-3 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.22)] transition-all cursor-pointer ${
                                isSelected ? 'ring-1 ring-offset-2 ring-black' : 'opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: color.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* SIZE Header + INLINE SIZE GUIDE Trigger */}
                  <div className="mb-3.5">
                    <div className="flex items-center justify-between text-[11px] mb-2.5">
                      <span className="font-semibold uppercase tracking-wider text-black">
                        SIZE: <span className="text-[#104934]">{selectedSize}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSizeChartInlineOpen(true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-black hover:text-[#104934] underline underline-offset-4 cursor-pointer"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        <span>SIZE GUIDE</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {product.sizes.map((size) => {
                        const qtyLeft = product.stockBySize[size] ?? 0;
                        const outOfStock = qtyLeft <= 0;
                        const active = selectedSize === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={outOfStock}
                            onClick={() => setSelectedSize(size)}
                            className={`py-2.5 text-xs font-semibold transition-colors ${
                              outOfStock
                                ? 'bg-black/[0.04] text-black/30 line-through cursor-not-allowed'
                                : active
                                ? 'bg-black text-white cursor-pointer'
                                : 'bg-white/80 text-black hover:bg-[#104934] hover:text-white cursor-pointer'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Scarcity & Dispatch Marketing Line */}
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-4">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#104934]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#104934] shrink-0" />
                      {sizeStock <= 0
                        ? `Size ${selectedSize} sold out`
                        : sizeStock <= 6
                        ? `Only ${sizeStock} left in ${selectedSize} · Ready to ship`
                        : 'In Stock · Same-day dispatch before 4 PM'}
                    </span>
                    <span className="text-black/55 shrink-0">
                      {qualifiesFreeDelivery ? 'Free Express' : product.modelInfo.split('·')[0].trim()}
                    </span>
                  </div>

                  {/* Quantity + Primary Dual Conversion CTAs */}
                  <div className="space-y-2.5">
                    <div className="flex items-stretch gap-2">
                      <div className="inline-flex items-center bg-black/[0.05] shrink-0">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="px-3 py-3 text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-black tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(Math.max(1, sizeStock), q + 1))}
                          aria-label="Increase quantity"
                          className="px-3 py-3 text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={sizeStock <= 0}
                        onClick={handleAdd}
                        className="flex-1 py-3.5 px-4 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] disabled:bg-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {addedFeedback ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>ADDED TO BAG</span>
                          </>
                        ) : sizeStock <= 0 ? (
                          <span>OUT OF STOCK</span>
                        ) : (
                          <span>ADD TO BAG</span>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={sizeStock <= 0}
                      onClick={handleBuy}
                      className="w-full py-3.5 px-6 bg-[#104934] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-black disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      ORDER NOW · FAST CHECKOUT
                    </button>
                  </div>

                  {/* Minimal 3-Signal Conversion Trust Footer */}
                  <div className="grid grid-cols-3 gap-2 pt-4 mt-4 shadow-[inset_0_1px_0_rgba(0,0,0,0.06)] text-[10px] text-black/65 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-[#104934]" />
                      <span>2–4 Day Delivery</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <CreditCard className="w-3.5 h-3.5 text-[#104934]" />
                      <span>COD &amp; Card</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <RefreshCw className="w-3.5 h-3.5 text-[#104934]" />
                      <span>7-Day Exchange</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* LUXURY EDITORIAL STATEMENT SPLIT — ASYMMETRIC, ZERO BOXED CARDS */}
      <section ref={editorialRef} className="w-full bg-white py-16 lg:py-24">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-center">
          <div className="pdp-editorial-reveal lg:col-span-5 px-4 sm:px-8 lg:px-14 space-y-7">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#104934] mb-3">
                {product.collection} · {product.sku}
              </p>
              <h2
                className="text-3xl sm:text-4xl lg:text-[42px] font-medium text-black leading-[1.08] tracking-tight mb-5"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                The Architecture of {product.subCategory}
              </h2>
              <p className="text-sm text-black/70 leading-relaxed max-w-lg">
                {product.description}
              </p>
            </div>

            {/* Clean Hairline Spec List (Pure Typography, Zero Grey Boxes) */}
            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-baseline justify-between gap-6 py-2.5 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)]">
                <span className="uppercase tracking-[0.16em] text-black/50 font-semibold shrink-0">
                  Fabric Mill
                </span>
                <span className="font-medium text-black text-right">{product.fabric}</span>
              </div>
              <div className="flex items-baseline justify-between gap-6 py-2.5 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)]">
                <span className="uppercase tracking-[0.16em] text-black/50 font-semibold shrink-0">
                  Silhouette
                </span>
                <span className="font-medium text-black text-right">{product.fit}</span>
              </div>
              <div className="flex items-baseline justify-between gap-6 py-2.5 shadow-[inset_0_-1px_0_rgba(0,0,0,0.06)]">
                <span className="uppercase tracking-[0.16em] text-black/50 font-semibold shrink-0">
                  Active Finish
                </span>
                <span className="font-medium text-black inline-flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]"
                    style={{ backgroundColor: selectedColor.hex }}
                  />
                  <span>{selectedColor.name}</span>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-6 py-2.5">
                <span className="uppercase tracking-[0.16em] text-black/50 font-semibold shrink-0">
                  Selected Fit
                </span>
                <span className="font-medium text-[#104934] text-right tabular-nums">
                  {activeMeasurementSummary}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Full-Bleed Editorial Plate + Floating Frosted Glass Fabric Callout */}
          <div className="pdp-editorial-reveal lg:col-span-7 relative">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-white overflow-hidden">
              <StudioProductMedia
                src={secondaryFeatureImage}
                alt={`${product.title} Fabric Detail`}
                tintHex={selectedColor.hex}
                className="object-cover object-center"
              />
              <div className="hidden sm:block absolute bottom-6 left-6 max-w-xs bg-white/76 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/68 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.16)]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#104934] mb-1.5">
                  Mill Specification
                </p>
                <p className="text-xs font-medium text-black leading-relaxed">
                  {product.fabric} · Tailored on the AVOR seasonal block ({product.modelInfo}).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH JET BLACK ATELIER DOSSIER & CLICKABLE LIVE SIZE MATRIX */}
      <section ref={craftBandRef} className="w-full bg-black text-white py-16 lg:py-22">
        <div className="w-full px-4 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Interactive Chapter Switcher */}
          <div className="pdp-craft-reveal lg:col-span-4 space-y-6">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#104934] mb-2">
                Product Dossier
              </p>
              <h3
                className="text-2xl sm:text-3xl font-medium text-white leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Tailoring, Measurements &amp; Care
              </h3>
            </div>

            <div className="space-y-1">
              {(
                [
                  { id: 'craft', num: '01', label: 'Tailoring & Construction' },
                  { id: 'sizing', num: '02', label: 'Interactive Size Matrix' },
                  { id: 'care', num: '03', label: 'Care & Preservation' },
                  { id: 'shipping', num: '04', label: 'Dispatch & 7-Day Exchanges' },
                ] as { id: DossierTab; num: string; label: string }[]
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#104934] text-white'
                        : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.09] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em]">
                      <span className="font-mono text-[10px] opacity-70">{tab.num}</span>
                      <span>{tab.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Animated Content Stage */}
          <div className="pdp-craft-reveal lg:col-span-8">
            <div ref={tabContentRef} className="bg-white/[0.04] p-6 sm:p-10 min-h-[260px]">
              {activeTab === 'craft' && (
                <div className="space-y-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#104934]">
                    01 · Craft &amp; Silhouette
                  </p>
                  <p className="text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                    {product.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/50 mb-1">
                        Fabrication
                      </p>
                      <p className="text-xs font-medium text-white">{product.fabric}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/50 mb-1">
                        Fit Block
                      </p>
                      <p className="text-xs font-medium text-white">{product.fit}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-white/50 mb-1">
                        Studio Model
                      </p>
                      <p className="text-xs font-medium text-white">{product.modelInfo}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'sizing' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#104934] mb-1">
                        02 · Interactive Size Matrix
                      </p>
                      <p className="text-xs text-white/65">
                        {product.sizeChartNote || 'Flat garment measurements in inches'} · Click any row to select your size
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-white bg-[#104934] px-3 py-1.5">
                      Selected: {selectedSize}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left tabular-nums">
                      <thead>
                        <tr className="bg-white/10 text-white uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4 font-semibold">Size</th>
                          {activeSizeColumns.map((col) => (
                            <th key={col.key} className="py-3 px-4 font-semibold">
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sizeChartRows.map((row, idx) => {
                          const normalizedSize =
                            product.sizes.find(
                              (s) => s.trim().toLowerCase() === row.size.trim().toLowerCase()
                            ) || row.size;
                          const rowStock = product.stockBySize[normalizedSize];
                          const outOfStock = rowStock !== undefined && rowStock <= 0;
                          const isSelected =
                            selectedSize.trim().toLowerCase() === row.size.trim().toLowerCase();
                          return (
                            <tr
                              key={`${row.size}-${idx}`}
                              onClick={() => !outOfStock && handleSelectSizeFromChart(row.size)}
                              className={`transition-colors ${
                                outOfStock
                                  ? 'text-white/30 line-through cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#104934] text-white font-semibold cursor-pointer'
                                  : idx % 2 === 0
                                  ? 'bg-white/[0.03] text-white/85 hover:bg-white/15 cursor-pointer'
                                  : 'bg-transparent text-white/85 hover:bg-white/15 cursor-pointer'
                              }`}
                            >
                              <td className="py-3 px-4 font-semibold">{row.size}</td>
                              {activeSizeColumns.map((col) => (
                                <td key={col.key} className="py-3 px-4">
                                  {row[col.key] || '—'}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'care' && (
                <div className="space-y-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#104934]">
                    03 · Garment Care Protocol
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {product.careInstructions.map((line, i) => (
                      <div key={line} className="p-4 bg-white/[0.05] flex items-start gap-3">
                        <span className="font-mono text-[11px] text-[#104934] font-semibold">
                          0{i + 1}
                        </span>
                        <span className="text-xs text-white/90 leading-relaxed">{line}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-5 tabular-nums">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#104934]">
                    04 · All-Pakistan Express Dispatch &amp; 7-Day Exchanges
                  </p>
                  <p className="text-sm text-white/85 leading-relaxed max-w-2xl">
                    Nationwide COD &amp; Prepaid delivery across 150+ cities in Pakistan (Karachi,
                    Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta &amp; more)
                    plus international express. Orders confirmed before 4:00 PM PKT dispatch the same
                    business day, with 7-day complimentary size exchange on unworn pieces.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                    <div className="p-4 bg-white/[0.05]">
                      <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">
                        Standard Express Rate
                      </p>
                      <p className="font-semibold text-white">
                        {formatDisplayPrice(
                          settings.standardShippingRate,
                          settings.currencyCode,
                          countryCode
                        )}
                      </p>
                    </div>
                    <div className="p-4 bg-[#104934]/40">
                      <p className="text-[10px] uppercase tracking-wider text-white/75 mb-1">
                        Complimentary Express Shipping
                      </p>
                      <p className="font-semibold text-white">
                        Orders above{' '}
                        {formatDisplayPrice(
                          settings.freeShippingThreshold,
                          settings.currencyCode,
                          countryCode
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* EDGE-TO-EDGE DUAL EDITORIAL DETAIL PLATES (FULL-WIDTH LOOKBOOK) */}
      <section ref={lookbookDuoRef} className="w-full bg-white pt-1">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-1">
          <div className="pdp-duo-plate relative aspect-[4/4.6] overflow-hidden bg-white group">
            <StudioProductMedia
              src={thirdFeatureImage}
              alt={`${product.title} Silhouette Plate`}
              tintHex={selectedColor.hex}
              className="object-cover object-top transition-transform duration-1000 group-hover:scale-[1.03]"
            />
            <div className="absolute bottom-5 left-5 px-4 py-2.5 bg-white/78 backdrop-blur-xl text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
              01 · {product.fit}
            </div>
          </div>

          <div className="pdp-duo-plate relative aspect-[4/4.6] overflow-hidden bg-white group">
            <StudioProductMedia
              src={fourthFeatureImage}
              alt={`${product.title} Texture Finish`}
              tintHex={selectedColor.hex}
              className="object-cover object-center transition-transform duration-1000 group-hover:scale-[1.03]"
            />
            <div className="absolute bottom-5 left-5 px-4 py-2.5 bg-white/78 backdrop-blur-xl text-[10px] font-semibold uppercase tracking-[0.18em] text-black">
              02 · {selectedColor.name}
            </div>
          </div>
        </div>
      </section>

      {/* STYLE IT WITH — EDGE-TO-EDGE FULL-WIDTH REPRESENT STUDIO CARDS */}
      {styledPairings.length > 0 && (
        <section ref={relatedRef} className="bg-white py-12 lg:py-16">
          <div className="w-full">
            <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#104934] mb-1">
                  Complete The Look
                </p>
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Style It With
                </h2>
              </div>
              <p className="text-xs text-black/65">
                Pair with tailored pieces · Use <strong className="text-[#104934]">{settings.promoCode}</strong> for {settings.promoDiscountPercent}% off
              </p>
            </div>

            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-1 gap-y-8">
              {styledPairings.map((item) => (
                <div key={item.id} className="pdp-related-card">
                  <ProductCard
                    product={item}
                    settings={settings}
                    countryCode={countryCode}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Photo Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photograph"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close enlarged gallery"
            className="absolute top-5 right-5 w-10 h-10 bg-white/90 backdrop-blur-md text-black flex items-center justify-center hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => stepFrame(-1)}
            aria-label="Previous lookbook photo"
            className="hidden sm:flex w-10 h-10 bg-white/90 backdrop-blur-md text-black items-center justify-center mr-4 hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-w-xl w-full aspect-[3/4] bg-white overflow-hidden shadow-2xl relative">
            <StudioProductMedia
              src={lookbookFrames[activeStripIndex]?.src || product.image}
              alt={product.title}
              tintHex={selectedColor.hex}
              className="object-cover"
            />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/85 text-white text-[10px] uppercase tracking-wider">
              {activeStripIndex + 1} / {lookbookFrames.length} ·{' '}
              {lookbookFrames[activeStripIndex]?.label}
            </div>
          </div>

          <button
            type="button"
            onClick={() => stepFrame(1)}
            aria-label="Next lookbook photo"
            className="hidden sm:flex w-10 h-10 bg-white/90 backdrop-blur-md text-black items-center justify-center ml-4 hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* STICKY FROSTED LIQUID GLASS CONVERSION BAR (ALWAYS WITHIN 1 TAP OF ORDERING) */}
      {showStickyDock && !lightboxOpen && !sizeChartInlineOpen && (
        <div
          aria-label="Quick order sticky bar"
          className="fixed bottom-0 inset-x-0 z-40 bg-white/86 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/78 shadow-[0_-14px_42px_rgba(0,0,0,0.14)]"
        >
          <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:block w-10 h-12 bg-white overflow-hidden shrink-0">
                <StudioProductMedia
                  src={product.image}
                  alt={product.title}
                  tintHex={selectedColor.hex}
                  variant="thumb"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-black truncate">{product.title}</p>
                <p className="text-[11px] text-black/60 truncate tabular-nums">
                  {selectedColor.name} ·{' '}
                  <strong className="text-black">
                    {formatDisplayPrice(effectiveUnitPrice, settings.currencyCode, countryCode)}
                  </strong>
                  {isPromoApplied && (
                    <span className="ml-1.5 text-[#104934] font-semibold">
                      ({settings.promoCode})
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Sticky quick size selector"
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="px-2.5 py-2.5 text-xs font-semibold bg-black/[0.06] text-black focus:outline-none cursor-pointer"
              >
                {product.sizes.map((size) => {
                  const qtyLeft = product.stockBySize[size] ?? 0;
                  return (
                    <option key={size} value={size} disabled={qtyLeft <= 0}>
                      {size}
                    </option>
                  );
                })}
              </select>

              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleAdd}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 bg-black text-white text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#104934] disabled:bg-black/30 transition-colors cursor-pointer"
              >
                {addedFeedback ? 'Added' : 'Add to Bag'}
              </button>

              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleBuy}
                className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 bg-[#104934] text-white text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-black disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Order Now</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
