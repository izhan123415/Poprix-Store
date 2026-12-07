import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Heart,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import type {
  CountryCode,
  Product,
  ProductColor,
  ProductSizeChartRow,
  StoreSettings,
} from '../types/store';
import { formatDisplayPrice } from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  settings: StoreSettings;
  countryCode: CountryCode;
  wishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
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

export function ProductDetailPage({
  product,
  relatedProducts,
  settings,
  countryCode,
  wishlisted,
  onToggleWishlist,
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
  const [activeStripIndex, setActiveStripIndex] = useState(0);
  const [marqueeRunning, setMarqueeRunning] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [specTab, setSpecTab] = useState<'tailoring' | 'care' | 'shipping'>('tailoring');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const marqueeOffsetRef = useRef(0);

  useEffect(() => {
    const nextSize =
      product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0] || 'M';
    setSelectedSize(nextSize);
    setSelectedColor(product.colors[0] || { name: 'Jet Black', hex: '#000000', stock: 15 });
  }, [product]);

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
    onAddToCart(product, selectedSize, selectedColor, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuy = () => {
    if (sizeStock <= 0) return;
    onBuyNow(product, selectedSize, selectedColor, 1);
  };

  const stepFrame = (delta: number) => {
    setActiveStripIndex((prev) => (prev + delta + lookbookFrames.length) % lookbookFrames.length);
  };

  const installmentAmount = formatDisplayPrice(
    Math.round(product.price / 3),
    settings.currencyCode,
    countryCode
  );

  const secondaryFeatureImage = galleryPool[1 % galleryPool.length] || product.image;

  return (
    <div className="bg-white text-black overflow-x-clip">
      {/* FULL-BLEED AUTO-SLIDING MARQUEE LOOKBOOK + BORDERLESS LIQUID GLASS PURCHASE CARD */}
      <section className="relative bg-white overflow-hidden">
        {/* Top-Left Floating Frosted Breadcrumb & Back */}
        <div className="absolute top-4 left-4 sm:left-6 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-[11px] font-medium uppercase tracking-wider text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-white/85 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] text-[11px] text-black/60">
            <span>{product.category}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-medium text-black truncate max-w-[200px]">{product.title}</span>
          </div>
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
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/92 backdrop-blur-md text-[10px] font-medium uppercase tracking-wider text-black opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {frame.label}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Floating Borderless Liquid-Glass Marquee Controls */}
          <div className="flex items-center gap-1.5 absolute bottom-4 right-4 lg:right-auto lg:bottom-6 lg:left-[34%] lg:-translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => nudgeMarquee(-340)}
              aria-label="Slide marquee left"
              className="w-9 h-9 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom lookbook photography"
              title="Expand Gallery"
              className="w-9 h-9 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMarqueeRunning((v) => !v)}
              aria-label={marqueeRunning ? 'Pause lookbook marquee' : 'Play lookbook marquee'}
              title={marqueeRunning ? 'Pause Marquee Slider' : 'Resume Auto Marquee'}
              className="w-9 h-9 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              {marqueeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => nudgeMarquee(340)}
              aria-label="Slide marquee right"
              className="w-9 h-9 bg-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] flex items-center justify-center text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FLOATING RIGHT-SIDE BORDERLESS LIQUID GLASS PURCHASE CARD */}
        <div className="lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:w-[416px] z-30 p-4 sm:p-6 lg:p-0">
          <div className="bg-white/88 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/78 shadow-[0_30px_72px_-16px_rgba(0,0,0,0.22)] p-6 sm:p-7">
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
                aria-label={wishlisted ? 'Remove from favorites' : 'Save to favorites'}
                className="p-1 text-black hover:text-[#104934] transition-colors shrink-0 cursor-pointer"
              >
                <Heart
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

            <div className="flex items-center gap-2.5 mb-4 tabular-nums">
              <span className="text-base font-semibold text-black">
                {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-black/45 line-through">
                    {formatDisplayPrice(
                      product.compareAtPrice!,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#104934] text-white">
                    -{savingsPercent}%
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 py-2.5 px-3 mb-4 bg-[#104934]/[0.06] text-[11px] text-black">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-black text-white text-[9px] font-semibold tracking-wider uppercase shrink-0">
                <CreditCard className="w-2.5 h-2.5" />
                <span>3X PAY</span>
              </span>
              <span>
                Pay in 3 installments of <strong className="tabular-nums">{installmentAmount}</strong>
              </span>
            </div>

            {/* SKU + Color Swatches */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 text-[11px]">
              <span className="font-mono text-black/55 tracking-wider uppercase">
                {product.sku}
              </span>
              <div className="flex items-center gap-2.5">
                <span className="text-black/65">{selectedColor.name}</span>
                <div className="flex items-center gap-2">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor.name === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-label={`Select color ${color.name}`}
                        className={`w-3.5 h-3.5 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.2)] transition-all cursor-pointer ${
                          isSelected ? 'ring-1 ring-offset-2 ring-black' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* SIZE Header + SIZE GUIDE Action */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-[11px] mb-2.5">
                <span className="font-semibold uppercase tracking-wider text-black">
                  SIZE
                  {sizeStock > 0 && sizeStock <= 5 && (
                    <span className="ml-2 font-medium text-[#104934] tabular-nums">
                      ({sizeStock} left)
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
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
                          : 'bg-[#104934]/[0.06] text-black hover:bg-[#104934] hover:text-white cursor-pointer'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[11px] text-center text-black/60 mb-4">{product.modelInfo}</p>

            {/* Primary Dual CTAs: ADD TO BAG + BUY IT NOW (Zero Borders) */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleAdd}
                className="w-full py-3.5 px-6 bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#104934] disabled:bg-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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

              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleBuy}
                className="w-full py-3.5 px-6 bg-[#104934] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-black disabled:opacity-50 transition-colors cursor-pointer"
              >
                BUY IT NOW
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE ASSURANCE BAND — JET BLACK CONTRAST */}
      <section className="bg-black text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="py-3 px-2 flex items-center gap-3">
            <Award className="w-4 h-4 text-[#104934] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white truncate">
                Atelier Small-Batch
              </p>
              <p className="text-[10px] text-white/65 truncate">{product.collection}</p>
            </div>
          </div>

          <div className="py-3 px-2 flex items-center gap-3">
            <Truck className="w-4 h-4 text-[#104934] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white truncate">
                Express Dispatch
              </p>
              <p className="text-[10px] text-white/65 truncate">2–4 Working Days Delivery</p>
            </div>
          </div>

          <div className="py-3 px-2 flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#104934] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white truncate">
                {settings.codEnabled ? 'COD & Card Verified' : 'Verified Checkout'}
              </p>
              <p className="text-[10px] text-white/65 truncate">
                Free above{' '}
                {formatDisplayPrice(
                  settings.freeShippingThreshold,
                  settings.currencyCode,
                  countryCode
                )}
              </p>
            </div>
          </div>

          <div className="py-3 px-2 flex items-center gap-3">
            <RefreshCw className="w-4 h-4 text-[#104934] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-white truncate">
                7-Day Easy Exchange
              </p>
              <p className="text-[10px] text-white/65 truncate">Unworn with original tags</p>
            </div>
          </div>
        </div>
      </section>

      {/* GARMENT SPECIFICATION DETAILS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start bg-white">
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] bg-white overflow-hidden">
            <StudioProductMedia
              src={secondaryFeatureImage}
              alt={`${product.title} Campaign Plate`}
              tintHex={selectedColor.hex}
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/75 mb-1">
                  {product.sku}
                </p>
                <p className="text-xl font-normal" style={{ fontFamily: 'var(--font-display)' }}>
                  {product.collection}
                </p>
              </div>
              <img
                src="/assets/aistudio/Avore_f9baab46.png"
                alt="AVOR"
                style={{ filter: 'url(#avor-alpha-knockout) brightness(0) invert(1)' }}
                className="h-3 sm:h-3.5 w-auto object-contain shrink-0"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-medium text-black mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Fabric, Fit &amp; Specifications
            </h2>
            <p className="text-sm text-black/65 leading-relaxed max-w-2xl">
              {product.description}
            </p>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="bg-[#104934]/[0.05] px-4 py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-black/60">
                Fabric Mill
              </span>
              <span className="col-span-8 sm:col-span-9 text-black font-medium">
                {product.fabric}
              </span>
            </div>
            <div className="bg-white px-4 py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-black/60">
                Cut &amp; Fit
              </span>
              <span className="col-span-8 sm:col-span-9 text-black font-medium">
                {product.fit}
              </span>
            </div>
            <div className="bg-[#104934]/[0.05] px-4 py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-black/60">
                Active Colorway
              </span>
              <span className="col-span-8 sm:col-span-9 text-black font-medium inline-flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.2)]"
                  style={{ backgroundColor: selectedColor.hex }}
                />
                <span>{selectedColor.name}</span>
              </span>
            </div>
            <div className="bg-white px-4 py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-black/60">
                Selected Size Fit
              </span>
              <div className="col-span-8 sm:col-span-9 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span className="text-black font-medium">{activeMeasurementSummary}</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#104934] hover:text-black underline underline-offset-4 cursor-pointer"
                >
                  Full Size Table
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-7 overflow-x-auto pb-1">
              {[
                { key: 'tailoring', label: 'Tailoring & Sizing' },
                { key: 'care', label: 'Care Protocol' },
                { key: 'shipping', label: 'Shipping & Exchanges' },
              ].map((t) => {
                const active = specTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSpecTab(t.key as 'tailoring' | 'care' | 'shipping')}
                    className={`relative pb-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-[#104934]' : 'text-black/55 hover:text-black'
                    }`}
                  >
                    <span>{t.label}</span>
                    {active && (
                      <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#104934]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-5 text-xs text-black/65 leading-relaxed">
              {specTab === 'tailoring' && (
                <div className="space-y-3 bg-[#104934]/[0.04] p-5">
                  <p className="text-black">
                    Patterned on AVOR&apos;s seasonal block for clean shoulder lines and balanced
                    layering.
                  </p>
                  <p>
                    {product.modelInfo}
                    {product.sizeChartNote ? ` · ${product.sizeChartNote}` : ''}
                  </p>
                </div>
              )}

              {specTab === 'care' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.careInstructions.map((line) => (
                    <div
                      key={line}
                      className="p-4 bg-[#104934]/[0.04] flex items-center gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 bg-[#104934] shrink-0" />
                      <span className="text-black">{line}</span>
                    </div>
                  ))}
                </div>
              )}

              {specTab === 'shipping' && (
                <div className="space-y-2.5 bg-[#104934]/[0.04] p-5 tabular-nums">
                  <p>
                    Orders confirmed before 4:00 PM dispatch the same business day via tracked
                    express courier.
                  </p>
                  <p className="text-black font-medium">
                    Standard courier rate:{' '}
                    {formatDisplayPrice(
                      settings.standardShippingRate,
                      settings.currencyCode,
                      countryCode
                    )}{' '}
                    · Complimentary express shipping above{' '}
                    {formatDisplayPrice(
                      settings.freeShippingThreshold,
                      settings.currencyCode,
                      countryCode
                    )}
                    .
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STYLE IT WITH — BORDERLESS WHITE GALLERY */}
      {styledPairings.length > 0 && (
        <section className="bg-white py-16">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
              <h2
                className="text-2xl sm:text-3xl font-medium text-black"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Style It With
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-black hover:text-[#104934] underline underline-offset-4 cursor-pointer"
              >
                <span>Back to Collection</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {styledPairings.map((item) => {
                const defaultSize =
                  item.sizes.find((s) => (item.stockBySize[s] ?? 0) > 0) || item.sizes[0] || 'M';
                const defaultColor = item.colors[0] || {
                  name: 'Signature',
                  hex: '#000000',
                  stock: 10,
                };
                return (
                  <article key={item.id} className="group flex flex-col">
                    <div className="relative aspect-[3/4] overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="block w-full h-full cursor-pointer"
                        aria-label={`View ${item.title}`}
                      >
                        <StudioProductMedia
                          src={item.image}
                          alt={item.title}
                          className="group-hover:scale-[1.04] transition-transform duration-500"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onAddToCart(item, defaultSize, defaultColor, 1)}
                        className="absolute inset-x-3 bottom-3 py-2.5 px-3 bg-white/95 backdrop-blur-xl text-black text-[10px] font-semibold uppercase tracking-widest opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-[#104934] hover:text-white shadow-[0_10px_28px_rgba(0,0,0,0.14)] cursor-pointer"
                      >
                        Quick Add · {defaultSize}
                      </button>
                    </div>

                    <div className="pt-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#104934] mb-1">
                          {item.subCategory}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="text-xs sm:text-sm font-medium text-black hover:text-[#104934] transition-colors text-left cursor-pointer block mb-1.5"
                        >
                          {item.title}
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-black tabular-nums">
                        {formatDisplayPrice(item.price, settings.currencyCode, countryCode)}
                      </p>
                    </div>
                  </article>
                );
              })}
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
            className="absolute top-5 right-5 w-10 h-10 bg-white text-black flex items-center justify-center hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => stepFrame(-1)}
            aria-label="Previous lookbook photo"
            className="hidden sm:flex w-10 h-10 bg-white text-black items-center justify-center mr-4 hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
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
            className="hidden sm:flex w-10 h-10 bg-white text-black items-center justify-center ml-4 hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Dynamic Product Size Chart Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Garment Size Chart"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white max-w-2xl w-full p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5">
              <div>
                <h3
                  className="text-lg font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.title} — Size Chart
                </h3>
                <p className="text-xs text-black/60 mt-0.5">
                  {product.sizeChartNote || 'Flat garment measurements in inches unless noted'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size chart"
                className="p-1.5 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto bg-white">
              <table className="w-full text-sm text-left tabular-nums">
                <thead>
                  <tr className="bg-black text-white text-xs">
                    <th className="py-2.5 px-3 font-medium">Size</th>
                    {activeSizeColumns.map((col) => (
                      <th key={col.key} className="py-2.5 px-3 font-medium">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeChartRows.map((row, idx) => {
                    const isSelected =
                      row.size.trim().toLowerCase() === selectedSize.trim().toLowerCase();
                    return (
                      <tr
                        key={`${row.size}-${idx}`}
                        className={
                          isSelected
                            ? 'bg-[#104934] text-white font-semibold'
                            : idx % 2 === 0
                            ? 'bg-[#104934]/[0.04] text-black'
                            : 'bg-white text-black'
                        }
                      >
                        <td className="py-2.5 px-3">{row.size}</td>
                        {activeSizeColumns.map((col) => (
                          <td key={col.key} className="py-2.5 px-3">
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
        </div>
      )}
    </div>
  );
}
