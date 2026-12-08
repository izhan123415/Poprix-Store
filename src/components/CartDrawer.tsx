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
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-white/88 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/82 h-full flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.28)]">
        <div className="px-6 py-4 bg-black text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#104934]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-white tabular-nums"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shopping Bag ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="px-6 py-3.5 bg-[#104934]/[0.06]">
          <div className="flex items-center gap-2 text-xs text-black mb-2">
            <Truck className="w-3.5 h-3.5 text-[#104934] shrink-0" />
            {totals.qualifiesForFreeShipping && items.length > 0 ? (
              <span className="font-medium text-[#104934]">
                Complimentary Express Delivery Unlocked
              </span>
            ) : (
              <span className="text-black/65">
                Add{' '}
                <strong className="text-black tabular-nums">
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
          <div className="w-full h-1 bg-white overflow-hidden">
            <div
              className="h-full bg-[#104934] transition-all duration-300"
              style={{ width: `${items.length === 0 ? 0 : totals.freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-white">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-black/25 mb-3" strokeWidth={1.5} />
              <p className="text-base font-medium text-black mb-1">Your bag is empty</p>
              <p className="text-xs text-black/60 max-w-xs mb-6 leading-relaxed">
                Explore AVOR tailored outerwear, merino knitwear, and contemporary denim.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#104934] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colorName}`}
                className="p-3.5 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.05)] flex gap-4"
              >
                <div className="w-20 h-24 bg-white shrink-0 overflow-hidden">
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
                      <p className="text-xs font-semibold uppercase tracking-wide text-black truncate">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.size, item.colorName)}
                        aria-label={`Remove ${item.title}`}
                        className="text-black/45 hover:text-red-700 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-black/60 mt-0.5">
                      {item.colorName} · Size {item.size}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center bg-[#104934]/[0.06]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.colorName, -1)
                        }
                        className="px-2.5 py-1.5 text-black hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-black tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() =>
                          onUpdateQty(item.productId, item.size, item.colorName, 1)
                        }
                        className="px-2.5 py-1.5 text-black hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-black tabular-nums">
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
          <div className="bg-white px-6 py-5 space-y-4 shadow-[0_-12px_36px_rgba(0,0,0,0.06)]">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                type="text"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
                placeholder={`Discount code (try ${settings.promoCode})`}
                aria-label="Discount code"
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#104934]/[0.05] text-black placeholder:text-black/45 focus:outline-none focus:bg-[#104934]/[0.09]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 text-xs font-semibold bg-[#104934] text-white hover:bg-black transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>
            {promoStatus === 'valid' && totals.discountApplied && (
              <p className="text-xs text-[#104934] font-medium">
                Code {promoCode} applied ({settings.promoDiscountPercent}% off)
              </p>
            )}
            {promoStatus === 'invalid' && (
              <p className="text-xs text-red-700">
                Invalid discount code. Try {settings.promoCode}.
              </p>
            )}

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-black/60">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-black">
                  {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {totals.discountApplied && (
                <div className="flex justify-between text-[#104934]">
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
              <div className="flex justify-between text-black/60">
                <span>Shipping</span>
                <span className="tabular-nums font-medium text-black">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        totals.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-black pt-2.5">
                <span>Estimated Total</span>
                <span className="tabular-nums">
                  {formatDisplayPrice(totals.total, settings.currencyCode, countryCode)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 px-6 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
