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
      <div className="bg-[#F7F5F0] min-h-[calc(100vh-4rem)] py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-[#E6E0D6] bg-[#FFFFFF] p-8 sm:p-10">
            <div className="flex items-start gap-4 pb-6 mb-6 border-b border-[#E6E0D6]">
              <CheckCircle2 className="w-8 h-8 text-[#A58B65] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono text-[#A58B65] font-semibold mb-1">
                  Order #{confirmedOrder.orderNumber} Confirmed
                </p>
                <h1
                  className="text-2xl sm:text-3xl font-medium text-[#252720]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Thank you, {confirmedOrder.customer.fullName}
                </h1>
                <p className="text-sm text-[#77736C] mt-1">
                  Your order is confirmed and queued for dispatch. A receipt has been recorded for{' '}
                  {confirmedOrder.customer.email}.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 mb-6 border-b border-[#E6E0D6] text-xs">
              <div>
                <p className="font-semibold text-[#252720] mb-1.5">Shipping Destination</p>
                <p className="text-[#77736C]">{confirmedOrder.customer.fullName}</p>
                <p className="text-[#77736C]">{confirmedOrder.customer.address}</p>
                <p className="text-[#77736C]">
                  {confirmedOrder.customer.city}, {confirmedOrder.customer.postalCode}
                </p>
                <p className="text-[#77736C]">{confirmedOrder.customer.phone}</p>
              </div>
              <div>
                <p className="font-semibold text-[#252720] mb-1.5">Payment &amp; Fulfillment</p>
                <p className="text-[#77736C]">
                  Method:{' '}
                  <strong className="text-[#252720]">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery (COD)'
                      : confirmedOrder.paymentMethod === 'card'
                      ? 'Credit / Debit Card'
                      : 'Digital Wallet'}
                  </strong>
                </p>
                <p className="text-[#77736C] mt-1">
                  Status:{' '}
                  <strong className="text-[#A58B65]">
                    {confirmedOrder.fulfillmentStatus === 'sent_to_dropshipper'
                      ? 'Routed to Atelier Fulfillment'
                      : 'Preparing Atelier Shipment'}
                  </strong>
                </p>
                <p className="text-[#77736C] mt-1">Estimated delivery: 2–4 working days</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-[#F7F5F0] border border-[#E6E0D6] shrink-0 overflow-hidden">
                      <StudioProductMedia
                        src={item.image}
                        alt={item.title}
                        tintHex={item.colorHex}
                        variant="thumb"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-[#252720]">{item.title}</p>
                      <p className="text-xs text-[#77736C]">
                        {item.colorName} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#252720] tabular-nums">
                    {formatDisplayPrice(
                      item.price * item.quantity,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E6E0D6] pt-4 space-y-1.5 text-sm mb-8">
              <div className="flex justify-between text-[#77736C]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#252720]">
                  {formatDisplayPrice(confirmedOrder.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {confirmedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-[#A58B65]">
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
              <div className="flex justify-between text-[#77736C]">
                <span>Shipping</span>
                <span className="tabular-nums text-[#252720]">
                  {confirmedOrder.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        confirmedOrder.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#252720] pt-2.5 border-t border-[#E6E0D6]">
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
                className="px-6 py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider hover:bg-[#22231F] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
              <a
                href={`mailto:${settings.supportEmail || settings.ownerEmail}?subject=Order%20${confirmedOrder.orderNumber}`}
                className="px-6 py-3 bg-[#F7F5F0] border border-[#252720] text-[#252720] text-xs font-semibold uppercase tracking-wider hover:bg-[#FFFFFF] transition-colors"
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
    <div className="bg-[#F7F5F0] min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77736C] hover:text-[#252720] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-8">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-medium text-[#252720] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Express Checkout
              </h1>
              <p className="text-xs text-[#77736C]">
                Encrypted POPRIX checkout with nationwide Cash on Delivery and instant card billing.
              </p>
            </div>

            {submitError && (
              <div className="p-3.5 border border-red-300 bg-red-50 text-xs text-red-700">
                {submitError}
              </div>
            )}

            {/* Contact Information */}
            <fieldset className="space-y-4">
              <legend className="text-sm font-semibold text-[#252720] pb-2 border-b border-[#E6E0D6] w-full">
                01. Contact Information
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#252720] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="e.g. Izhan Ali"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#252720] mb-1.5">
                    Mobile Phone (for Courier)
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#252720] mb-1.5">
                  Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={customer.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>
            </fieldset>

            {/* Shipping Address */}
            <fieldset className="space-y-4">
              <legend className="text-sm font-semibold text-[#252720] pb-2 border-b border-[#E6E0D6] w-full">
                02. Shipping Address
              </legend>
              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-[#252720] mb-1.5">
                  Street Address &amp; Apartment / House #
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="House 42, Street 7, Gulberg III"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-[#252720] mb-1.5">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={customer.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Lahore"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                  />
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#252720] mb-1.5">
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="54660"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">{errors.postalCode}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-country" className="block text-xs font-medium text-[#252720] mb-1.5">
                    Country / Region
                  </label>
                  <select
                    id="checkout-country"
                    value={customer.country}
                    onChange={(e) => handleFieldChange('country', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#E6E0D6] bg-[#FFFFFF] text-[#252720] focus:outline-none focus:border-[#252720]"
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
              <legend className="text-sm font-semibold text-[#252720] pb-2 border-b border-[#E6E0D6] w-full">
                03. Payment Method
              </legend>

              {settings.codEnabled && (
                <label
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#252720] bg-[#FFFFFF]'
                      : 'border-[#E6E0D6] bg-[#FFFFFF]/70 hover:border-[#A58B65]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#252720]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#252720]">
                        Cash on Delivery (COD)
                      </span>
                      <Truck className="w-4 h-4 text-[#A58B65]" />
                    </div>
                    <p className="text-xs text-[#77736C] mt-0.5">
                      Pay in cash directly to the courier upon doorstep delivery.
                    </p>
                  </div>
                </label>
              )}

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-[#252720] bg-[#FFFFFF]'
                    : 'border-[#E6E0D6] bg-[#FFFFFF]/70 hover:border-[#A58B65]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="mt-1 accent-[#252720]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#252720]">
                      Credit / Debit Card (Visa · Mastercard)
                    </span>
                    <CreditCard className="w-4 h-4 text-[#252720]" />
                  </div>
                  {paymentMethod === 'card' && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={cardLast4}
                        onChange={(e) => setCardLast4(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        aria-label="Card number"
                        className="sm:col-span-2 px-3 py-2 text-xs bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720]"
                      />
                      <input
                        type="text"
                        placeholder="MM / YY"
                        aria-label="Card expiry"
                        className="px-3 py-2 text-xs bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720]"
                      />
                    </div>
                  )}
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                  paymentMethod === 'wallet'
                    ? 'border-[#252720] bg-[#FFFFFF]'
                    : 'border-[#E6E0D6] bg-[#FFFFFF]/70 hover:border-[#A58B65]'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="wallet"
                  checked={paymentMethod === 'wallet'}
                  onChange={() => setPaymentMethod('wallet')}
                  className="mt-1 accent-[#252720]"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#252720]">
                      Digital Wallet (SadaPay / NayaPay / JazzCash)
                    </span>
                    <Smartphone className="w-4 h-4 text-[#252720]" />
                  </div>
                  <p className="text-xs text-[#77736C] mt-0.5">
                    Instant mobile wallet confirmation with zero processing fee.
                  </p>
                </div>
              </label>
            </fieldset>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full py-4 px-6 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#22231F] disabled:bg-neutral-300 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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

          {/* Right Column: Sticky Order Summary */}
          <aside className="lg:col-span-5 bg-[#FFFFFF] border border-[#E6E0D6] p-6 lg:sticky lg:top-24">
            <h2 className="text-base font-medium text-[#252720] pb-4 mb-4 border-b border-[#E6E0D6]">
              Order Summary ({totals.itemCount})
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1 mb-5">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-14 h-16 bg-[#F7F5F0] border border-[#E6E0D6] shrink-0 overflow-hidden">
                      <StudioProductMedia
                        src={item.image}
                        alt={item.title}
                        tintHex={item.colorHex}
                        variant="thumb"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#252720] text-[#FFFFFF] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[#252720] truncate">{item.title}</p>
                      <p className="text-[#77736C]">
                        {item.colorName} · {item.size}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#252720] tabular-nums shrink-0">
                    {formatDisplayPrice(
                      item.price * item.quantity,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pb-5 mb-5 border-b border-[#E6E0D6]">
              <input
                type="text"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value)}
                placeholder={`Discount code (${settings.promoCode})`}
                aria-label="Checkout discount code"
                className="flex-1 px-3 py-2 text-xs bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720]"
              />
              <button
                type="button"
                onClick={() => onPromoCodeChange(promoDraft.trim().toUpperCase())}
                className="px-4 py-2 text-xs font-semibold bg-[#252720] text-[#FFFFFF] hover:bg-[#22231F] cursor-pointer"
              >
                Apply
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#77736C]">
                <span>Subtotal</span>
                <span className="font-medium text-[#252720] tabular-nums">
                  {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {totals.discountApplied && (
                <div className="flex justify-between text-[#A58B65]">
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
              <div className="flex justify-between text-[#77736C]">
                <span>Express Shipping</span>
                <span className="font-medium text-[#252720] tabular-nums">
                  {totals.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        totals.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#252720] pt-3 border-t border-[#E6E0D6]">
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
