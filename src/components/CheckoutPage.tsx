import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Truck,
} from 'lucide-react';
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
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [promoDraft, setPromoDraft] = useState(promoCode);

  const totals = calculateCartTotals(items, settings, promoCode);

  const handleFieldChange = (field: keyof CustomerInfo, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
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
          <div className="bg-white p-8 sm:p-12 shadow-[0_24px_64px_rgba(0,0,0,0.08)]">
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
                  Your order is confirmed and queued for dispatch. A receipt has been recorded for{' '}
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

  return (
    <div className="bg-white min-h-[calc(100vh-4rem)] text-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-black/60 hover:text-black mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-8">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-medium text-black mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Express Checkout
              </h1>
              <p className="text-xs text-black/60">
                Encrypted AVOR checkout with nationwide Cash on Delivery and instant card billing.
              </p>
            </div>

            {submitError && (
              <div className="p-4 bg-red-50 text-xs text-red-700">{submitError}</div>
            )}

            {/* Contact Information */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#104934] pb-1 w-full">
                Contact Information
              </legend>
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
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-black mb-1.5">
                    Mobile Phone (for Courier)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-black mb-1.5">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={customer.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>
            </fieldset>

            {/* Shipping Address */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#104934] pb-1 w-full">
                Shipping Address
              </legend>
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
                  className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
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
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-country" className="block text-xs font-medium text-black mb-1.5">
                    Country / Region
                  </label>
                  <select
                    id="checkout-country"
                    value={customer.country}
                    onChange={(e) => handleFieldChange('country', e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.08] focus:ring-2 focus:ring-[#104934]/30 cursor-pointer"
                  >
                    {COUNTRY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.name}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </fieldset>

            {/* Payment Method */}
            <fieldset className="space-y-3">
              <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-[#104934] pb-1 w-full">
                Payment Method
              </legend>

              {settings.codEnabled && (
                <label
                  className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'bg-[#104934]/[0.07] shadow-[0_8px_24px_rgba(0,0,0,0.06)]'
                      : 'bg-white shadow-[0_4px_14px_rgba(0,0,0,0.04)] hover:bg-[#104934]/[0.04]'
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
                    <p className="text-xs text-black/60 mt-0.5">
                      Pay in cash directly to the courier upon doorstep delivery.
                    </p>
                  </div>
                </label>
              )}

              <label
                className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
                  paymentMethod === 'card'
                    ? 'bg-[#104934]/[0.07] shadow-[0_8px_24px_rgba(0,0,0,0.06)]'
                    : 'bg-white shadow-[0_4px_14px_rgba(0,0,0,0.04)] hover:bg-[#104934]/[0.04]'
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
                      Credit / Debit Card (Visa · Mastercard)
                    </span>
                    <CreditCard className="w-4 h-4 text-black" />
                  </div>
                  {paymentMethod === 'card' && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        aria-label="Card number"
                        className="sm:col-span-2 px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]/30"
                      />
                      <input
                        type="text"
                        placeholder="MM / YY"
                        aria-label="Card expiry"
                        className="px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]/30"
                      />
                    </div>
                  )}
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 cursor-pointer transition-all ${
                  paymentMethod === 'wallet'
                    ? 'bg-[#104934]/[0.07] shadow-[0_8px_24px_rgba(0,0,0,0.06)]'
                    : 'bg-white shadow-[0_4px_14px_rgba(0,0,0,0.04)] hover:bg-[#104934]/[0.04]'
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
                  <p className="text-xs text-black/60 mt-0.5">
                    Instant mobile wallet confirmation with zero processing fee.
                  </p>
                </div>
              </label>
            </fieldset>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full py-4 px-6 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] disabled:bg-black/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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

          {/* Right Column: Borderless Sticky Order Summary */}
          <aside className="lg:col-span-5 bg-white p-7 lg:sticky lg:top-24 shadow-[0_24px_64px_rgba(0,0,0,0.08)]">
            <h2
              className="text-base font-medium text-black pb-4 mb-4"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Order Summary ({totals.itemCount})
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1 mb-6">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-14 h-16 bg-white shrink-0 overflow-hidden">
                      <StudioProductMedia
                        src={item.image}
                        alt={item.title}
                        tintHex={item.colorHex}
                        variant="thumb"
                      />
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-black truncate">{item.title}</p>
                      <p className="text-black/60">
                        {item.colorName} · {item.size}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-black tabular-nums shrink-0">
                    {formatDisplayPrice(
                      item.price * item.quantity,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pb-5 mb-5">
              <input
                type="text"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
                placeholder={`Discount code (${settings.promoCode})`}
                aria-label="Checkout discount code"
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#104934]/[0.05] text-black focus:outline-none focus:bg-[#104934]/[0.09]"
              />
              <button
                type="button"
                onClick={() => onPromoCodeChange(promoDraft.trim().toUpperCase())}
                className="px-5 py-2.5 text-xs font-semibold bg-black text-white hover:bg-[#104934] transition-colors cursor-pointer"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2 text-xs bg-[#104934]/[0.05] p-4">
              <div className="flex justify-between text-black/60">
                <span>Subtotal</span>
                <span className="font-medium text-black tabular-nums">
                  {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {totals.discountApplied && (
                <div className="flex justify-between text-[#104934]">
                  <span>Discount ({promoCode})</span>
                  <span className="font-medium tabular-nums">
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
                <span>Express Shipping</span>
                <span className="font-medium text-black tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        totals.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-black pt-2.5">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatDisplayPrice(totals.total, settings.currencyCode, countryCode)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
