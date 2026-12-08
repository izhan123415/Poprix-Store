import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CreditCard,
  Lock,
  ShoppingBag,
  Smartphone,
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
  calculateCartTotals,
  formatDisplayPrice,
  getCountryByCode,
  validateCheckoutForm,
  type CheckoutValidationErrors,
} from '../utils/commerce';
import { StudioProductMedia } from './StudioProductMedia';

interface CheckoutPageProps {
  items: CartItem[];
  settings: StoreSettings;
  countryCode: CountryCode;
  promoCode: string;
  onPromoCodeChange: (code: string) => void;
  onBackToStore: () => void;
  onPlaceOrder: (payload: {
    customer: CustomerInfo;
    items: CartItem[];
    promoCode?: string;
    paymentMethod: PaymentMethod;
  }) => Promise<Order>;
}

export function CheckoutPage({
  items,
  settings,
  countryCode,
  promoCode,
  onPromoCodeChange,
  onBackToStore,
  onPlaceOrder,
}: CheckoutPageProps) {
  const defaultCountry = getCountryByCode(countryCode).name;

  const [customer, setCustomer] = useState<CustomerInfo>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: defaultCountry,
  });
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
  const [promoFeedback, setPromoFeedback] = useState<'idle' | 'applied' | 'invalid'>('idle');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const totals = calculateCartTotals(items, settings, promoCode);

  useEffect(() => {
    if (!containerRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.checkout-animate',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.08,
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
    emailInputRef.current?.focus();
  };

  const handleApplyPromo = () => {
    const cleaned = promoDraft.trim().toUpperCase();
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
      setSubmitError('Please enter your billing street address or select same as shipping.');
      return;
    }

    try {
      setSubmitting(true);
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
    return (
      <div className="bg-white min-h-[calc(100vh-4rem)] py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/82 backdrop-blur-2xl p-8 sm:p-12 shadow-[0_28px_72px_rgba(0,0,0,0.09)]">
            <div className="flex items-start gap-4 pb-6 mb-6">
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
                <p className="text-sm text-black/60 mt-1">
                  Your order is confirmed and queued for dispatch. Confirmation sent to{' '}
                  {confirmedOrder.customer.email}.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 mb-6 bg-[#104934]/[0.05] text-xs">
              <div>
                <p className="font-semibold text-black mb-1.5">Shipping Destination</p>
                <p className="text-black/65">{confirmedOrder.customer.fullName}</p>
                <p className="text-black/65">{confirmedOrder.customer.address}</p>
                <p className="text-black/65">
                  {confirmedOrder.customer.city}, {confirmedOrder.customer.postalCode}
                </p>
                <p className="text-black/65">{confirmedOrder.customer.phone}</p>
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
              <a
                href={`mailto:${settings.supportEmail || settings.ownerEmail}?subject=Order%20${confirmedOrder.orderNumber}`}
                className="px-7 py-3.5 bg-[#104934] text-white text-xs font-semibold uppercase tracking-wider hover:bg-black transition-colors"
              >
                Contact Client Concierge
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const SummaryBlock = (
    <div className="space-y-5">
      <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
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
              </div>
            </div>
            <span className="font-semibold text-black tabular-nums shrink-0">
              {formatDisplayPrice(item.price * item.quantity, settings.currencyCode, countryCode)}
            </span>
          </div>
        ))}
      </div>

      {/* Discount Code Input */}
      <div className="space-y-1.5">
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
            onClick={handleApplyPromo}
            className="px-5 py-3 text-xs font-semibold bg-black text-white hover:bg-[#104934] transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>
        {promoFeedback === 'applied' && (
          <p className="text-[11px] font-medium text-[#104934]">
            Code {promoCode} applied ({settings.promoDiscountPercent}% off)
          </p>
        )}
        {promoFeedback === 'invalid' && (
          <p className="text-[11px] text-red-700">
            Invalid discount code. Try {settings.promoCode}.
          </p>
        )}
      </div>

      {/* Shopify Totals Breakdown */}
      <div className="space-y-2.5 text-xs bg-[#104934]/[0.045] p-5">
        <div className="flex justify-between text-black/65">
          <span>Subtotal · {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}</span>
          <span className="font-medium text-black tabular-nums">
            {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
          </span>
        </div>
        {totals.discountApplied && (
          <div className="flex justify-between text-[#104934]">
            <span>Discount ({promoCode})</span>
            <span className="font-medium tabular-nums">
              -{formatDisplayPrice(totals.discountAmount, settings.currencyCode, countryCode)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-black/65">
          <span>Shipping</span>
          <span className="font-medium text-[#104934] tabular-nums">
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
    <div ref={containerRef} className="bg-white min-h-[calc(100vh-4rem)] text-black">
      {/* Minimal Shopify Breadcrumb Header (Full Width, Zero Borders) */}
      <div className="bg-white/80 backdrop-blur-2xl shadow-[0_8px_28px_rgba(0,0,0,0.04)]">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-black/60 hover:text-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Store</span>
            </button>
          </div>

          <nav aria-label="Checkout progress" className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={onBackToStore}
              className="text-black/55 hover:text-black cursor-pointer"
            >
              Cart
            </button>
            <ChevronRight className="w-3 h-3 text-black/40" />
            <span className="font-semibold text-[#104934]">Information</span>
            <ChevronRight className="w-3 h-3 text-black/40" />
            <span className="font-semibold text-black">Shipping</span>
            <ChevronRight className="w-3 h-3 text-black/40" />
            <span className="font-semibold text-black">Payment</span>
          </nav>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#104934]">
            <Lock className="w-3.5 h-3.5" />
            <span>Encrypted Checkout</span>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Order Summary Bar (Shopify Standard) */}
      <div className="lg:hidden bg-[#104934]/[0.05]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="w-full px-4 sm:px-6 py-4 flex items-center justify-between text-xs font-semibold text-black cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[#104934]">
            <ShoppingBag className="w-4 h-4" />
            <span>{mobileSummaryOpen ? 'Hide order summary' : 'Show order summary'}</span>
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

      {/* Shopify Two-Column Full-Width Split Layout */}
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Form Column */}
          <form onSubmit={handleSubmit} noValidate className="checkout-animate lg:col-span-7 space-y-8">
            {/* Shopify Express Checkout Quick Bar */}
            <div className="bg-white/75 backdrop-blur-xl p-5 shadow-[0_14px_38px_rgba(0,0,0,0.05)] space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-black/60 text-center">
                Express Checkout
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {settings.codEnabled && (
                  <button
                    type="button"
                    onClick={() => handleExpressSelect('cod')}
                    className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#104934] text-white'
                        : 'bg-black text-white hover:bg-[#104934]'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Express COD</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleExpressSelect('card')}
                  className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#104934] text-white'
                      : 'bg-black text-white hover:bg-[#104934]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Card Pay</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExpressSelect('wallet')}
                  className={`py-3 px-4 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#104934] text-white'
                      : 'bg-black text-white hover:bg-[#104934]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Wallet Pay</span>
                </button>
              </div>
            </div>

            {submitError && (
              <div className="p-4 bg-red-50 text-xs text-red-700 font-medium">{submitError}</div>
            )}

            {/* Contact */}
            <fieldset className="space-y-4">
              <legend className="text-base font-medium text-black mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Contact
              </legend>
              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-black mb-1.5">
                  Email Address
                </label>
                <input
                  ref={emailInputRef}
                  id="checkout-email"
                  type="email"
                  value={customer.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-black mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="e.g. Izhan Ali"
                    className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-black mb-1.5">
                    Mobile Phone (Courier Updates)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Delivery */}
            <fieldset className="space-y-4">
              <legend className="text-base font-medium text-black mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Delivery
              </legend>

              <div>
                <label htmlFor="checkout-country" className="block text-xs font-medium text-black mb-1.5">
                  Country / Region
                </label>
                <select
                  id="checkout-country"
                  value={customer.country}
                  onChange={(e) => handleFieldChange('country', e.target.value)}
                  className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all cursor-pointer"
                >
                  {COUNTRY_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.name}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-black mb-1.5">
                  Street Address &amp; Apartment / House #
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="House 42, Street 7, Gulberg III"
                  className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-black mb-1.5">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={customer.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Lahore"
                    className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-black mb-1.5">
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="54660"
                    className="w-full px-4 py-3.5 text-sm bg-[#104934]/[0.045] text-black focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#104934] transition-all"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Automatic Shipping Method */}
            <div className="space-y-3">
              <h2 className="text-base font-medium text-black" style={{ fontFamily: 'var(--font-display)' }}>
                Shipping method
              </h2>
              <div className="flex items-center justify-between p-4 bg-[#104934]/[0.06] text-xs">
                <div>
                  <p className="font-semibold text-black">AVOR Tracked Express Courier</p>
                  <p className="text-black/60 mt-0.5">2–4 working days insured delivery</p>
                </div>
                <span className="font-semibold text-[#104934] tabular-nums">
                  {totals.shippingFee === 0
                    ? 'FREE'
                    : formatDisplayPrice(totals.shippingFee, settings.currencyCode, countryCode)}
                </span>
              </div>
            </div>

            {/* Payment Accordion (Zero Borders) */}
            <fieldset className="space-y-3">
              <legend className="text-base font-medium text-black mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Payment
              </legend>
              <p className="text-xs text-black/60">All transactions are encrypted and verified.</p>

              <div className="space-y-2.5">
                {settings.codEnabled && (
                  <label
                    className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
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
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-black">
                          Cash on Delivery (COD)
                        </span>
                        <Truck className="w-4 h-4 text-[#104934]" />
                      </div>
                      {paymentMethod === 'cod' && (
                        <p className="text-xs text-black/65 mt-1.5">
                          Pay in cash directly to the express courier at your doorstep.
                        </p>
                      )}
                    </div>
                  </label>
                )}

                <label
                  className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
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
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          aria-label="Card number"
                          className="sm:col-span-2 px-3.5 py-3 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                        <input
                          type="text"
                          placeholder="MM / YY"
                          aria-label="Card expiry"
                          className="px-3.5 py-3 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                        <input
                          type="text"
                          placeholder="CVV"
                          aria-label="Security code"
                          className="px-3.5 py-3 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                        />
                      </div>
                    )}
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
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
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-black">
                        Digital Wallet (SadaPay / NayaPay / JazzCash)
                      </span>
                      <Smartphone className="w-4 h-4 text-black" />
                    </div>
                    {paymentMethod === 'wallet' && (
                      <p className="text-xs text-black/65 mt-1.5">
                        Instant mobile wallet confirmation with zero processing surcharge.
                      </p>
                    )}
                  </div>
                </label>
              </div>
            </fieldset>

            {/* Billing Address (Shopify Style) */}
            <fieldset className="space-y-2.5">
              <legend className="text-base font-medium text-black mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                Billing address
              </legend>
              <label className="flex items-center gap-3 p-3.5 bg-black/[0.025] cursor-pointer">
                <input
                  type="radio"
                  name="billingOption"
                  checked={billingSameAsShipping}
                  onChange={() => setBillingSameAsShipping(true)}
                  className="accent-[#104934]"
                />
                <span className="text-xs font-medium text-black">Same as shipping address</span>
              </label>
              <div className="bg-black/[0.025]">
                <label className="flex items-center gap-3 p-3.5 cursor-pointer">
                  <input
                    type="radio"
                    name="billingOption"
                    checked={!billingSameAsShipping}
                    onChange={() => setBillingSameAsShipping(false)}
                    className="accent-[#104934]"
                  />
                  <span className="text-xs font-medium text-black">Use a different billing address</span>
                </label>
                {!billingSameAsShipping && (
                  <div className="px-3.5 pb-4">
                    <input
                      type="text"
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      placeholder="Full billing street address & postal code"
                      aria-label="Billing street address"
                      className="w-full px-4 py-3 text-xs bg-white text-black focus:outline-none focus:shadow-[0_0_0_2px_#104934]"
                    />
                  </div>
                )}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full py-4 px-6 bg-black text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#104934] disabled:bg-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
          </form>

          {/* Right Sticky Frosted Liquid-Glass Summary Column */}
          <aside className="checkout-animate hidden lg:block lg:col-span-5 bg-white/78 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70 p-7 xl:p-8 lg:sticky lg:top-24 shadow-[0_28px_72px_rgba(0,0,0,0.08)]">
            <h2
              className="text-base font-medium text-black pb-4 mb-5"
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
