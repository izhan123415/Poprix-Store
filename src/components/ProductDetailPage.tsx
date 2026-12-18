import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Maximize2,
  Minus,
  Pause,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import gsap from 'gsap';
import { ensureGsapRegistered, prefersReducedMotion, revealOnScroll } from '../utils/gsapAnimations';
import type {
  CountryCode,
  Product,
  ProductColor,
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

export function ProductDetailPage({
  product,
  relatedProducts,
  settings,
  countryCode,
  cartCount = 0,
  promoCode = '',
  wishlisted,
  onToggleWishlist,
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
    product.colors[0] || { name: 'Ivory Cream', hex: '#F9F7F3', stock: 15 }
  );
  const [quantity, setQuantity] = useState(1);
  const [activeStripIndex, setActiveStripIndex] = useState(0);
  const [marqueeRunning, setMarqueeRunning] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showStickyDock, setShowStickyDock] = useState(false);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const marqueeOffsetRef = useRef(0);
  const relatedRef = useRef<HTMLElement | null>(null);

  const isUnstitched = useMemo(
    () =>
      product.category === 'Unstitched' ||
      (product.subCategory || '').toLowerCase().includes('unstitched') ||
      product.sizes.some((s) => s.toUpperCase().includes('UNSTITCHED')),
    [product]
  );

  useEffect(() => {
    const nextSize =
      product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) || product.sizes[0] || 'M';
    setSelectedSize(nextSize);
    setSelectedColor(product.colors[0] || { name: 'Ivory Cream', hex: '#F9F7F3', stock: 15 });
    setQuantity(1);
  }, [product]);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyDock(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      if (relatedRef.current) {
        revealOnScroll('.pdp-related-card', relatedRef.current, {
          y: 22,
          stagger: 0.07,
          start: 'top 86%',
        });
      }
    }, pageRef);
    return () => ctx.revert();
  }, [product.id]);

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
      { label: 'Front Drape', imgClass: 'object-cover object-center' },
      { label: 'Dupatta & Border', imgClass: 'object-cover object-top' },
      { label: 'Silhouette Profile', imgClass: 'object-cover object-[50%_22%]' },
      { label: 'Embroidery & Weave', imgClass: 'object-cover object-center' },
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

  const sizeGridClass =
    product.sizes.length === 1
      ? 'grid-cols-1'
      : product.sizes.length === 2
      ? 'grid-cols-2'
      : product.sizes.length === 3
      ? 'grid-cols-3'
      : product.sizes.length === 4
      ? 'grid-cols-4'
      : 'grid-cols-5';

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

  const stepFrame = (delta: number) => {
    setActiveStripIndex((prev) => (prev + delta + lookbookFrames.length) % lookbookFrames.length);
  };

  const isPromoApplied =
    Boolean(settings.promoCode) &&
    promoCode.trim().toUpperCase() === settings.promoCode.trim().toUpperCase();

  const effectiveUnitPrice = isPromoApplied
    ? Math.round(product.price * (1 - settings.promoDiscountPercent / 100))
    : product.price;

  const qualifiesFreeDelivery =
    effectiveUnitPrice * quantity >= settings.freeShippingThreshold;

  return (
    <div ref={pageRef} className="bg-[#F9F7F3] text-[#3A2C26] overflow-x-clip">
      {/* FULL-BLEED AUTO-SLIDING MARQUEE LOOKBOOK + FLOATING PURCHASE CARD */}
      <section className="relative bg-[#F9F7F3] overflow-hidden">
        {/* Distraction-Free Conversion Top Bar — Borderless Controls */}
        <div className="absolute top-4 left-4 right-4 sm:left-6 sm:right-6 z-20 flex items-center justify-between gap-3 pointer-events-none">
          <div className="flex items-center gap-2.5 pointer-events-auto">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#F9F7F3]/95 backdrop-blur-xl text-[11px] font-medium uppercase tracking-wider text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Store</span>
            </button>
            <div className="hidden sm:flex items-center gap-2.5 px-4 py-2 bg-[#F9F7F3]/95 backdrop-blur-xl text-[11px] text-[#3A2C26]/70">
              <img
                src="/assets/aistudio/Avor_56463e8d.png"
                alt="AVOR Women's Fashion"
                className="h-5 w-auto object-contain mix-blend-multiply shrink-0"
                referrerPolicy="no-referrer"
              />
              <ChevronRight className="w-3 h-3 shrink-0" strokeWidth={1.6} />
              <span className="font-medium text-[#3A2C26] truncate max-w-[320px]">{product.title}</span>
            </div>
          </div>

          {onOpenCart && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 bg-[#F9F7F3]/95 backdrop-blur-xl text-[11px] font-semibold uppercase tracking-wider text-[#3A2C26] hover:bg-[#8B6F63] hover:text-[#F9F7F3] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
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
              <div key={dupIndex} className="flex gap-1 pr-1 bg-[#F9F7F3] shrink-0">
                {lookbookFrames.map((frame, idx) => (
                  <button
                    key={`${dupIndex}-${frame.id}`}
                    type="button"
                    onClick={() => {
                      setActiveStripIndex(idx);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Inspect ${frame.label}`}
                    className="relative w-[88vw] sm:w-[62vw] lg:w-[44vw] xl:w-[40vw] h-[78svh] sm:h-[90svh] lg:h-[100vh] shrink-0 overflow-hidden bg-[#EFE7DA] group cursor-zoom-in"
                  >
                    <StudioProductMedia
                      src={frame.src}
                      alt={`${product.title} — ${frame.label}`}
                      tintHex={selectedColor.hex}
                      className={`${frame.imgClass} transition-transform duration-700 group-hover:scale-[1.04]`}
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#F9F7F3]/90 backdrop-blur-md text-[10px] font-medium uppercase tracking-wider text-[#3A2C26] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      {frame.label}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Bare Vector Marquee Controls — Zero Box Background, Zero Border */}
          <div className="flex items-center gap-3 absolute bottom-5 right-5 lg:right-auto lg:bottom-6 lg:left-[34%] lg:-translate-x-1/2 z-20">
            <button
              type="button"
              onClick={() => nudgeMarquee(-340)}
              aria-label="Slide marquee left"
              className="p-1.5 text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)] hover:scale-110 transition-transform cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom lookbook photography"
              title="Expand Gallery"
              className="p-1.5 text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)] hover:scale-110 transition-transform cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => setMarqueeRunning((v) => !v)}
              aria-label={marqueeRunning ? 'Pause lookbook marquee' : 'Play lookbook marquee'}
              title={marqueeRunning ? 'Pause Marquee Slider' : 'Resume Auto Marquee'}
              className="p-1.5 text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)] hover:scale-110 transition-transform cursor-pointer"
            >
              {marqueeRunning ? <Pause className="w-4 h-4" strokeWidth={1.7} /> : <Play className="w-4 h-4" strokeWidth={1.7} />}
            </button>
            <button
              type="button"
              onClick={() => nudgeMarquee(340)}
              aria-label="Slide marquee right"
              className="p-1.5 text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.6)] hover:scale-110 transition-transform cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.7} />
            </button>
          </div>
        </div>

        {/* FLOATING RIGHT-SIDE FROSTED PURCHASE CARD — Borderless */}
        <div className="pdp-hero-card lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2 lg:w-[440px] z-30 p-4 sm:p-6 lg:p-0">
          <div className="bg-[#F9F7F3]/92 backdrop-blur-2xl supports-[backdrop-filter]:bg-[#F9F7F3]/86 shadow-[0_24px_70px_-14px_rgba(58,44,38,0.2)] p-6 sm:p-7">
            <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src="/assets/aistudio/Avor_56463e8d.png"
                        alt="AVOR Women's Fashion"
                        className="h-7 w-auto object-contain shrink-0 mix-blend-multiply"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#8B6F63] font-semibold truncate">
                        {product.collection} · {product.subCategory}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      aria-label={wishlisted ? 'Remove from saved items' : 'Save to wishlist'}
                      className="p-1 text-[#3A2C26] hover:text-[#8B6F63] transition-colors shrink-0 cursor-pointer"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${wishlisted ? 'fill-[#8B6F63] text-[#8B6F63]' : ''}`}
                      />
                    </button>
                  </div>

                  <h1
                    className="text-lg sm:text-xl font-medium text-[#3A2C26] leading-snug mb-2"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {product.title}
                  </h1>

                  <div className="flex items-center gap-2.5 mb-3.5 tabular-nums">
                    <span className="text-base font-semibold text-[#3A2C26]">
                      {formatDisplayPrice(effectiveUnitPrice, settings.currencyCode, countryCode)}
                    </span>
                    {(hasDiscount || isPromoApplied) && (
                      <>
                        <span className="text-sm text-[#3A2C26]/45 line-through">
                          {formatDisplayPrice(
                            isPromoApplied && !hasDiscount
                              ? product.price
                              : product.compareAtPrice || product.price,
                            settings.currencyCode,
                            countryCode
                          )}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#D9A7A7] text-[#3A2C26]">
                          -{isPromoApplied ? settings.promoDiscountPercent : savingsPercent}%
                        </span>
                      </>
                    )}
                  </div>

                  {/* SKU + Color Shade Swatches — Borderless */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-3.5 text-[11px]">
                    <span className="font-mono text-[#3A2C26]/55 tracking-wider uppercase">
                      {product.sku}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[#3A2C26]/75">{selectedColor.name}</span>
                      <div className="flex items-center gap-2">
                        {product.colors.map((color) => {
                          const isSelected = selectedColor.name === color.name;
                          return (
                            <button
                              key={color.name}
                              type="button"
                              onClick={() => setSelectedColor(color)}
                              aria-label={`Select color ${color.name}`}
                              className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                                isSelected ? 'scale-125' : 'opacity-70 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: color.hex }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* SIZE / FORMAT Selector */}
                  <div className="mb-3.5">
                    <div className="flex items-center justify-between text-[11px] mb-2.5">
                      <span className="font-semibold uppercase tracking-wider text-[#3A2C26]">
                        {isUnstitched ? 'FORMAT:' : 'SIZE:'}{' '}
                        <span className="text-[#8B6F63]">{selectedSize}</span>
                      </span>
                    </div>

                    <div className={`grid ${sizeGridClass} gap-2`}>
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
                            className={`py-2.5 px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              outOfStock
                                ? 'bg-[#3A2C26]/[0.05] text-[#3A2C26]/30 line-through cursor-not-allowed'
                                : active
                                ? 'bg-[#3A2C26] text-[#F9F7F3] cursor-pointer'
                                : 'bg-white text-[#3A2C26] hover:bg-[#8B6F63] hover:text-[#F9F7F3] cursor-pointer'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live Availability & Dispatch Line */}
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-4">
                    <span className="font-medium text-[#8B6F63]">
                      {sizeStock <= 0
                        ? `${selectedSize} sold out`
                        : sizeStock <= 6
                        ? `Only ${sizeStock} left in ${selectedSize} · Ready to ship`
                        : 'In Stock · Same-day dispatch before 4 PM'}
                    </span>
                    <span className="text-[#3A2C26]/65 shrink-0">
                      {qualifiesFreeDelivery ? 'Free Express' : product.modelInfo.split('·')[0].trim()}
                    </span>
                  </div>

                  {/* Quantity + Primary Dual Conversion CTAs */}
                  <div className="space-y-2.5">
                    <div className="flex items-stretch gap-2">
                      <div className="inline-flex items-center bg-[#EFE7DA] shrink-0">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                          className="px-3 py-3 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-[#3A2C26] tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(Math.max(1, sizeStock), q + 1))}
                          aria-label="Increase quantity"
                          className="px-3 py-3 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={sizeStock <= 0}
                        onClick={handleAdd}
                        className="flex-1 py-3.5 px-4 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] disabled:bg-[#3A2C26]/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
                      className="w-full py-3.5 px-6 bg-[#8B6F63] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#3A2C26] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      ORDER NOW · FAST CHECKOUT
                    </button>
                  </div>

                  {/* Minimal 3-Signal Conversion Trust Footer */}
                  <div className="grid grid-cols-3 gap-2 pt-4 mt-4 text-[10px] text-[#3A2C26]/70 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <Truck className="w-4 h-4 text-[#8B6F63]" strokeWidth={1.5} />
                      <span>2–4 Day Delivery</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Landmark className="w-4 h-4 text-[#8B6F63]" strokeWidth={1.5} />
                      <span>COD &amp; Bank</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <RefreshCw className="w-4 h-4 text-[#8B6F63]" strokeWidth={1.5} />
                      <span>7-Day Exchange</span>
                    </div>
                  </div>
            </div>
          </div>
        </div>
      </section>

      {/* STYLE IT WITH — COMPLETE THE LOOK */}
      {styledPairings.length > 0 && (
        <section ref={relatedRef} className="bg-[#F9F7F3] py-12 lg:py-16">
          <div className="w-full">
            <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8B6F63] mb-1">
                  Complete The Look
                </p>
                <h2
                  className="text-xl sm:text-2xl lg:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Curated Pairings
                </h2>
              </div>
              <p className="text-xs text-[#3A2C26]/70">
                Pair with signature pieces · Use <strong className="text-[#8B6F63]">{settings.promoCode}</strong> for {settings.promoDiscountPercent}% off
              </p>
            </div>

            <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-x-[3px] gap-y-7 sm:gap-y-8 px-0">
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
          className="fixed inset-0 z-50 bg-[#3A2C26]/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close enlarged gallery"
            className="absolute top-6 right-6 p-2 text-white/90 hover:text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] hover:scale-110 transition-all cursor-pointer"
          >
            <X className="w-7 h-7" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => stepFrame(-1)}
            aria-label="Previous lookbook photo"
            className="hidden sm:flex p-3 mr-4 text-white/90 hover:text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] hover:scale-110 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-9 h-9" strokeWidth={1.4} />
          </button>

          <div className="max-w-xl w-full aspect-[3/4] bg-[#F9F7F3] overflow-hidden shadow-2xl relative">
            <StudioProductMedia
              src={lookbookFrames[activeStripIndex]?.src || product.image}
              alt={product.title}
              tintHex={selectedColor.hex}
              className="object-cover"
            />
            <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#3A2C26]/88 text-[#F9F7F3] text-[10px] uppercase tracking-wider">
              {activeStripIndex + 1} / {lookbookFrames.length} ·{' '}
              {lookbookFrames[activeStripIndex]?.label}
            </div>
          </div>

          <button
            type="button"
            onClick={() => stepFrame(1)}
            aria-label="Next lookbook photo"
            className="hidden sm:flex p-3 ml-4 text-white/90 hover:text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] hover:scale-110 transition-all cursor-pointer"
          >
            <ChevronRight className="w-9 h-9" strokeWidth={1.4} />
          </button>
        </div>
      )}

      {/* STICKY FROSTED CONVERSION BAR */}
      {showStickyDock && !lightboxOpen && (
        <div
          aria-label="Quick order sticky bar"
          className="fixed bottom-0 inset-x-0 z-40 bg-[#F9F7F3]/95 backdrop-blur-2xl shadow-[0_-12px_36px_rgba(58,44,38,0.1)]"
        >
          <div className="w-full px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:block w-10 h-12 bg-[#EFE7DA] overflow-hidden shrink-0">
                <StudioProductMedia
                  src={product.image}
                  alt={product.title}
                  tintHex={selectedColor.hex}
                  variant="thumb"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#3A2C26] truncate">{product.title}</p>
                <p className="text-[11px] text-[#3A2C26]/65 truncate tabular-nums">
                  {selectedColor.name} ·{' '}
                  <strong className="text-[#3A2C26]">
                    {formatDisplayPrice(effectiveUnitPrice, settings.currencyCode, countryCode)}
                  </strong>
                  {isPromoApplied && (
                    <span className="ml-1.5 text-[#8B6F63] font-semibold">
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
                className="px-2.5 py-2 text-xs font-semibold bg-white text-[#3A2C26] focus:outline-none cursor-pointer"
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
                className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 bg-[#3A2C26] text-[#F9F7F3] text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#8B6F63] disabled:bg-[#3A2C26]/30 transition-colors cursor-pointer"
              >
                {addedFeedback ? 'Added' : 'Add to Bag'}
              </button>

              <button
                type="button"
                disabled={sizeStock <= 0}
                onClick={handleBuy}
                className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 bg-[#8B6F63] text-[#F9F7F3] text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#3A2C26] disabled:opacity-50 transition-colors cursor-pointer"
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
