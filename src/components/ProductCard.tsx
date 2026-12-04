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
    (hasDiscount ? `-${discountPct}%` : product.badgeText || (product.category === 'New Arrivals' ? 'New Arrival' : ''));

  return (
    <article className="group flex flex-col">
      {/* Editorial Tall Portrait Image Frame with Smooth Hover Image Transition */}
      <div
        className={`relative aspect-[3/4] overflow-hidden border transition-colors duration-300 ${
          dark
            ? 'bg-[#252720] border-[#E6E0D6]/20 group-hover:border-[#A58B65]'
            : 'bg-[#FFFFFF] border-[#E6E0D6] group-hover:border-[#A58B65]'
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

        {/* Minimal Editorial Tag (New Arrival / Savings) */}
        {topLabel && (
          <div
            className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] uppercase border ${
              dark
                ? 'bg-[#22231F]/90 text-[#F7F5F0] border-[#E6E0D6]/20'
                : 'bg-[#FFFFFF]/95 text-[#252720] border-[#E6E0D6]'
            }`}
          >
            {topLabel}
          </div>
        )}

        {/* Wishlist Icon */}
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
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-[#252720] text-[#FFFFFF] border-[#252720]'
                : dark
                ? 'bg-[#22231F]/85 text-[#F7F5F0] border-[#E6E0D6]/20 hover:bg-[#252720]'
                : 'bg-[#FFFFFF]/90 text-[#252720] border-[#E6E0D6] hover:border-[#252720]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#FFFFFF]' : ''}`} strokeWidth={1.65} />
          </button>
        )}

        {/* Quick-Add Size & Bag Overlay */}
        <div className="absolute inset-x-2.5 bottom-2.5 bg-[#FFFFFF]/95 backdrop-blur-md border border-[#E6E0D6] p-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-300 shadow-sm">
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
                  className={`flex-1 py-1 text-[10px] font-medium transition-colors ${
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
            className="w-full py-2 bg-[#252720] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.14em] uppercase hover:bg-[#22231F] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" strokeWidth={1.75} />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Clean Editorial Product Details */}
      <div className="pt-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span
            className={`text-[10px] font-medium tracking-[0.14em] uppercase truncate ${
              dark ? 'text-[#A58B65]' : 'text-[#A58B65]'
            }`}
          >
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
          className={`text-left text-[13px] font-medium tracking-wide hover:underline underline-offset-4 line-clamp-1 cursor-pointer ${
            dark ? 'text-[#F7F5F0]' : 'text-[#252720]'
          }`}
        >
          {product.title}
        </button>

        <div className="flex items-baseline gap-2 mt-1.5 tabular-nums">
          <span
            className={`text-[13px] font-semibold ${
              dark ? 'text-[#FFFFFF]' : 'text-[#252720]'
            }`}
          >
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

        {/* Available Color Swatches */}
        <div className="flex items-center gap-2 mt-2" aria-label="Color options">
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
                  className={`w-3 h-3 border transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-1 ring-offset-[#22231F] ring-[#A58B65] border-[#FFFFFF]'
                        : 'ring-1 ring-offset-1 ring-offset-[#F7F5F0] ring-[#252720] border-[#252720]'
                      : dark
                      ? 'border-[#E6E0D6]/35'
                      : 'border-[#E6E0D6]'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span
            className={`text-[11px] truncate ${
              dark ? 'text-[#F7F5F0]/60' : 'text-[#77736C]'
            }`}
          >
            {selectedColor.name}
          </span>
        </div>
      </div>
    </article>
  );
}
