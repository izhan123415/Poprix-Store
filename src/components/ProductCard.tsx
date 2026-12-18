import { useState } from 'react';
import { Check, Heart, Plus, X } from 'lucide-react';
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
    labelOverride || (hasDiscount ? `-${discountPct}%` : '');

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
      <div
        className={`relative aspect-[3/4] overflow-hidden ${
          dark ? 'bg-[#2A1F1B]' : 'bg-[#EFE7DA]'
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

        {/* Minimal Vector Wishlist Icon — No Box Background, No Border */}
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
            className="absolute top-3 right-3 p-1 text-white drop-shadow-[0_1px_5px_rgba(30,22,19,0.88)] hover:scale-110 transition-transform cursor-pointer"
          >
            <Heart
              className={`w-[18px] h-[18px] ${
                wishlisted ? 'fill-[#D9A7A7] text-[#D9A7A7]' : ''
              }`}
              strokeWidth={1.65}
            />
          </button>
        )}

        {/* Simple Padded Red Sale Tag */}
        {statusNote && (
          <span
            aria-label={statusNote}
            className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 bg-[#C8102E] text-white text-[10.5px] font-semibold tracking-[0.04em] leading-none tabular-nums pointer-events-none select-none"
          >
            {statusNote}
          </span>
        )}

        {/* Minimal Vector Quick-Add Plus — No Box Background, No Border */}
        {!quickAddOpen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickAddOpen(true);
            }}
            aria-label={`Quick add ${product.title}`}
            className="absolute bottom-3 right-3 p-1 text-white drop-shadow-[0_1px_5px_rgba(30,22,19,0.88)] hover:scale-110 transition-transform cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.8} />
          </button>
        )}

        {quickAddOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2 bottom-2 bg-[#F9F7F3]/95 backdrop-blur-xl p-2.5 shadow-[0_8px_24px_rgba(30,22,19,0.14)]"
          >
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3A2C26]">
                {justAddedSize ? `Added ${justAddedSize}` : 'Select Size'}
              </span>
              <button
                type="button"
                onClick={() => setQuickAddOpen(false)}
                aria-label="Close quick add"
                className="text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.6} />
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
                        : 'bg-white text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] cursor-pointer'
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

      {/* Minimal Borderless Shopify Metadata */}
      <div className="pt-2.5 pb-1 px-2 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className={`text-left text-[12.5px] sm:text-[13px] font-medium tracking-[-0.005em] leading-snug hover:text-[#8B6F63] transition-colors truncate cursor-pointer ${
            dark ? 'text-[#F9F7F3]' : 'text-[#3A2C26]'
          }`}
        >
          {formatEditorialTitle(product.title)}
        </button>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span
              className={`text-[12px] sm:text-[12.5px] font-semibold ${
                dark ? 'text-[#F9F7F3]' : 'text-[#3A2C26]'
              }`}
            >
              {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
            </span>
            {hasDiscount && (
              <span
                className={`text-[10.5px] line-through ${
                  dark ? 'text-[#F9F7F3]/45' : 'text-[#3A2C26]/45'
                }`}
              >
                {formatDisplayPrice(product.compareAtPrice!, settings.currencyCode, countryCode)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Color options">
              {product.colors.slice(0, 4).map((color) => {
                const active = selectedColor.name === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    title={color.name}
                    aria-label={`Select color ${color.name}`}
                    onClick={() => setSelectedColor(color)}
                    className={`w-2.5 h-2.5 rounded-full transition-transform cursor-pointer ${
                      active ? 'scale-125' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
