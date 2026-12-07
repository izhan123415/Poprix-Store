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
    product.colors[0] || { name: 'Jet Black', hex: '#000000', stock: 10 }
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
      : product.badgeText || (product.category === 'New Arrivals' ? 'New' : ''));

  return (
    <article className="group flex flex-col">
      {/* Unframed Lacoste / Breakout Portrait Frame */}
      <div
        className={`relative aspect-[3/4] overflow-hidden transition-transform duration-300 ${
          dark ? 'bg-black' : 'bg-white shadow-[0_2px_18px_rgba(0,0,0,0.04)]'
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

        {/* Minimal Tag */}
        {topLabel && (
          <div
            className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase ${
              hasDiscount
                ? 'bg-[#104934] text-white'
                : dark
                ? 'bg-black/90 text-white'
                : 'bg-white/95 text-black'
            }`}
          >
            {topLabel}
          </div>
        )}

        {/* Borderless Wishlist Button */}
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
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-[#104934] text-white'
                : dark
                ? 'bg-black/80 text-white hover:bg-[#104934]'
                : 'bg-white/90 text-black hover:bg-black hover:text-white'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${wishlisted ? 'fill-white' : ''}`}
              strokeWidth={1.65}
            />
          </button>
        )}

        {/* Borderless Quick-Add Drawer Overlay */}
        <div className="absolute inset-x-3 bottom-3 bg-white/95 backdrop-blur-md p-2.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-300 shadow-[0_14px_34px_rgba(0,0,0,0.16)]">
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
                      ? 'text-black/30 line-through cursor-not-allowed'
                      : active
                      ? 'bg-black text-white cursor-pointer'
                      : 'text-black hover:bg-[#104934]/10 cursor-pointer'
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
            className="w-full py-2.5 bg-black text-white text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#104934] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3 h-3" strokeWidth={1.75} />
            <span>Quick Add</span>
          </button>
        </div>
      </div>

      {/* Authentic Flagship Product Info */}
      <div className="pt-3.5 flex flex-col flex-1">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className={`text-left text-[13px] font-medium tracking-wide hover:text-[#104934] transition-colors line-clamp-1 cursor-pointer ${
            dark ? 'text-white' : 'text-black'
          }`}
        >
          {product.title}
        </button>

        <div className="flex items-center justify-between gap-2 mt-1">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className={`text-[13px] font-semibold ${dark ? 'text-white' : 'text-black'}`}>
              {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
            </span>
            {hasDiscount && (
              <span
                className={`text-xs line-through ${
                  dark ? 'text-white/45' : 'text-black/45'
                }`}
              >
                {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
              </span>
            )}
          </div>
          <span
            className={`text-[10px] uppercase tracking-wider shrink-0 ${
              dark ? 'text-white/60' : 'text-black/55'
            }`}
          >
            {product.subCategory || product.category}
          </span>
        </div>

        {/* Clean Color Swatches */}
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
                  className={`w-3 h-3 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.22)] transition-all cursor-pointer ${
                    active
                      ? dark
                        ? 'ring-1 ring-offset-2 ring-offset-black ring-[#104934]'
                        : 'ring-1 ring-offset-2 ring-offset-white ring-black'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
          <span className={`text-[11px] truncate ${dark ? 'text-white/65' : 'text-black/60'}`}>
            {selectedColor.name}
          </span>
        </div>
      </div>
    </article>
  );
}
