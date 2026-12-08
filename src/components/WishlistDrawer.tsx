import { ArrowRight, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CountryCode, Product, ProductColor, StoreSettings } from '../types/store';
import { formatDisplayPrice } from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  settings: StoreSettings;
  countryCode: CountryCode;
  onClose: () => void;
  onRemoveWishlist: (product: Product) => void;
  onMoveToBag: (product: Product, size: string, color: ProductColor) => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  settings,
  countryCode,
  onClose,
  onRemoveWishlist,
  onMoveToBag,
  onSelectProduct,
}: WishlistDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Favorites"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-white/88 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/82 h-full flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.28)]">
        <div className="px-6 py-4 bg-black text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-[#104934] fill-[#104934]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-white tabular-nums"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Saved Favorites ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved favorites"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-white">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 text-black/25 mb-3" strokeWidth={1.5} />
              <p className="text-base font-medium text-black mb-1">No saved items yet</p>
              <p className="text-xs text-black/60 max-w-xs mb-6 leading-relaxed">
                Tap the heart icon on any AVOR garment to curate your personal wishlist.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#104934] transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            products.map((product) => {
              const defaultSize =
                product.sizes.find((s) => (product.stockBySize[s] ?? 0) > 0) ||
                product.sizes[0] ||
                'M';
              const defaultColor = product.colors[0] || {
                name: 'Jet Black',
                hex: '#000000',
                stock: 10,
              };
              return (
                <div
                  key={product.id}
                  className="p-3.5 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.05)] flex gap-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="w-20 h-24 bg-white shrink-0 overflow-hidden cursor-pointer"
                  >
                    <StudioProductMedia src={product.image} alt={product.title} variant="thumb" />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-xs font-semibold uppercase tracking-wide text-black text-left hover:text-[#104934] truncate cursor-pointer"
                        >
                          {product.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveWishlist(product)}
                          aria-label={`Remove ${product.title} from favorites`}
                          className="text-black/45 hover:text-red-700 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#104934] mt-0.5">{product.subCategory}</p>
                      <p className="text-xs font-semibold text-black mt-1 tabular-nums">
                        {formatDisplayPrice(product.price, settings.currencyCode, countryCode)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onMoveToBag(product, defaultSize, defaultColor);
                          onClose();
                        }}
                        className="flex-1 py-2 px-3 bg-black text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-[#104934] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Move to Bag ({defaultSize})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        aria-label={`Inspect ${product.title}`}
                        className="p-2 bg-[#104934]/[0.06] text-black hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
