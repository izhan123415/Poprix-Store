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
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-[#F7F5F0] h-full flex flex-col border-l border-[#E6E0D6] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E6E0D6] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-[#A58B65]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-[#252720] tabular-nums"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Saved Favorites ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved favorites"
            className="p-1.5 text-[#77736C] hover:text-[#252720] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E6E0D6]">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 text-[#77736C]/50 mb-3" strokeWidth={1.5} />
              <p className="text-base font-medium text-[#252720] mb-1">
                No saved items yet
              </p>
              <p className="text-xs text-[#77736C] max-w-xs mb-6 leading-relaxed">
                Tap the heart icon on any AVOR garment to curate your personal wishlist.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#22231F] transition-colors cursor-pointer"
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
                name: 'Obsidian Black',
                hex: '#141414',
                stock: 10,
              };
              return (
                <div key={product.id} className="py-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="w-20 h-24 bg-[#FFFFFF] border border-[#E6E0D6] shrink-0 overflow-hidden cursor-pointer"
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
                          className="text-xs font-semibold uppercase tracking-wide text-[#252720] text-left hover:underline truncate cursor-pointer"
                        >
                          {product.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveWishlist(product)}
                          aria-label={`Remove ${product.title} from favorites`}
                          className="text-[#77736C] hover:text-red-700 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#77736C] mt-0.5">{product.collection}</p>
                      <p className="text-xs font-semibold text-[#252720] mt-1 tabular-nums">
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
                        className="flex-1 py-2 px-3 bg-[#252720] text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-wider hover:bg-[#22231F] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                        className="p-2 bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] hover:border-[#252720] cursor-pointer"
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
