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
import type { CountryCode, Product, ProductColor, StoreSettings } from '../types/store';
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

const SIZE_MEASUREMENTS = [
  { size: 'XS', chest: '38"', length: '26.5"', shoulder: '17.5"' },
  { size: 'S', chest: '40"', length: '27.5"', shoulder: '18.2"' },
  { size: 'M', chest: '42"', length: '28.5"', shoulder: '19.0"' },
  { size: 'L', chest: '44"', length: '29.5"', shoulder: '19.8"' },
  { size: 'XL', chest: '47"', length: '30.5"', shoulder: '20.5"' },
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
    product.colors[0] || { name: 'Obsidian Black', hex: '#141414', stock: 15 }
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
  const accent = settings.accentColor || '#4A3222';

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

  // Sort styled pairing products to favor complementary categories first
  const styledPairings = useMemo(() => {
    const complementary = relatedProducts.filter((p) => p.subCategory !== product.subCategory);
    const sameCategory = relatedProducts.filter((p) => p.subCategory === product.subCategory);
    return [...complementary, ...sameCategory].slice(0, 4);
  }, [relatedProducts, product.subCategory]);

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

  const activeMeasurement =
    SIZE_MEASUREMENTS.find((m) => m.size === selectedSize) || SIZE_MEASUREMENTS[2];

  const installmentAmount = formatDisplayPrice(
    Math.round(product.price / 3),
    settings.currencyCode,
    countryCode
  );

  const secondaryFeatureImage = galleryPool[1 % galleryPool.length] || product.image;

  return (
    <div className="bg-[#FAF7F2] text-[#1D1511] overflow-x-clip">
      {/* FULL-BLEED AUTO-SLIDING MARQUEE LOOKBOOK + FLOATING LIQUID GLASS PURCHASE CARD */}
      <section className="relative bg-[#ECE5DA] border-b border-[#E3D9CB] overflow-hidden">
        {/* Top-Left Floating Frosted Breadcrumb & Back */}
        <div className="absolute top-4 left-4 sm:left-6 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/80 backdrop-blur-xl border border-white/85 shadow-sm text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] hover:bg-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/75 backdrop-blur-xl border border-white/80 shadow-sm text-[11px] text-[#5C4E44]">
            <span>{product.category}</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-[#1D1511] truncate max-w-[200px]">
              {product.title}
            </span>
          </div>
        </div>

        {/* Continuous Seamless Horizontal Marquee Slider */}
        <div
          className="relative w-full overflow-hidden select-none"
          aria-label="Product editorial lookbook marquee"
        >
          <div
            ref={marqueeTrackRef}
            className="flex w-max will-change-transform"
          >
            {[0, 1].map((dupIndex) => (
              <div key={dupIndex} className="flex gap-0.5 pr-0.5 bg-[#DFD6C9] shrink-0">
                {lookbookFrames.map((frame, idx) => (
                  <button
                    key={`${dupIndex}-${frame.id}`}
                    type="button"
                    onClick={() => {
                      setActiveStripIndex(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Inspect ${frame.label}`}
                    className="relative w-[74vw] sm:w-[46vw] lg:w-[27vw] xl:w-[25.5vw] h-[440px] sm:h-[540px] lg:h-[690px] shrink-0 overflow-hidden bg-[#ECE5DA] group cursor-zoom-in"
                  >
                    <StudioProductMedia
                      src={frame.src}
                      alt={`${product.title} — ${frame.label}`}
                      tintHex={selectedColor.hex}
                      className={`${frame.imgClass} transition-transform duration-700 group-hover:scale-[1.04]`}
                    />
                    <span className="absolute top-3 right-3 px-2 py-0.5 bg-white/85 backdrop-blur-md text-[10px] font-medium uppercase tracking-wider text-[#1D1511] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      0{idx + 1} · {frame.label}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Floating Liquid-Glass Marquee Controls */}
          <div className="flex items-center gap-1.5 absolute bottom-4 right-4 lg:right-auto lg:bottom-6 lg:left-[34%] lg:-translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => nudgeMarquee(-340)}
              aria-label="Slide marquee left"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl border border-white/85 shadow-md flex items-center justify-center text-[#1D1511] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom lookbook photography"
              title="Expand Gallery"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl border border-white/85 shadow-md flex items-center justify-center text-[#1D1511] hover:bg-white transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMarqueeRunning((v) => !v)}
              aria-label={marqueeRunning ? 'Pause lookbook marquee' : 'Play lookbook marquee'}
              title={marqueeRunning ? 'Pause Marquee Slider' : 'Resume Auto Marquee'}
              className="w-9 h-9 bg-white/75 backdrop-blur-xl border border-white/85 shadow-md flex items-center justify-center text-[#1D1511] hover:bg-white transition-colors cursor-pointer"
            >
              {marqueeRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => nudgeMarquee(340)}
              aria-label="Slide marquee right"
              className="w-9 h-9 bg-white/75 backdrop-blur-xl border border-white/85 shadow-md flex items-center justify-center text-[#1D1511] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FLOATING RIGHT-SIDE LIQUID GLASS PURCHASE CARD WITH POPRIX CREST */}
        <div className="lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:w-[416px] z-30 p-4 sm:p-6 lg:p-0">
          <div className="bg-white/64 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/58 border border-white/80 shadow-[0_24px_60px_-15px_rgba(29,21,17,0.24)] ring-1 ring-black/5 p-6 sm:p-7">
            {/* Brand Wordmark Lockup + Wishlist Heart */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-black/10">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-5 w-20 overflow-hidden shrink-0">
                  <img
                    src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                    alt="POPRIX"
                    style={{ filter: 'url(#poprix-alpha-knockout)' }}
                    className="w-full h-full object-contain scale-[1.24] origin-center"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#5C4E44] truncate">
                  · {product.collection}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                aria-label={wishlisted ? 'Remove from favorites' : 'Save to favorites'}
                className="p-1 text-[#1D1511] hover:text-[#4A3222] transition-colors shrink-0 cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#4A3222] text-[#4A3222]' : ''}`} />
              </button>
            </div>

            {/* Product Title */}
            <h1 className="text-sm sm:text-base font-semibold uppercase tracking-[0.06em] text-[#1D1511] leading-snug mb-2">
              {product.title}
            </h1>

            {/* Breakout Price + Strikethrough + Discount Badge */}
            <div className="flex items-center gap-2.5 mb-3.5 tabular-nums">
              <span className="text-base font-bold text-[#1D1511]">
                {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-sm text-[#8B7D70] line-through">
                    {formatDisplayPrice(
                      product.compareAtPrice!,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-[#4A3222] text-white">
                    -{savingsPercent}%
                  </span>
                </>
              )}
            </div>

            {/* Split-Pay Installment Strip */}
            <div className="flex items-center gap-2 py-2 px-3 mb-4 bg-white/70 border border-black/10 text-[11px] text-[#3F3128]">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#4A3222] text-white text-[9px] font-bold tracking-wider uppercase shrink-0">
                <CreditCard className="w-2.5 h-2.5" />
                <span>3X PAY</span>
              </span>
              <span>
                Pay in 3 installments of <strong className="tabular-nums">{installmentAmount}</strong>
              </span>
            </div>

            {/* SKU + Color Swatches Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-black/10 text-[11px]">
              <span className="font-mono text-[#6E5F52] tracking-wider uppercase">
                SKU: {product.sku}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[#5C4E44]">{selectedColor.name}</span>
                <div className="flex items-center gap-1.5">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor.name === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        aria-label={`Select color ${color.name}`}
                        className={`w-3.5 h-3.5 border transition-all cursor-pointer ${
                          isSelected
                            ? 'ring-1 ring-offset-1 ring-[#1D1511] border-[#1D1511]'
                            : 'border-black/25'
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
              <div className="flex items-center justify-between text-[11px] mb-2">
                <span className="font-semibold uppercase tracking-wider text-[#1D1511]">
                  SIZE
                  {sizeStock > 0 && sizeStock <= 5 && (
                    <span className="ml-2 font-normal text-[#8B4A2B] tabular-nums">
                      ({sizeStock} left)
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] hover:underline underline-offset-4 cursor-pointer"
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
                      className={`py-2.5 text-xs font-semibold border transition-colors ${
                        outOfStock
                          ? 'bg-white/40 text-[#AFA396] border-black/10 line-through cursor-not-allowed'
                          : active
                          ? 'bg-[#1D1511] text-white border-[#1D1511] cursor-pointer'
                          : 'bg-white/80 text-[#1D1511] border-black/20 hover:border-[#1D1511] cursor-pointer'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Model Info Centered Micro Line */}
            <p className="text-[11px] text-center text-[#5C4E44] mb-4">{product.modelInfo}</p>

            {/* Primary Dual CTAs: ADD TO BAG + BUY IT NOW */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleAdd}
                className="w-full py-3.5 px-6 text-white text-xs font-semibold uppercase tracking-[0.16em] hover:opacity-90 disabled:bg-neutral-400 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: accent }}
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
                className="w-full py-3.5 px-6 bg-white/75 border border-[#1D1511] text-[#1D1511] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#1D1511] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                BUY IT NOW
              </button>
            </div>

            <p className="text-[10px] text-center text-[#6E5F52] leading-relaxed mt-3.5">
              Actual colour of the product may vary slightly due to photographic lighting sources or
              your device.
            </p>
          </div>
        </div>
      </section>

      {/* SERVICE & ATELIER STRIP (BESPOKE ARCHITECTURAL HAIRLINES) */}
      <section className="bg-[#F2ECE3] border-b border-[#E3D9CB]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DFD5C7]">
          <div className="py-4 px-3 sm:px-5 flex items-center gap-3">
            <Award className="w-4 h-4 text-[#4A3222] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                Atelier Small-Batch
              </p>
              <p className="text-[10px] text-[#7A6B5D] truncate">{product.collection}</p>
            </div>
          </div>

          <div className="py-4 px-3 sm:px-5 flex items-center gap-3">
            <Truck className="w-4 h-4 text-[#4A3222] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                Express Dispatch
              </p>
              <p className="text-[10px] text-[#7A6B5D] truncate">2–4 Working Days Delivery</p>
            </div>
          </div>

          <div className="py-4 px-3 sm:px-5 flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#4A3222] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                {settings.codEnabled ? 'COD & Card Verified' : 'Verified Checkout'}
              </p>
              <p className="text-[10px] text-[#7A6B5D] truncate">
                Free above{' '}
                {formatDisplayPrice(
                  settings.freeShippingThreshold,
                  settings.currencyCode,
                  countryCode
                )}
              </p>
            </div>
          </div>

          <div className="py-4 px-3 sm:px-5 flex items-center gap-3">
            <RefreshCw className="w-4 h-4 text-[#4A3222] shrink-0" strokeWidth={1.75} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D1511] truncate">
                7-Day Easy Exchange
              </p>
              <p className="text-[10px] text-[#7A6B5D] truncate">Unworn with original tags</p>
            </div>
          </div>
        </div>
      </section>

      {/* EDITORIAL CONSTRUCTION & GARMENT SPECIFICATION DOSSIER */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Editorial Lookbook Plate & Atelier Stamp */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] bg-[#EAE2D6] border border-[#E3D9CB] overflow-hidden">
            <StudioProductMedia
              src={secondaryFeatureImage}
              alt={`${product.title} Editorial Campaign Plate`}
              tintHex={selectedColor.hex}
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-white/75 mb-1">
                  GARMENT DOSSIER · {product.sku}
                </p>
                <p
                  className="text-xl font-normal"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.collection}
                </p>
              </div>
              <div className="h-6 w-24 overflow-hidden shrink-0">
                <img
                  src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                  alt="POPRIX"
                  style={{ filter: 'url(#poprix-alpha-knockout) brightness(0) invert(1)' }}
                  className="w-full h-full object-contain scale-[1.24] origin-right"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Clean Architectural Specification Ledger + Tabbed Technical Details */}
        <div className="lg:col-span-7 space-y-8">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1.5">
              CRAFTED SILHOUETTE &amp; MILLWORK
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#1D1511] mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Design Architecture &amp; Material Notes
            </h2>
            <p className="text-sm text-[#4F4238] leading-relaxed max-w-2xl">
              {product.description}
            </p>
          </div>

          {/* Unboxed Architectural Spec Matrix */}
          <div className="border-y border-[#DFD5C7] divide-y divide-[#DFD5C7] text-xs">
            <div className="py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-[#7A6B5D]">
                Fabric Mill
              </span>
              <span className="col-span-8 sm:col-span-9 text-[#1D1511] font-medium">
                {product.fabric}
              </span>
            </div>
            <div className="py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-[#7A6B5D]">
                Cut &amp; Fit Block
              </span>
              <span className="col-span-8 sm:col-span-9 text-[#1D1511] font-medium">
                {product.fit}
              </span>
            </div>
            <div className="py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-[#7A6B5D]">
                Active Colorway
              </span>
              <span className="col-span-8 sm:col-span-9 text-[#1D1511] font-medium inline-flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 border border-black/25"
                  style={{ backgroundColor: selectedColor.hex }}
                />
                <span>{selectedColor.name}</span>
              </span>
            </div>
            <div className="py-3.5 grid grid-cols-12 gap-4">
              <span className="col-span-4 sm:col-span-3 font-semibold uppercase tracking-wider text-[#7A6B5D]">
                Selected Size Fit
              </span>
              <div className="col-span-8 sm:col-span-9 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span className="text-[#1D1511] font-medium">
                  Size {selectedSize}: Chest {activeMeasurement.chest} · Length{' '}
                  {activeMeasurement.length} · Shoulder {activeMeasurement.shoulder}
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#4A3222] underline underline-offset-4 cursor-pointer"
                >
                  Full Size Table
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Technical Specification Tabs (No Stacked AI Accordions) */}
          <div>
            <div className="flex items-center gap-5 sm:gap-6 border-b border-[#DFD5C7] overflow-x-auto">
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
                    className={`pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 -mb-px transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-[#4A3222] border-[#4A3222]'
                        : 'text-[#7A6B5D] border-transparent hover:text-[#1D1511]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="pt-5 text-xs text-[#4F4238] leading-relaxed">
              {specTab === 'tailoring' && (
                <div className="space-y-3">
                  <p>
                    Patterned on POPRIX&apos;s signature seasonal block for clean shoulder drop and
                    structured layering without bulk.
                  </p>
                  <p className="text-[#7A6B5D]">
                    {product.modelInfo} · Select your usual size for the intended atelier drape, or
                    size down for a closer tailored fit.
                  </p>
                </div>
              )}

              {specTab === 'care' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.careInstructions.map((line, i) => (
                    <div
                      key={line}
                      className="py-2.5 border-b border-[#E7DFD3] flex items-baseline gap-2.5"
                    >
                      <span className="font-mono text-[10px] font-semibold text-[#7B5A44]">
                        0{i + 1}.
                      </span>
                      <span className="text-[#1D1511]">{line}</span>
                    </div>
                  ))}
                </div>
              )}

              {specTab === 'shipping' && (
                <div className="space-y-2.5 tabular-nums">
                  <p>
                    Orders confirmed before 4:00 PM dispatch the same business day from our regional
                    fulfillment studio via tracked express courier.
                  </p>
                  <p className="text-[#1D1511] font-medium">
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

      {/* CURATED PAIRINGS ("STYLED WITH THIS PIECE") */}
      {styledPairings.length > 0 && (
        <section className="border-t border-[#E3D9CB] bg-[#F2ECE3] py-14">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#7B5A44] mb-1">
                  CURATED WARDROBE PAIRINGS
                </p>
                <h2
                  className="text-2xl font-semibold text-[#1D1511]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Style It With
                </h2>
              </div>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3222] hover:underline underline-offset-4 cursor-pointer"
              >
                <span>Back to Collection</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {styledPairings.map((item) => {
                const defaultSize =
                  item.sizes.find((s) => (item.stockBySize[s] ?? 0) > 0) || item.sizes[0] || 'M';
                const defaultColor = item.colors[0] || {
                  name: 'Signature',
                  hex: '#141414',
                  stock: 10,
                };
                return (
                  <article
                    key={item.id}
                    className="group bg-[#FAF7F2] border border-[#E3D9CB] hover:border-[#4A3222] transition-colors flex flex-col"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#ECE5DA]">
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
                        className="absolute inset-x-3 bottom-3 py-2 px-3 bg-white/88 backdrop-blur-md border border-white text-[#1D1511] text-[10px] font-semibold uppercase tracking-widest opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:bg-[#4A3222] hover:text-white cursor-pointer"
                      >
                        Quick Add · {defaultSize}
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#7B5A44] mb-1">
                          {item.collection} · {item.subCategory}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(item)}
                          className="text-xs sm:text-sm font-semibold text-[#1D1511] hover:text-[#4A3222] text-left cursor-pointer block mb-1.5"
                        >
                          {item.title}
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[#1D1511] tabular-nums">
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

      {/* Fullscreen Photo Lightbox Modal with Prev/Next Gallery Navigation */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product photograph"
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close enlarged gallery"
            className="absolute top-5 right-5 w-10 h-10 bg-white/85 text-[#1D1511] flex items-center justify-center hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => stepFrame(-1)}
            aria-label="Previous lookbook photo"
            className="hidden sm:flex w-10 h-10 bg-white/80 text-[#1D1511] items-center justify-center mr-4 hover:bg-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="max-w-xl w-full aspect-[3/4] bg-[#FAF7F2] overflow-hidden border border-white/25 shadow-2xl relative">
            <StudioProductMedia
              src={lookbookFrames[activeStripIndex]?.src || product.image}
              alt={product.title}
              tintHex={selectedColor.hex}
              className="object-cover"
            />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-black/65 backdrop-blur-md text-white text-[10px] uppercase tracking-wider">
              0{activeStripIndex + 1} / 0{lookbookFrames.length} ·{' '}
              {lookbookFrames[activeStripIndex]?.label}
            </div>
          </div>

          <button
            type="button"
            onClick={() => stepFrame(1)}
            aria-label="Next lookbook photo"
            className="hidden sm:flex w-10 h-10 bg-white/80 text-[#1D1511] items-center justify-center ml-4 hover:bg-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Size Chart Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Garment Size Chart"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#FAF7F2] border border-[#E3D9CB] max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E3D9CB]">
              <div>
                <h3 className="text-lg font-semibold text-[#1D1511]">POPRIX Size Chart</h3>
                <p className="text-xs text-[#7A6B5D]">Garment flat measurements in inches</p>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size chart"
                className="p-1.5 text-[#7A6B5D] hover:text-[#1D1511] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left tabular-nums">
                <thead>
                  <tr className="border-b border-[#E3D9CB] text-xs text-[#7A6B5D]">
                    <th className="py-2.5 font-medium">Size</th>
                    <th className="py-2.5 font-medium">Chest</th>
                    <th className="py-2.5 font-medium">Length</th>
                    <th className="py-2.5 font-medium">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DFD5]">
                  {SIZE_MEASUREMENTS.map((row) => (
                    <tr
                      key={row.size}
                      className={row.size === selectedSize ? 'bg-[#F2ECE3] font-semibold' : ''}
                    >
                      <td className="py-2.5">{row.size}</td>
                      <td className="py-2.5">{row.chest}</td>
                      <td className="py-2.5">{row.length}</td>
                      <td className="py-2.5">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
