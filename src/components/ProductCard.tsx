import { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import type { CountryCode, Product, ProductColor, StoreSettings } from '../types/store';
import { formatDisplayPrice } from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface ProductCardProps {
  product: Product;
  settings: StoreSettings;
  countryCode: CountryCode;
  wishlisted?: boolean;
  dark?: boolean;
  onToggleWishlist?: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => void;
}

export function ProductCard({
  product,
  settings,
  countryCode,
  wishlisted = false,
  dark = false,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColor>(
    product.colors[0] || { name: 'Obsidian Black', hex: '#141414', stock: 10 }
  );

  const availableSizes = product.sizes.filter((s) => (product.stockBySize[s] ?? 0) > 0);
  const defaultSize = availableSizes[0] || product.sizes[0] || 'M';
  const [quickSize, setQuickSize] = useState<string>(defaultSize);

  const hasDiscount =
    Boolean(product.compareAtPrice) && (product.compareAtPrice ?? 0) > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        (((product.compareAtPrice ?? 0) - product.price) / (product.compareAtPrice ?? 1)) * 100
      )
    : 0;

  const accent = settings.accentColor || '#4A3222';

  return (
    <article className="group flex flex-col">
      {/* Studio Tall Portrait Frame */}
      <div
        className={`relative aspect-[3/4] overflow-hidden border transition-colors ${
          dark
            ? 'bg-[#221914] border-white/15 group-hover:border-white/40'
            : 'bg-[#F1ECE4] border-[#E6DFD5] group-hover:border-[#8C6D53]'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View ${product.title}`}
          className="block w-full h-full text-left cursor-pointer"
        >
          <StudioProductMedia
            src={product.image}
            alt={product.title}
            tintHex={selectedColor.hex}
            dark={dark}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </button>

        {/* Top-Left Editorial Tag (Season / Savings) */}
        {(product.badgeText || hasDiscount) && (
          <div
            className={`absolute top-2.5 left-2.5 px-2 py-0.5 text-[9px] font-semibold tracking-[0.14em] uppercase border ${
              dark
                ? 'bg-[#140F0C]/90 text-white border-white/20'
                : 'bg-[#FAF7F2]/95 text-[#4A3222] border-[#DFD5C7]'
            }`}
          >
            {hasDiscount ? `-${discountPct}%` : product.badgeText}
          </div>
        )}

        {/* Top-Right Wishlist Favorite Icon */}
        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            aria-label={
              wishlisted
                ? `Remove ${product.title} from favorites`
                : `Save ${product.title} to favorites`
            }
            className={`absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer ${
              wishlisted
                ? 'text-white border-[#4A3222]'
                : dark
                ? 'bg-[#140F0C]/85 text-[#FAF7F2] border-white/20 hover:bg-black'
                : 'bg-[#FAF7F2]/90 text-[#1D1511] border-[#DFD5C7] hover:bg-white'
            }`}
            style={wishlisted ? { backgroundColor: accent } : undefined}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-white' : ''}`} />
          </button>
        )}

        {/* Quick-Add Size + Bag Tray */}
        <div className="absolute inset-x-2.5 bottom-2.5 bg-[#FAF7F2]/95 backdrop-blur-sm border border-[#DDD3C5] p-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-200 shadow-lg">
          <div className="flex items-center justify-between gap-1 mb-1.5 overflow-x-auto">
            {product.sizes.slice(0, 5).map((sz) => {
              const inStock = (product.stockBySize[sz] ?? 0) > 0;
              const active = quickSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={!inStock}
                  onClick={() => setQuickSize(sz)}
                  className={`flex-1 py-1 text-[10px] font-semibold transition-colors ${
                    !inStock
                      ? 'text-[#B5ABA0] line-through cursor-not-allowed'
                      : active
                      ? 'bg-[#4A3222] text-white cursor-pointer'
                      : 'text-[#1D1511] hover:bg-[#EAE3D8] cursor-pointer'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => onAddToCart(product, quickSize, selectedColor, 1)}
            className="w-full py-1.5 text-white text-[10px] font-semibold tracking-[0.14em] uppercase hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            <ShoppingBag className="w-3 h-3" />
            <span>Add to Bag</span>
          </button>
        </div>
      </div>

      {/* Rich Editorial Product Metadata */}
      <div className="pt-3 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span
            className={`text-[9px] font-semibold tracking-[0.16em] uppercase truncate ${
              dark ? 'text-white/70' : 'text-[#7B5A44]'
            }`}
          >
            {product.collection}
          </span>
          <span
            className={`text-[9px] font-mono uppercase shrink-0 ${
              dark ? 'text-white/45' : 'text-[#8C7E71]'
            }`}
          >
            {product.subCategory || product.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className={`text-left text-xs font-semibold tracking-wide uppercase hover:underline underline-offset-4 line-clamp-1 cursor-pointer ${
            dark ? 'text-[#FAF7F2]' : 'text-[#1D1511]'
          }`}
        >
          {product.title}
        </button>

        <p
          className={`text-[10px] tracking-wider uppercase mt-0.5 line-clamp-1 ${
            dark ? 'text-white/55' : 'text-[#7A6B5D]'
          }`}
        >
          {product.subtitle}
        </p>

        <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
          <span className={`text-xs font-bold ${dark ? 'text-white' : 'text-[#1D1511]'}`}>
            {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
          </span>
          {hasDiscount && (
            <span
              className={`text-[11px] line-through ${
                dark ? 'text-white/40' : 'text-[#9A8B7D]'
              }`}
            >
              {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
            </span>
          )}
        </div>

        {/* Square Color Swatches + Active Shade Name */}
        <div className="flex items-center gap-2 mt-2" aria-label="Color variants">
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
                  className={`w-2.5 h-2.5 border transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-1 ring-offset-[#19120E] ring-white border-white'
                        : 'ring-1 ring-offset-1 ring-offset-[#FAF7F2] ring-[#4A3222] border-[#4A3222]'
                      : dark
                      ? 'border-white/30'
                      : 'border-black/25'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span
            className={`text-[10px] truncate ${
              dark ? 'text-white/50' : 'text-[#847567]'
            }`}
          >
            {selectedColor.name}
          </span>
        </div>
      </div>
    </article>
  );
}
