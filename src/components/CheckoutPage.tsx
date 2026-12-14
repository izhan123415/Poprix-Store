import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Lock,
  Mail,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/gsapAnimations';
import type {
  CartItem,
  CountryCode,
  CustomerInfo,
  Order,
  PaymentMethod,
  StoreSettings,
} from '../types/store';
import {
  COUNTRY_OPTIONS,
  PAKISTAN_MAJOR_CITIES,
  calculateCartTotals,
  formatDisplayPrice,
  getCountryByCode,
  validateCheckoutForm,
  type CheckoutValidationErrors,
} from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

const CHECKOUT_PROFILE_KEY = 'avor_checkout_profile_v1';

interface CheckoutPageProps {
  items: CartItem[];
  settings: StoreSettings;
  countryCode: CountryCode;
  promoCode: string;
  onPromoCodeChange: (code: string) => void;
  onUpdateQty?: (productId: string, size: string, colorName: string, delta: number) => void;
  onBackToStore: () => void;
  onPlaceOrder: (payload: {
    customer: CustomerInfo;
    items: CartItem[];
    promoCode?: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
}

function loadSavedCustomerProfile(defaultCountry: string): CustomerInfo {
  try {
    const raw = localStorage.getItem(CHECKOUT_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CustomerInfo>;
      return {
        fullName: parsed.fullName || '',
        email: parsed.email || '',
        phone: parsed.phone || '',
        address: parsed.address || '',
        city: parsed.city || '',
        postalCode: parsed.postalCode || '',
        country: parsed.country || defaultCountry,
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: defaultCountry,
  };
}

export function CheckoutPage({
  items,
  settings,
  countryCode,
  promoCode,
  onPromoCodeChange,
  onUpdateQty,
  onBackToStore,
  onPlaceOrder,
}: CheckoutPageProps) {
  const defaultCountry = getCountryByCode(countryCode).name;

  const [customer, setCustomer] = useState<CustomerInfo>(() =>
    loadSavedCustomerProfile(defaultCountry)
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'cod' : 'card'
  );
  const [cardLast4, setCardLast4] = useState('');
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState('');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [promoDraft, setPromoDraft] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<'idle' | 'applied' | 'invalid'>(() =>
    promoCode.trim().toUpperCase() === settings.promoCode.trim().toUpperCase() && promoCode.trim()
      ? 'applied'
      : 'idle'
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const totals = calculateCartTotals(items, settings, promoCode);

  useEffect(() => {
    setPromoDraft(promoCode);
    if (
      promoCode.trim() &&
      promoCode.trim().toUpperCase() === settings.promoCode.trim().toUpperCase()
    ) {
      setPromoFeedback('applied');
    }
  }, [promoCode, settings.promoCode]);

  useEffect(() => {
    if (!containerRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.checkout-animate',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.58,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleFieldChange = (field: keyof CustomerInfo, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleExpressSelect = (method: PaymentMethod) => {
    setPaymentMethod(method);
    nameInputRef.current?.focus();
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const cleaned = (codeOverride ?? promoDraft).trim().toUpperCase();
    setPromoDraft(cleaned);
    if (!cleaned) {
      onPromoCodeChange('');
      setPromoFeedback('idle');
      return;
    }
    if (cleaned === settings.promoCode.trim().toUpperCase()) {
      onPromoCodeChange(cleaned);
      setPromoFeedback('applied');
    } else {
      onPromoCodeChange('');
      setPromoFeedback('invalid');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateCheckoutForm(customer);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    if (paymentMethod === 'card' && cardLast4.replace(/\D/g, '').length < 12) {
      setSubmitError('Please enter a valid 16-digit card number for card payment.');
      return;
    }

    if (!billingSameAsShipping && !billingAddress.trim()) {
      setSubmitError('Please enter your billing street address or check same as shipping.');
      return;
    }

    try {
      setSubmitting(true);
      try {
        localStorage.setItem(CHECKOUT_PROFILE_KEY, JSON.stringify(customer));
      } catch {
        // Ignore storage errors
      }
      const created = await onPlaceOrder({
        customer,
        items,
        promoCode,
        paymentMethod,
      });
      setConfirmedOrder(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to complete checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const conciergeEmail = settings.supportEmail || settings.ownerEmail || 'avorclo252@gmail.com';
    const emailDispatched = Boolean(confirmedOrder.emailDelivery?.customerEmailSent);

    return (
      <div className="bg-white min-h-screen py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/88 backdrop-blur-2xl p-8 sm:p-12 shadow-[0_28px_72px_rgba(0,0,0,0.09)]">
            <div className="flex items-start gap-4 pb-6 mb-5">
              <CheckCircle2 className="w-8 h-8 text-[#104934] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono text-[#104934] font-semibold mb-1">
                  Order #{confirmedOrder.orderNumber} Confirmed
                </p>
                <h1
                  className="text-2xl sm:text-3xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Thank you, {confirmedOrder.customer.fullName}
                </h1>
                <p className="text-sm text-black/65 mt-1.5 leading-relaxed">
                  {emailDispatched
                    ? `Your order confirmation & styled AVOR receipt have been delivered to ${confirmedOrder.customer.email} and routed to ${conciergeEmail}.`
                    : `Your order is confirmed for ${confirmedOrder.customer.email}. All order updates and client care are handled by email at ${conciergeEmail}.`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 mb-6 bg-black text-white text-xs">
              <span className="inline-flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#4ade80]" />
                <span>
                  {emailDispatched
                    ? `Receipt Sent · ${confirmedOrder.customer.email}`
                    : `Client Updates · ${confirmedOrder.customer.email}`}
                </span>
              </span>
              <span className="text-white/70 font-mono text-[11px]">
                Atelier Desk: {conciergeEmail}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 mb-6 bg-[#104934]/[0.05] text-xs">
              <div>
                <p className="font-semibold text-black mb-1.5">Shipping Destination</p>
                <p className="text-black/65">{confirmedOrder.customer.fullName}</p>
                <p className="text-black/65">{confirmedOrder.customer.email}</p>
                <p className="text-black/65">{confirmedOrder.customer.address}</p>
                <p className="text-black/65">
                  {confirmedOrder.customer.city}
                  {confirmedOrder.customer.postalCode
                    ? `, ${confirmedOrder.customer.postalCode}`
                    : ''}
                  {confirmedOrder.customer.country ? `, ${confirmedOrder.customer.country}` : ''}
                </p>
              </div>
              <div>
                <p className="font-semibold text-black mb-1.5">Payment &amp; Fulfillment</p>
                <p className="text-black/65">
                  Method:{' '}
                  <strong className="text-black">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery (COD)'
                      : confirmedOrder.paymentMethod === 'card'
                      ? 'Credit / Debit Card'
                      : 'Digital Wallet'}
                  </strong>
                </p>
                <p className="text-black/65 mt-1">
                  Status:{' '}
                  <strong className="text-[#104934]">
                    {confirmedOrder.fulfillmentStatus === 'sent_to_dropshipper'
                      ? 'Routed to Atelier Fulfillment'
                      : 'Preparing Atelier Shipment'}
                  </strong>
                </p>
                <p className="text-black/65 mt-1">Estimated delivery: 2–4 working days</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="flex items-center justify-between text-sm py-1.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-white shrink-0 overflow-hidden">
                      <StudioProductMedia
                        src={item.image}
                        alt={item.title}
                        tintHex={item.colorHex}
                        variant="thumb"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-black">{item.title}</p>
                      <p className="text-xs text-black/60">
                        {item.colorName} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-black tabular-nums">
                    {formatDisplayPrice(
                      item.price * item.quantity,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#104934]/[0.05] p-5 space-y-2 text-sm mb-8">
              <div className="flex justify-between text-black/60">
                <span>Subtotal</span>
                <span className="tabular-nums text-black">
                  {formatDisplayPrice(confirmedOrder.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {confirmedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-[#104934]">
                  <span>Discount ({confirmedOrder.discountCode})</span>
                  <span className="tabular-nums">
                    -
                    {formatDisplayPrice(
                      confirmedOrder.discountAmount,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-black/60">
                <span>Shipping</span>
                <span className="tabular-nums text-black">
                  {confirmedOrder.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        confirmedOrder.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-black pt-2.5">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatDisplayPrice(confirmedOrder.total, settings.currencyCode, countryCode)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBackToStore}
                className="px-7 py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#104934] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-black/[0.06] text-black text-xs font-semibold uppercase tracking-wider hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <a
                href={`mailto:${conciergeEmail}?subject=Order%20%23${confirmedOrder.orderNumber}`}
                className="px-7 py-3.5 bg-[#104934] text-white text-xs font-semibold uppercase tracking-wider hover:bg-black transition-colors"
              >
                Email Concierge · {conciergeEmail}
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const SummaryBlock = (
    <div className="space-y-4">
      <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.size}-${item.colorName}`}
            className="flex items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative w-14 h-16 bg-white shrink-0 shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
                <div className="w-full h-full overflow-hidden">
                  <StudioProductMedia
                    src={item.image}
                    alt={item.title}
                    tintHex={item.colorHex}
                    variant="thumb"
                  />
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-black truncate">{item.title}</p>
                <p className="text-black/60 mt-0.5">
                  {item.colorName} / {item.size}
                </p>
                {onUpdateQty && (
                  <div className="inline-flex items-center gap-1 mt-1.5 bg-black/[0.045]">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.productId, item.size, item.colorName, -1)
                      }
                      aria-label={`Decrease quantity for ${item.title}`}
                      className="px-2 py-0.5 text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </button>
                    <span className="px-1.5 text-[11px] font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.productId, item.size, item.colorName, 1)
                      }
                      aria-label={`Increase quantity for ${item.title}`}
                      className="px-2 py-0.5 text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <span className="font-semibold text-black tabular-nums shrink-0">
              {formatDisplayPrice(item.price * item.quantity, settings.currencyCode, countryCode)}
            </span>
          </div>
        ))}
      </div>

      {/* Discount Code Input + Instant 1-Tap Offer */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={promoDraft}
            onChange={(e) => setPromoDraft(e.target.value)}
            placeholder={`Discount code (${settings.promoCode})`}
            aria-label="Checkout discount code"
            className="flex-1 px-4 py-3 text-xs bg-black/[0.045] text-black placeholder:text-black/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
          />
          <button
            type="button"
            onClick={() => handleApplyPromo()}
            className="px-5 py-3 text-xs font-semibold bg-black text-white hover:bg-[#104934] transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>

        {!totals.discountApplied && settings.promoCode && (
          <button
            type="button"
            onClick={() => handleApplyPromo(settings.promoCode)}
            className="w-full py-2 px-3 bg-[#104934]/[0.07] hover:bg-[#104934] text-[#104934] hover:text-white text-[11px] font-semibold flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                Tap to claim {settings.promoDiscountPercent}% off ({settings.promoCode})
              </span>
            </span>
            <span className="uppercase tracking-wider text-[10px]">Apply</span>
          </button>
        )}

        {promoFeedback === 'applied' && totals.discountApplied && (
          <p className="text-[11px] font-semibold text-[#104934] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5" />
            <span>
              Code {promoCode} active — saving {settings.promoDiscountPercent}%
            </span>
          </p>
        )}
        {promoFeedback === 'invalid' && (
          <p className="text-[11px] text-red-700">
            Invalid discount code. Try {settings.promoCode}.
          </p>
        )}
      </div>

      {/* Totals Breakdown */}
      <div className="space-y-2 text-xs bg-[#104934]/[0.045] p-5">
        <div className="flex justify-between text-black/65">
          <span>
            Subtotal · {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          </span>
          <span className="font-medium text-black tabular-nums">
            {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
          </span>
        </div>
        {totals.discountApplied && (
          <div className="flex justify-between text-[#104934]">
            <span>Discount ({promoCode})</span>
            <span className="font-semibold tabular-nums">
              -{formatDisplayPrice(totals.discountAmount, settings.currencyCode, countryCode)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-black/65">
          <span>Tracked Express Delivery</span>
          <span className="font-semibold text-[#104934] tabular-nums">
            {totals.shippingFee === 0
              ? 'FREE'
              : formatDisplayPrice(totals.shippingFee, settings.currencyCode, countryCode)}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-3 text-black">
          <span className="text-sm font-semibold">Total</span>
          <div className="text-right tabular-nums">
            <span className="text-[10px] uppercase tracking-wider text-black/50 mr-1.5">
              {getCountryByCode(countryCode).currencyCode}
            </span>
            <span className="text-lg font-semibold">
              {formatDisplayPrice(totals.total, settings.currencyCode, countryCode)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="bg-white min-h-screen text-black">
      {/* Focused Distraction-Free Top Bar */}
      <div className="bg-white/84 backdrop-blur-2xl shadow-[0_8px_28px_rgba(0,0,0,0.04)] sticky top-0 z-30">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 text-xs font-medium text-black/65 hover:text-black transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <img
              src="/assets/aistudio/Avore_f9baab46.png"
              alt="AVOR"
              style={{ filter: 'url(#avor-alpha-knockout)' }}
              className="h-3.5 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </button>

          <nav aria-label="Checkout progress" className="hidden sm:flex items-center gap-2 text-[11px]">
            <span className="font-semibold text-[#104934]">1. Express Details</span>
            <ChevronRight className="w-3 h-3 text-black/35" />
            <span className="font-semibold text-black">2. Confirm &amp; Dispatch</span>
          </nav>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#104934]">
            <Lock className="w-3.5 h-3.5" />
            <span>1-Step Secure Checkout</span>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Order Summary Bar */}
      <div className="lg:hidden bg-[#104934]/[0.05]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="w-full px-4 sm:px-6 py-4 flex items-center justify-between text-xs font-semibold text-black cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[#104934]">
            <ShoppingBag className="w-4 h-4" />
            <span>
              {mobileSummaryOpen ? 'Hide order summary' : `Order summary (${totals.itemCount})`}
            </span>
            {mobileSummaryOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </span>
          <span className="text-sm font-semibold text-black tabular-nums">
            {formatDisplayPrice(totals.total, settings.currencyCode, countryCode)}
          </span>
        </button>
        {mobileSummaryOpen && <div className="px-4 sm:px-6 pb-6">{SummaryBlock}</div>}
      </div>

      {/* Streamlined 1-Screen Two-Column Split Layout */}
      <div className="w-full px-4 sm:px-6 lg:px-10 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Compact Form Column */}
          <form onSubmit={handleSubmit} noValidate className="checkout-animate lg:col-span-7 space-y-6">
            {/* Quick Payment Method Selector Bar */}
            <div className="bg-white/75 backdrop-blur-xl p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.05)] space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-[0.16em] text-black/60">
                  Express Method
                </span>
                <span className="text-[#104934] font-semibold">
                  All-Pakistan 2–4 Day Insured Courier
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {settings.codEnabled && (
                  <button
                    type="button"
                    onClick={() => handleExpressSelect('cod')}
                    className={`py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#104934] text-white'
                        : 'bg-black text-white hover:bg-[#104934]'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5 shrink-0" />
                    <span>Cash (COD)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleExpressSelect('card')}
                  className={`py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#104934] text-white'
                      : 'bg-black text-white hover:bg-[#104934]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0" />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExpressSelect('wallet')}
                  className={`py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#104934] text-white'
                      : 'bg-black text-white hover:bg-[#104934]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  <span>Wallet</span>
                </button>
              </div>
            </div>

            {submitError && (
              <div className="p-4 bg-red-50 text-xs text-red-700 font-medium">{submitError}</div>
            )}

            {/* Compact Contact & Delivery Details (1 Clean Screen) */}
            <fieldset className="space-y-3.5">
              <div className="flex items-baseline justify-between">
                <legend
                  className="text-base font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Shipping &amp; Contact Details
                </legend>
                <span className="text-[11px] text-black/55">Fast 45-second checkout</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-black mb-1">
                    Full Name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="checkout-name"
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="e.g. Aarav Khan"
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-black mb-1">
                    Email Address (Receipt &amp; Dispatch Updates)
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={customer.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-black mb-1">
                  Complete Delivery Address (House / Street / Area)
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="House / Plot / Street / Sector / Area"
                  className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-black mb-1">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    list="avor-pk-cities"
                    value={customer.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Karachi, Lahore, Islamabad..."
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  <datalist id="avor-pk-cities">
                    {PAKISTAN_MAJOR_CITIES.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-country" className="block text-xs font-medium text-black mb-1">
                    Country
                  </label>
                  <select
                    id="checkout-country"
                    value={customer.country}
                    onChange={(e) => handleFieldChange('country', e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all cursor-pointer"
                  >
                    {COUNTRY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.name}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-black/75 mb-1">
                    Postal Code (Optional)
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                </div>
              </div>
            </fieldset>

            {/* Compact Payment & Billing Confirmation */}
            <fieldset className="space-y-3">
              <legend
                className="text-base font-medium text-black mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Payment Method
              </legend>

              <div className="space-y-2">
                {settings.codEnabled && (
                  <label
                    className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                      paymentMethod === 'cod'
                        ? 'bg-[#104934]/[0.07] shadow-[0_10px_28px_rgba(0,0,0,0.06)]'
                        : 'bg-black/[0.025] hover:bg-[#104934]/[0.04]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 accent-[#104934]"
                    />
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-semibold text-black block">
                          Cash on Delivery (COD)
                        </span>
                        {paymentMethod === 'cod' && (
                          <span className="text-xs text-black/60 block mt-0.5">
                            Pay cash directly to the rider upon inspecting parcel seal.
                          </span>
                        )}
                      </div>
                      <Truck className="w-4 h-4 text-[#104934] shrink-0" />
                    </div>
                  </label>
                )}

                <label
                  className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-[#104934]/[0.07] shadow-[0_10px_28px_rgba(0,0,0,0.06)]'
                      : 'bg-black/[0.025] hover:bg-[#104934]/[0.04]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="mt-1 accent-[#104934]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-black">
                        Credit or Debit Card (Visa · Mastercard)
                      </span>
                      <CreditCard className="w-4 h-4 text-black" />
                    </div>
                    {paymentMethod === 'card' && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <input
                          type="text"
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          aria-label="Card number"
                          className="sm:col-span-2 px-3.5 py-2.5 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                        <input
                          type="text"
                          placeholder="MM / YY"
                          aria-label="Card expiry"
                          className="px-3.5 py-2.5 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                        <input
                          type="text"
                          placeholder="CVV"
                          aria-label="Security code"
                          className="px-3.5 py-2.5 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                      </div>
                    )}
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#104934]/[0.07] shadow-[0_10px_28px_rgba(0,0,0,0.06)]'
                      : 'bg-black/[0.025] hover:bg-[#104934]/[0.04]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="wallet"
                    checked={paymentMethod === 'wallet'}
                    onChange={() => setPaymentMethod('wallet')}
                    className="mt-1 accent-[#104934]"
                  />
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-black block">
                        Digital Wallet (SadaPay / NayaPay / JazzCash)
                      </span>
                      {paymentMethod === 'wallet' && (
                        <span className="text-xs text-black/60 block mt-0.5">
                          Instant confirmation with zero processing surcharge.
                        </span>
                      )}
                    </div>
                    <Smartphone className="w-4 h-4 text-black shrink-0" />
                  </div>
                </label>
              </div>

              {/* Clean Collapsed Billing Toggle */}
              <div className="pt-1">
                <label className="inline-flex items-center gap-2.5 text-xs text-black/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={billingSameAsShipping}
                    onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                    className="accent-[#104934]"
                  />
                  <span>Billing address same as delivery address</span>
                </label>
                {!billingSameAsShipping && (
                  <div className="mt-2.5">
                    <input
                      type="text"
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      placeholder="Full billing street address"
                      aria-label="Billing street address"
                      className="w-full px-4 py-3 text-xs bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934]"
                    />
                  </div>
                )}
              </div>
            </fieldset>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full py-4 px-6 bg-[#104934] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-black disabled:bg-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Confirming Order...'
                    : `Complete Order · ${formatDisplayPrice(
                        totals.total,
                        settings.currencyCode,
                        countryCode
                      )}`}
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-black/60">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#104934]" />
                  <span>7-Day Complimentary Size Exchange</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#104934]" />
                  <span>Same-Day Dispatch before 4:00 PM</span>
                </span>
              </div>
            </div>
          </form>

          {/* Right Sticky Frosted Liquid-Glass Summary Column */}
          <aside className="checkout-animate hidden lg:block lg:col-span-5 bg-white/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 p-7 xl:p-8 lg:sticky lg:top-20 shadow-[0_28px_72px_rgba(0,0,0,0.08)]">
            <h2
              className="text-base font-medium text-black pb-4 mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Order Summary ({totals.itemCount})
            </h2>
            {SummaryBlock}
          </aside>
        </div>
      </div>
    </div>
  );
}
