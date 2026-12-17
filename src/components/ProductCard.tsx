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
    product.colors[0] || { name: 'Ivory Cream', hex: '#F9F7F3', stock: 10 }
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
      {/* Sharp Architectural Boutique Image Frame */}
      <div
        className={`relative aspect-[3/4] overflow-hidden border transition-colors duration-300 ${
          dark
            ? 'bg-[#3A2C26] border-[#F9F7F3]/15 group-hover:border-[#D9A7A7]/60'
            : 'bg-[#EFE7DA] border-[#D7C2A8]/55 group-hover:border-[#8B6F63]/70'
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

        {/* Minimal Top-Right Bookmark Trigger */}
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
            className={`absolute top-2.5 right-2.5 w-7 h-7 flex items-center justify-center bg-[#F9F7F3]/85 backdrop-blur-sm border border-[#D7C2A8]/50 transition-colors cursor-pointer ${
              wishlisted
                ? 'text-[#8B6F63] border-[#8B6F63]'
                : 'text-[#3A2C26]/80 hover:text-[#3A2C26] hover:bg-[#F9F7F3]'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#8B6F63]' : ''}`}
              strokeWidth={1.6}
            />
          </button>
        )}

        {/* Sharp Bottom-Right '+' Quick-Add Trigger */}
        {!quickAddOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickAddOpen(true);
            }}
            aria-label={`Quick add ${product.title}`}
            className="absolute bottom-2.5 right-2.5 w-8 h-8 flex items-center justify-center bg-[#F9F7F3]/92 backdrop-blur-sm border border-[#D7C2A8]/65 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] hover:border-[#3A2C26] transition-all duration-200 cursor-pointer shadow-[0_6px_16px_rgba(58,44,38,0.12)]"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        )}

        {/* Frosted Quick-Add Bar (supports Stitched sizes & Unstitched cuts) */}
        {quickAddOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-2 bg-[#F9F7F3]/92 backdrop-blur-2xl supports-[backdrop-filter]:bg-[#F9F7F3]/85 border border-[#D7C2A8]/60 p-2 shadow-[0_14px_34px_rgba(58,44,38,0.18)] transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3A2C26]">
                {justAddedSize ? `Added ${justAddedSize}` : 'Quick Add Option'}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close quick add"
                className="text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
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
                    className={`flex-1 min-w-[30px] py-1.5 px-1.5 text-[10px] font-semibold tracking-wider whitespace-nowrap transition-colors ${
                      !inStock
                        ? 'text-[#3A2C26]/30 line-through cursor-not-allowed'
                        : added
                        ? 'bg-[#8B6F63] text-[#F9F7F3] cursor-pointer'
                        : 'bg-white/90 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] cursor-pointer'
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

      {/* Editorial Product Typography Below Studio Image */}
      <div className="px-2 sm:px-2.5 pt-2.5 pb-3 flex flex-col flex-1">
        {/* Row 1: Compact Title Left + Price Right */}
        <div className="flex items-baseline justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className={`text-left text-[11px] sm:text-[12px] font-semibold tracking-[-0.01em] leading-snug hover:text-[#8B6F63] transition-colors truncate cursor-pointer ${
              dark ? 'text-[#F9F7F3]' : 'text-[#3A2C26]'
            }`}
          >
            {formatEditorialTitle(product.title)}
          </button>

          <div className="flex items-baseline gap-1.5 tabular-nums shrink-0">
            <span
              className={`text-[11px] sm:text-[12px] font-medium ${
                dark ? 'text-[#F9F7F3]' : 'text-[#3A2C26]'
              }`}
            >
              {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
            </span>
            {hasDiscount && (
              <span
                className={`text-[10px] line-through ${
                  dark ? 'text-[#F9F7F3]/45' : 'text-[#3A2C26]/45'
                }`}
              >
                {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Active Color Name · SubCategory */}
        <p className={`text-[11px] mt-0.5 truncate ${dark ? 'text-[#F9F7F3]/65' : 'text-[#3A2C26]/65'}`}>
          {selectedColor.name} · {product.subCategory}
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
                  className={`w-2.5 h-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(58,44,38,0.28)] transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-2 ring-offset-[#3A2C26] ring-[#D9A7A7]'
                        : 'ring-1 ring-offset-1 ring-offset-[#F9F7F3] ring-[#3A2C26]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className={`text-[10.5px] ${dark ? 'text-[#F9F7F3]/65' : 'text-[#3A2C26]/65'}`}>
            {colourCount} {colourCount === 1 ? 'Shade' : 'Shades'}
          </span>
        </div>

        {/* Row 4: Quiet Inline Status */}
        {statusNote && (
          <p
            className={`mt-1 text-[9.5px] font-medium uppercase tracking-[0.08em] ${
              hasDiscount ? 'text-[#8B6F63]' : dark ? 'text-[#D9A7A7]' : 'text-[#8B6F63]'
            }`}
          >
            {statusNote}
          </p>
        )}
      </div>
    </article>
  );
}
