import { useState } from 'react';
import { Bookmark, Check, Plus, X } from 'lucide-react';
import type { CountryCode, Product, ProductColor, StoreSettings } from '../types/store';
import { formatDisplayPrice } from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  countryCode: CountryCode;
  wishlisted?: boolean;
  dark?: boolean;
  labelOverride?: string;
  onToggleWishlist?: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => void;
}

function formatEditorialTitle(raw: string): string {
  if (!raw) return '';
  if (raw !== raw.toUpperCase()) return raw;
  return raw
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ');
}

export function ProductCard({
  product,
  settings,
  countryCode,
  wishlisted = false,
  dark = false,
  labelOverride,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product.colors[0] || { name: 'Jet Black', hex: '#000000', stock: 10 }
  );
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [justAddedSize, setJustAddedSize] = useState<string | null>(null);

  const hasDiscount =
    Boolean(product.compareAtPrice) && (product.compareAtPrice ?? 0) > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        (((product.compareAtPrice ?? 0) - product.price) / (product.compareAtPrice ?? 1)) * 100
      )
    : 0;

  const hoverImage =
    product.galleryImages?.find((img) => img && img !== product.image) || null;
  const statusNote =
    labelOverride ||
    (hasDiscount
      ? `SAVE ${discountPct}%`
      : product.badgeText || (product.category === 'New Arrivals' ? 'NEW ARRIVAL' : ''));

  const colourCount = Math.max(1, product.colors.length);

  const handleQuickSizePick = (size: string) => {
    onAddToCart(product, size, selectedColor, 1);
    setJustAddedSize(size);
    window.setTimeout(() => {
      setJustAddedSize(null);
      setQuickAddOpen(false);
    }, 650);
  };

  return (
    <article
      className="group flex flex-col"
      onMouseLeave={() => {
        if (!justAddedSize) setQuickAddOpen(false);
      }}
    >
      {/* Full-Bleed Borderless Represent Studio Image Frame */}
      <div
        className={`relative aspect-[3/4] overflow-hidden ${
          dark ? 'bg-black' : 'bg-white'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View ${product.title}`}
          className="relative block w-full h-full text-left cursor-pointer overflow-hidden"
        >
          <StudioProductMedia
            src={product.image}
            alt={product.title}
            tintHex={selectedColor.hex}
            dark={dark}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          {hoverImage && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out pointer-events-none">
              <StudioProductMedia
                src={hoverImage}
                alt={`${product.title} alternate view`}
                dark={dark}
                className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>
          )}
        </button>

        {/* Floating Minimal Top-Right Bookmark Icon (Unboxed, Zero Heavy Container) */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            aria-label={
              wishlisted
                ? `Remove ${product.title} from saved items`
                : `Bookmark ${product.title}`
            }
            className={`absolute top-2.5 right-2.5 w-7 h-7 flex items-center justify-center transition-colors cursor-pointer ${
              wishlisted
                ? 'text-[#104934]'
                : dark
                ? 'text-white/85 hover:text-white'
                : 'text-black/80 hover:text-black'
            }`}
          >
            <Bookmark
              className={`w-[15px] h-[15px] ${wishlisted ? 'fill-[#104934]' : ''}`}
              strokeWidth={1.45}
            />
          </button>
        )}

        {/* Floating Minimal Bottom-Right '+' Trigger (Unboxed, Identical to Represent) */}
        {!quickAddOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickAddOpen(true);
            }}
            aria-label={`Quick add ${product.title}`}
            className={`absolute bottom-2.5 right-2.5 w-7 h-7 flex items-center justify-center transition-transform duration-200 hover:scale-110 cursor-pointer ${
              dark ? 'text-white/90 hover:text-white' : 'text-black/80 hover:text-black'
            }`}
          >
            <Plus className="w-[16px] h-[16px]" strokeWidth={1.5} />
          </button>
        )}

        {/* Frosted Liquid-Glass Size Picker Bar */}
        {quickAddOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-2 bg-white/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 p-2 shadow-[0_14px_34px_rgba(0,0,0,0.16)] transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-black">
                {justAddedSize ? `Added Size ${justAddedSize}` : 'Quick Add Size'}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close quick add"
                className="text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {product.sizes.slice(0, 6).map((sz) => {
                const inStock = (product.stockBySize[sz] ?? 0) > 0;
                const added = justAddedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={!inStock}
                    onClick={() => handleQuickSizePick(sz)}
                    className={`flex-1 min-w-[30px] py-1.5 text-[10px] font-semibold tracking-wider transition-colors ${
                      !inStock
                        ? 'text-black/30 line-through cursor-not-allowed'
                        : added
                        ? 'bg-[#104934] text-white cursor-pointer'
                        : 'bg-white/85 text-black hover:bg-black hover:text-white cursor-pointer'
                    }`}
                  >
                    {added ? <Check className="w-3 h-3 mx-auto" /> : sz}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Tight Represent-Grade Typography Below Studio Image */}
      <div className="px-2.5 sm:px-3 pt-2.5 pb-3 flex flex-col flex-1">
        {/* Row 1: Compact Title Left + Price Right */}
        <div className="flex items-baseline justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className={`text-left text-[11px] sm:text-[12px] font-semibold tracking-[-0.01em] leading-snug hover:text-[#104934] transition-colors truncate cursor-pointer ${
              dark ? 'text-white' : 'text-black'
            }`}
          >
            {formatEditorialTitle(product.title)}
          </button>

          <div className="flex items-baseline gap-1.5 tabular-nums shrink-0">
            <span
              className={`text-[11px] sm:text-[12px] font-medium ${
                dark ? 'text-white' : 'text-black'
              }`}
            >
              {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
            </span>
            {hasDiscount && (
              <span
                className={`text-[10px] line-through ${
                  dark ? 'text-white/40' : 'text-black/40'
                }`}
              >
                {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Active Color Name */}
        <p className={`text-[11px] mt-0.5 truncate ${dark ? 'text-white/60' : 'text-black/55'}`}>
          {selectedColor.name}
        </p>

        {/* Row 3: Tiny Circular Swatch Dots + X Colours */}
        <div className="flex items-center gap-1.5 mt-1.5" aria-label="Color options">
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 4).map((color) => {
              const active = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  onClick={() => setSelectedColor(color)}
                  className={`w-2.5 h-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.24)] transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-2 ring-offset-black ring-[#104934]'
                        : 'ring-1 ring-offset-1 ring-offset-white ring-black'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className={`text-[10.5px] ${dark ? 'text-white/65' : 'text-black/60'}`}>
            {colourCount} {colourCount === 1 ? 'Colour' : 'Colours'}
          </span>
        </div>

        {/* Row 4: Quiet Inline Status (e.g. COMING SOON / NEW ARRIVAL) */}
        {statusNote && (
          <p
            className={`mt-1 text-[9.5px] font-medium uppercase tracking-[0.08em] ${
              hasDiscount ? 'text-[#104934]' : dark ? 'text-white/55' : 'text-black/50'
            }`}
          >
            {statusNote}
          </p>
        )}
      </div>
    </article>
  );
}
