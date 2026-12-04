import { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import type { CartItem, CountryCode, StoreSettings } from '../types/store';
import { calculateCartTotals, formatDisplayPrice } from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  countryCode: CountryCode;
  promoCode: string;
  onPromoCodeChange: (code: string) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, colorName: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string, colorName: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  countryCode,
  promoCode,
  onPromoCodeChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const [promoDraft, setPromoDraft] = useState(promoCode);
  const [promoStatus, setPromoStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  if (!open) return null;

  const totals = calculateCartTotals(items, settings, promoCode);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoDraft.trim().toUpperCase();
    if (!cleaned) {
      onPromoCodeChange('');
      setPromoStatus('idle');
      return;
    }
    if (cleaned === settings.promoCode.trim().toUpperCase()) {
      onPromoCodeChange(cleaned);
      setPromoStatus('valid');
    } else {
      onPromoCodeChange('');
      setPromoStatus('invalid');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-[#F7F5F0] h-full flex flex-col border-l border-[#E6E0D6] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E6E0D6] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#252720]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-[#252720] tabular-nums"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shopping Bag ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-1.5 text-[#77736C] hover:text-[#252720] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="px-6 py-3.5 bg-[#FFFFFF] border-b border-[#E6E0D6]">
          <div className="flex items-center gap-2 text-xs text-[#252720] mb-2">
            <Truck className="w-3.5 h-3.5 text-[#A58B65] shrink-0" />
            {totals.qualifiesForFreeShipping && items.length > 0 ? (
              <span className="font-medium text-[#252720]">
                Complimentary Express Delivery Unlocked
              </span>
            ) : (
              <span className="text-[#77736C]">
                Add{' '}
                <strong className="text-[#252720] tabular-nums">
                  {formatDisplayPrice(
                    totals.freeShippingRemaining,
                    settings.currencyCode,
                    countryCode
                  )}
                </strong>{' '}
                more for free delivery
              </span>
            )}
          </div>
          <div className="w-full h-1 bg-[#E6E0D6] overflow-hidden">
            <div
              className="h-full bg-[#A58B65] transition-all duration-300"
              style={{ width: `${items.length === 0 ? 0 : totals.freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E6E0D6]">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#77736C]/50 mb-3" strokeWidth={1.5} />
              <p className="text-base font-medium text-[#252720] mb-1">Your bag is empty</p>
              <p className="text-xs text-[#77736C] max-w-xs mb-6 leading-relaxed">
                Explore AVOR tailored outerwear, merino knitwear, and contemporary denim.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#22231F] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colorName}`}
                className="py-4 flex gap-4"
              >
                <div className="w-20 h-24 bg-[#FFFFFF] border border-[#E6E0D6] shrink-0 overflow-hidden">
                  <StudioProductMedia
                    src={item.image}
                    alt={item.title}
                    tintHex={item.colorHex}
                    variant="thumb"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#252720] truncate">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.size, item.colorName)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#77736C] hover:text-red-700 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-[#77736C] mt-0.5">
                      {item.colorName} · Size {item.size}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center bg-[#FFFFFF] border border-[#E6E0D6]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.colorName, -1)
                        }
                        className="px-2 py-1 text-[#252720] hover:bg-[#F7F5F0] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-[#252720] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.colorName, 1)
                        }
                        className="px-2 py-1 text-[#252720] hover:bg-[#F7F5F0] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#252720] tabular-nums">
                      {formatDisplayPrice(
                        item.price * item.quantity,
                        settings.currencyCode,
                        countryCode
                      )}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E6E0D6] bg-[#FFFFFF] px-6 py-5 space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
                placeholder={`Discount code (try ${settings.promoCode})`}
                aria-label="Discount code"
                className="flex-1 px-3 py-2 text-xs bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720] placeholder:text-[#77736C] focus:outline-none focus:border-[#252720]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-[#F7F5F0] border border-[#252720] text-[#252720] hover:bg-[#252720] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>
            {promoStatus === 'valid' && totals.discountApplied && (
              <p className="text-xs text-[#A58B65] font-medium">
                Code {promoCode} applied ({settings.promoDiscountPercent}% off)
              </p>
            )}
            {promoStatus === 'invalid' && (
              <p className="text-xs text-red-700">
                Invalid discount code. Try {settings.promoCode}.
              </p>
            )}

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#77736C]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#252720]">
                  {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {totals.discountApplied && (
                <div className="flex justify-between text-[#A58B65]">
                  <span>Discount ({promoCode})</span>
                  <span className="tabular-nums font-medium">
                    -
                    {formatDisplayPrice(
                      totals.discountAmount,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#77736C]">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-[#252720]">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        totals.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#252720] pt-2.5 border-t border-[#E6E0D6]">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {formatDisplayPrice(totals.total, settings.currencyCode, countryCode)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-6 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#22231F] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
