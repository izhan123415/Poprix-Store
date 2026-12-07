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

  const hoverImage =
    product.galleryImages?.find((img) => img && img !== product.image) || null;
  const topLabel =
    labelOverride ||
    (hasDiscount
      ? `-${discountPct}%`
      : product.badgeText || (product.category === 'New Arrivals' ? 'New Arrival' : ''));

  return (
    <article className="group flex flex-col">
      {/* Unframed Lacoste / Breakout Portrait Frame */}
      <div
        className={`relative aspect-[3/4] overflow-hidden transition-transform duration-300 ${
          dark ? 'bg-[#2A2B26]' : 'bg-[#F2EFE9]'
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
            className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {hoverImage && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out pointer-events-none">
              <StudioProductMedia
                src={hoverImage}
                alt={`${product.title} alternate view`}
                dark={dark}
                className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>
          )}
        </button>

        {/* Minimal Borderless Editorial Tag */}
        {topLabel && (
          <div
            className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase backdrop-blur-md ${
              dark ? 'bg-[#22231F]/85 text-[#F7F5F0]' : 'bg-[#FFFFFF]/88 text-[#252720]'
            }`}
          >
            {topLabel}
          </div>
        )}

        {/* Borderless Frosted Wishlist Button */}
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
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-[#252720] text-[#FFFFFF]'
                : dark
                ? 'bg-[#22231F]/80 text-[#F7F5F0] hover:bg-[#252720]'
                : 'bg-[#FFFFFF]/82 text-[#252720] hover:bg-[#FFFFFF]'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#FFFFFF]' : ''}`}
              strokeWidth={1.65}
            />
          </button>
        )}

        {/* Borderless Frosted Quick-Add Drawer Overlay */}
        <div className="absolute inset-x-3 bottom-3 bg-[#FFFFFF]/90 backdrop-blur-xl p-2.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-300 shadow-[0_14px_34px_rgba(37,39,32,0.14)]">
          <div className="flex items-center justify-between gap-1 mb-2 overflow-x-auto">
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
                      ? 'text-[#77736C]/45 line-through cursor-not-allowed'
                      : active
                      ? 'bg-[#252720] text-[#FFFFFF] cursor-pointer'
                      : 'text-[#252720] hover:bg-[#F7F5F0] cursor-pointer'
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
            className="w-full py-2.5 bg-[#252720] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#A58B65] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" strokeWidth={1.75} />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Clean Spacious Editorial Typography */}
      <div className="pt-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-semibold tracking-[0.16em] uppercase truncate text-[#A58B65]">
            {product.collection}
          </span>
          <span
            className={`text-[10px] uppercase tracking-wider shrink-0 ${
              dark ? 'text-[#F7F5F0]/55' : 'text-[#77736C]'
            }`}
          >
            {product.subCategory || product.category}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className={`text-left text-[13px] font-medium tracking-wide hover:text-[#A58B65] transition-colors line-clamp-1 cursor-pointer ${
            dark ? 'text-[#F7F5F0]' : 'text-[#252720]'
          }`}
        >
          {product.title}
        </button>

        <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
          <span className={`text-[13px] font-semibold ${dark ? 'text-[#FFFFFF]' : 'text-[#252720]'}`}>
            {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
          </span>
          {hasDiscount && (
            <span
              className={`text-xs line-through ${
                dark ? 'text-[#F7F5F0]/45' : 'text-[#77736C]'
              }`}
            >
              {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
            </span>
          )}
        </div>

        {/* Borderless Color Swatches */}
        <div className="flex items-center gap-2 mt-2.5" aria-label="Color options">
          <div className="flex items-center gap-2">
            {product.colors.slice(0, 4).map((color) => {
              const active = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                  onClick={() => setSelectedColor(color)}
                  className={`w-3 h-3 shadow-[inset_0_0_0_1px_rgba(37,39,32,0.12)] transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-2 ring-offset-[#22231F] ring-[#A58B65]'
                        : 'ring-1 ring-offset-2 ring-offset-[#FFFFFF] ring-[#252720]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className={`text-[11px] truncate ${dark ? 'text-[#F7F5F0]/60' : 'text-[#77736C]'}`}>
            {selectedColor.name}
          </span>
        </div>
      </div>
    </article>
  );
}
