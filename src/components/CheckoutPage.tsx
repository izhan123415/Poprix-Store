import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard,
  Landmark,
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
  isBankTransferConfigured,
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
    paymentReference?: string;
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
  const bankTransferAvailable = isBankTransferConfigured(settings);
  const defaultCountry = getCountryByCode(countryCode).name;

  const [customer, setCustomer] = useState<CustomerInfo>(() =>
    loadSavedCustomerProfile(defaultCountry)
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'cod' : bankTransferAvailable ? 'bank_transfer' : 'card'
  );
  const [paymentReference, setPaymentReference] = useState('');
  const [copiedBankField, setCopiedBankField] = useState<'account' | 'iban' | null>(null);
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

  const handleCopyBankValue = (value: string, field: 'account' | 'iban') => {
    if (!value) return;
    void navigator.clipboard?.writeText(value);
    setCopiedBankField(field);
    window.setTimeout(() => setCopiedBankField(null), 1800);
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
        paymentReference:
          paymentMethod === 'bank_transfer' && paymentReference.trim()
            ? paymentReference.trim()
            : undefined,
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
      <div className="bg-[#F9F7F3] min-h-screen py-14 text-[#3A2C26]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#F9F7F3]/95 backdrop-blur-2xl border border-[#D7C2A8]/50 p-8 sm:p-12 shadow-[0_28px_72px_rgba(58,44,38,0.09)]">
            <div className="flex items-start gap-4 pb-6 mb-5">
              <CheckCircle2 className="w-8 h-8 text-[#8B6F63] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono text-[#8B6F63] font-semibold mb-1">
                  Order #{confirmedOrder.orderNumber} Confirmed
                </p>
                <h1
                  className="text-2xl sm:text-3xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Thank you, {confirmedOrder.customer.fullName}
                </h1>
                <p className="text-sm text-[#3A2C26]/70 mt-1.5 leading-relaxed">
                  {emailDispatched
                    ? `Your order confirmation & styled AVOR receipt have been delivered to ${confirmedOrder.customer.email} and routed to ${conciergeEmail}.`
                    : `Your order is confirmed for ${confirmedOrder.customer.email}. All order updates and client care are handled by email at ${conciergeEmail}.`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 mb-6 bg-[#3A2C26] text-[#F9F7F3] text-xs">
              <span className="inline-flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#D9A7A7]" />
                <span>
                  {emailDispatched
                    ? `Receipt Sent · ${confirmedOrder.customer.email}`
                    : `Client Updates · ${confirmedOrder.customer.email}`}
                </span>
              </span>
              <span className="text-[#F9F7F3]/75 font-mono text-[11px]">
                Atelier Desk: {conciergeEmail}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 mb-6 bg-[#EFE7DA]/75 border border-[#D7C2A8]/45 text-xs">
              <div>
                <p className="font-semibold text-[#3A2C26] mb-1.5">Shipping Destination</p>
                <p className="text-[#3A2C26]/70">{confirmedOrder.customer.fullName}</p>
                <p className="text-[#3A2C26]/70">{confirmedOrder.customer.email}</p>
                <p className="text-[#3A2C26]/70">{confirmedOrder.customer.address}</p>
                <p className="text-[#3A2C26]/70">
                  {confirmedOrder.customer.city}
                  {confirmedOrder.customer.postalCode
                    ? `, ${confirmedOrder.customer.postalCode}`
                    : ''}
                  {confirmedOrder.customer.country ? `, ${confirmedOrder.customer.country}` : ''}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#3A2C26] mb-1.5">Payment &amp; Fulfillment</p>
                <p className="text-[#3A2C26]/70">
                  Method:{' '}
                  <strong className="text-[#3A2C26]">
                    {confirmedOrder.paymentMethod === 'cod'
                      ? 'Cash on Delivery (COD)'
                      : confirmedOrder.paymentMethod === 'bank_transfer'
                      ? 'Direct Bank Transfer (IBAN / Raast)'
                      : confirmedOrder.paymentMethod === 'card'
                      ? 'Credit / Debit Card'
                      : 'Digital Wallet'}
                  </strong>
                </p>
                <p className="text-[#3A2C26]/70 mt-1">
                  Payment Status:{' '}
                  <strong className="text-[#8B6F63]">
                    {confirmedOrder.paymentStatus === 'paid'
                      ? 'Paid'
                      : confirmedOrder.paymentStatus === 'pending_transfer'
                      ? 'Awaiting Bank Transfer Verification'
                      : 'COD Due on Delivery'}
                  </strong>
                </p>
                {confirmedOrder.paymentReference && (
                  <p className="text-[#3A2C26]/70 mt-1">
                    Transfer Ref:{' '}
                    <strong className="font-mono text-[#3A2C26]">
                      {confirmedOrder.paymentReference}
                    </strong>
                  </p>
                )}
                <p className="text-[#3A2C26]/70 mt-1">
                  Dispatch:{' '}
                  <strong className="text-[#8B6F63]">
                    {confirmedOrder.fulfillmentStatus === 'sent_to_dropshipper'
                      ? 'Routed to Atelier Fulfillment'
                      : 'Preparing Atelier Shipment'}
                  </strong>
                </p>
                <p className="text-[#3A2C26]/70 mt-1">Estimated delivery: 2–4 working days</p>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'bank_transfer' &&
              settings.bankAccount &&
              isBankTransferConfigured(settings) && (
                <div className="p-5 mb-6 bg-white border border-[#8B6F63]/40 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-[#8B6F63] font-semibold uppercase tracking-[0.14em] text-[11px]">
                    <Landmark className="w-3.5 h-3.5" />
                    <span>AVOR Official Bank Transfer Details</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#3A2C26]">
                    {settings.bankAccount.bankName && (
                      <p>
                        <span className="text-[#3A2C26]/60">Bank:</span>{' '}
                        <strong>{settings.bankAccount.bankName}</strong>
                      </p>
                    )}
                    {settings.bankAccount.accountTitle && (
                      <p>
                        <span className="text-[#3A2C26]/60">Account Title:</span>{' '}
                        <strong>{settings.bankAccount.accountTitle}</strong>
                      </p>
                    )}
                    {settings.bankAccount.accountNumber && (
                      <p>
                        <span className="text-[#3A2C26]/60">Account #:</span>{' '}
                        <strong className="font-mono">{settings.bankAccount.accountNumber}</strong>
                      </p>
                    )}
                    {settings.bankAccount.iban && (
                      <p>
                        <span className="text-[#3A2C26]/60">IBAN:</span>{' '}
                        <strong className="font-mono">{settings.bankAccount.iban}</strong>
                      </p>
                    )}
                  </div>
                  {settings.bankAccount.instructions && (
                    <p className="text-[#3A2C26]/70 pt-1">{settings.bankAccount.instructions}</p>
                  )}
                </div>
              )}

            <div className="space-y-3 mb-6">
              {confirmedOrder.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.colorName}`}
                  className="flex items-center justify-between text-sm py-1.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-[#EFE7DA] shrink-0 overflow-hidden">
                      <StudioProductMedia
                        src={item.image}
                        alt={item.title}
                        tintHex={item.colorHex}
                        variant="thumb"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-[#3A2C26]">{item.title}</p>
                      <p className="text-xs text-[#3A2C26]/65">
                        {item.colorName} · {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#3A2C26] tabular-nums">
                    {formatDisplayPrice(
                      item.price * item.quantity,
                      settings.currencyCode,
                      countryCode
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#EFE7DA]/75 border border-[#D7C2A8]/45 p-5 space-y-2 text-sm mb-8">
              <div className="flex justify-between text-[#3A2C26]/65">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#3A2C26]">
                  {formatDisplayPrice(confirmedOrder.subtotal, settings.currencyCode, countryCode)}
                </span>
              </div>
              {confirmedOrder.discountAmount > 0 && (
                <div className="flex justify-between text-[#8B6F63]">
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
              <div className="flex justify-between text-[#3A2C26]/65">
                <span>Shipping</span>
                <span className="tabular-nums text-[#3A2C26]">
                  {confirmedOrder.shippingFee === 0
                    ? 'Free'
                    : formatDisplayPrice(
                        confirmedOrder.shippingFee,
                        settings.currencyCode,
                        countryCode
                      )}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#3A2C26] pt-2.5 border-t border-[#D7C2A8]/50">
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
                className="px-7 py-3.5 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-wider hover:bg-[#8B6F63] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#EFE7DA] text-[#3A2C26] text-xs font-semibold uppercase tracking-wider hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
              <a
                href={`mailto:${conciergeEmail}?subject=Order%20%23${confirmedOrder.orderNumber}`}
                className="px-7 py-3.5 bg-[#8B6F63] text-[#F9F7F3] text-xs font-semibold uppercase tracking-wider hover:bg-[#3A2C26] transition-colors"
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
              <div className="relative w-14 h-16 bg-[#EFE7DA] shrink-0 shadow-[0_4px_14px_rgba(58,44,38,0.08)]">
                <div className="w-full h-full overflow-hidden">
                  <StudioProductMedia
                    src={item.image}
                    alt={item.title}
                    tintHex={item.colorHex}
                    variant="thumb"
                  />
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#3A2C26] text-[#F9F7F3] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-[#3A2C26] truncate">{item.title}</p>
                <p className="text-[#3A2C26]/65 mt-0.5">
                  {item.colorName} / {item.size}
                </p>
                {onUpdateQty && (
                  <div className="inline-flex items-center gap-1 mt-1.5 bg-[#EFE7DA]">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateQty(item.productId, item.size, item.colorName, -1)
                      }
                      aria-label={`Decrease quantity for ${item.title}`}
                      className="px-2 py-0.5 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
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
                      className="px-2 py-0.5 text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <span className="font-semibold text-[#3A2C26] tabular-nums shrink-0">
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
            className="flex-1 px-4 py-3 text-xs bg-[#EFE7DA]/75 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-[#F9F7F3] focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
          />
          <button
            type="button"
            onClick={() => handleApplyPromo()}
            className="px-5 py-3 text-xs font-semibold bg-[#3A2C26] text-[#F9F7F3] hover:bg-[#8B6F63] transition-colors cursor-pointer"
          >
            Apply
          </button>
        </div>

        {!totals.discountApplied && settings.promoCode && (
          <button
            type="button"
            onClick={() => handleApplyPromo(settings.promoCode)}
            className="w-full py-2 px-3 bg-[#EFE7DA] hover:bg-[#8B6F63] text-[#8B6F63] hover:text-[#F9F7F3] text-[11px] font-semibold flex items-center justify-between transition-colors cursor-pointer"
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
          <p className="text-[11px] font-semibold text-[#8B6F63] flex items-center gap-1.5">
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
      <div className="space-y-2 text-xs bg-[#EFE7DA]/75 border border-[#D7C2A8]/45 p-5">
        <div className="flex justify-between text-[#3A2C26]/70">
          <span>
            Subtotal · {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          </span>
          <span className="font-medium text-[#3A2C26] tabular-nums">
            {formatDisplayPrice(totals.subtotal, settings.currencyCode, countryCode)}
          </span>
        </div>
        {totals.discountApplied && (
          <div className="flex justify-between text-[#8B6F63]">
            <span>Discount ({promoCode})</span>
            <span className="font-semibold tabular-nums">
              -{formatDisplayPrice(totals.discountAmount, settings.currencyCode, countryCode)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-[#3A2C26]/70">
          <span>Tracked Express Delivery</span>
          <span className="font-semibold text-[#8B6F63] tabular-nums">
            {totals.shippingFee === 0
              ? 'FREE'
              : formatDisplayPrice(totals.shippingFee, settings.currencyCode, countryCode)}
          </span>
        </div>
        <div className="flex items-baseline justify-between pt-3 border-t border-[#D7C2A8]/50 text-[#3A2C26]">
          <span className="text-sm font-semibold">Total</span>
          <div className="text-right tabular-nums">
            <span className="text-[10px] uppercase tracking-wider text-[#3A2C26]/55 mr-1.5">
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
    <div ref={containerRef} className="bg-[#F9F7F3] min-h-screen text-[#3A2C26]">
      {/* Focused Distraction-Free Top Bar */}
      <div className="bg-[#F9F7F3]/92 backdrop-blur-2xl border-b border-[#D7C2A8]/45 shadow-[0_8px_28px_rgba(58,44,38,0.04)] sticky top-0 z-30">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2.5 text-xs font-medium text-[#3A2C26]/75 hover:text-[#3A2C26] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <img
              src="/assets/aistudio/Avor_56463e8d.png"
              alt="AVOR Women's Fashion"
              className="h-7 sm:h-8 w-auto object-contain mix-blend-multiply"
              referrerPolicy="no-referrer"
            />
          </button>

          <nav aria-label="Checkout progress" className="hidden sm:flex items-center gap-2 text-[11px]">
            <span className="font-semibold text-[#8B6F63]">1. Express Details</span>
            <ChevronRight className="w-3 h-3 text-[#3A2C26]/35" />
            <span className="font-semibold text-[#3A2C26]">2. Confirm &amp; Dispatch</span>
          </nav>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8B6F63]">
            <Lock className="w-3.5 h-3.5" />
            <span>1-Step Secure Checkout</span>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Order Summary Bar */}
      <div className="lg:hidden bg-[#EFE7DA]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="w-full px-4 sm:px-6 py-4 flex items-center justify-between text-xs font-semibold text-[#3A2C26] cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[#8B6F63]">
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
          <span className="text-sm font-semibold text-[#3A2C26] tabular-nums">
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
            <div className="bg-[#EFE7DA]/65 backdrop-blur-xl border border-[#D7C2A8]/50 p-4 sm:p-5 shadow-[0_14px_38px_rgba(58,44,38,0.05)] space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-[0.16em] text-[#3A2C26]/65">
                  Express Method
                </span>
                <span className="text-[#8B6F63] font-semibold">
                  All-Pakistan 2–4 Day Insured Courier
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {settings.codEnabled && (
                  <button
                    type="button"
                    onClick={() => handleExpressSelect('cod')}
                    className={`flex-1 min-w-[110px] py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#8B6F63] text-[#F9F7F3]'
                        : 'bg-[#3A2C26] text-[#F9F7F3] hover:bg-[#8B6F63]'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5 shrink-0" />
                    <span>Cash (COD)</span>
                  </button>
                )}
                {bankTransferAvailable && (
                  <button
                    type="button"
                    onClick={() => handleExpressSelect('bank_transfer')}
                    className={`flex-1 min-w-[120px] py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      paymentMethod === 'bank_transfer'
                        ? 'bg-[#8B6F63] text-[#F9F7F3]'
                        : 'bg-[#3A2C26] text-[#F9F7F3] hover:bg-[#8B6F63]'
                    }`}
                  >
                    <Landmark className="w-3.5 h-3.5 shrink-0" />
                    <span>Bank Transfer</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleExpressSelect('card')}
                  className={`flex-1 min-w-[100px] py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentMethod === 'card'
                      ? 'bg-[#8B6F63] text-[#F9F7F3]'
                      : 'bg-[#3A2C26] text-[#F9F7F3] hover:bg-[#8B6F63]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0" />
                  <span>Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExpressSelect('wallet')}
                  className={`flex-1 min-w-[100px] py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#8B6F63] text-[#F9F7F3]'
                      : 'bg-[#3A2C26] text-[#F9F7F3] hover:bg-[#8B6F63]'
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
                  className="text-base font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Shipping &amp; Contact Details
                </legend>
                <span className="text-[11px] text-[#3A2C26]/60">Fast 45-second checkout</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#3A2C26] mb-1">
                    Full Name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="checkout-name"
                    type="text"
                    value={customer.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    placeholder="e.g. Mahnoor Tariq"
                    className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#3A2C26] mb-1">
                    Email Address (Receipt &amp; Dispatch Updates)
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={customer.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
                  />
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-medium text-[#3A2C26] mb-1">
                  Complete Delivery Address (House / Street / Area)
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="House / Plot / Street / Sector / Area"
                  className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
                />
                {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-[#3A2C26] mb-1">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    list="avor-pk-cities"
                    value={customer.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="Karachi, Lahore, Islamabad..."
                    className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
                  />
                  <datalist id="avor-pk-cities">
                    {PAKISTAN_MAJOR_CITIES.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="checkout-country" className="block text-xs font-medium text-[#3A2C26] mb-1">
                    Country
                  </label>
                  <select
                    id="checkout-country"
                    value={customer.country}
                    onChange={(e) => handleFieldChange('country', e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all cursor-pointer"
                  >
                    {COUNTRY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.name}>
                        {opt.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#3A2C26]/75 mb-1">
                    Postal Code (Optional)
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={customer.postalCode}
                    onChange={(e) => handleFieldChange('postalCode', e.target.value)}
                    placeholder="Optional"
                    className="w-full px-4 py-3 text-sm bg-[#EFE7DA]/70 text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63] transition-all"
                  />
                </div>
              </div>
            </fieldset>

            {/* Compact Payment & Billing Confirmation */}
            <fieldset className="space-y-3">
              <legend
                className="text-base font-medium text-[#3A2C26] mb-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Payment Method
              </legend>

              <div className="space-y-2">
                {settings.codEnabled && (
                  <label
                    className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                      paymentMethod === 'cod'
                        ? 'bg-[#EFE7DA] border border-[#8B6F63]/40 shadow-[0_10px_28px_rgba(58,44,38,0.06)]'
                        : 'bg-[#EFE7DA]/45 hover:bg-[#EFE7DA]/80'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 accent-[#8B6F63]"
                    />
                    <div className="flex-1 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-semibold text-[#3A2C26] block">
                          Cash on Delivery (COD)
                        </span>
                        {paymentMethod === 'cod' && (
                          <span className="text-xs text-[#3A2C26]/65 block mt-0.5">
                            Pay cash directly to the rider upon inspecting parcel seal.
                          </span>
                        )}
                      </div>
                      <Truck className="w-4 h-4 text-[#8B6F63] shrink-0" />
                    </div>
                  </label>
                )}

                {bankTransferAvailable && settings.bankAccount && (
                  <label
                    className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                      paymentMethod === 'bank_transfer'
                        ? 'bg-[#EFE7DA] border border-[#8B6F63]/40 shadow-[0_10px_28px_rgba(58,44,38,0.06)]'
                        : 'bg-[#EFE7DA]/45 hover:bg-[#EFE7DA]/80'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank_transfer"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="mt-1 accent-[#8B6F63]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#3A2C26]">
                          Direct Bank Transfer (IBAN / Raast)
                        </span>
                        <Landmark className="w-4 h-4 text-[#8B6F63] shrink-0" />
                      </div>
                      {paymentMethod === 'bank_transfer' && (
                        <div className="mt-3 p-4 bg-white border border-[#D7C2A8] space-y-3 text-xs">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {settings.bankAccount.bankName && (
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-[#3A2C26]/55 block">
                                  Bank Name
                                </span>
                                <span className="font-semibold text-[#3A2C26]">
                                  {settings.bankAccount.bankName}
                                </span>
                              </div>
                            )}
                            {settings.bankAccount.accountTitle && (
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-[#3A2C26]/55 block">
                                  Account Title
                                </span>
                                <span className="font-semibold text-[#3A2C26]">
                                  {settings.bankAccount.accountTitle}
                                </span>
                              </div>
                            )}
                          </div>

                          {settings.bankAccount.accountNumber && (
                            <div className="flex items-center justify-between gap-2 bg-[#F9F7F3] px-3 py-2 border border-[#D7C2A8]/60">
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase tracking-wider text-[#3A2C26]/55 block">
                                  Account Number
                                </span>
                                <span className="font-mono font-semibold text-[#3A2C26] break-all">
                                  {settings.bankAccount.accountNumber}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleCopyBankValue(
                                    settings.bankAccount?.accountNumber || '',
                                    'account'
                                  );
                                }}
                                className="px-2.5 py-1 bg-[#3A2C26] text-[#F9F7F3] text-[10px] font-semibold inline-flex items-center gap-1 hover:bg-[#8B6F63] shrink-0 cursor-pointer"
                              >
                                {copiedBankField === 'account' ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copiedBankField === 'account' ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                          )}

                          {settings.bankAccount.iban && (
                            <div className="flex items-center justify-between gap-2 bg-[#F9F7F3] px-3 py-2 border border-[#D7C2A8]/60">
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase tracking-wider text-[#3A2C26]/55 block">
                                  IBAN (For IBFT / Raast)
                                </span>
                                <span className="font-mono font-semibold text-[#3A2C26] break-all">
                                  {settings.bankAccount.iban}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleCopyBankValue(settings.bankAccount?.iban || '', 'iban');
                                }}
                                className="px-2.5 py-1 bg-[#3A2C26] text-[#F9F7F3] text-[10px] font-semibold inline-flex items-center gap-1 hover:bg-[#8B6F63] shrink-0 cursor-pointer"
                              >
                                {copiedBankField === 'iban' ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copiedBankField === 'iban' ? 'Copied' : 'Copy'}</span>
                              </button>
                            </div>
                          )}

                          {settings.bankAccount.instructions && (
                            <p className="text-[#3A2C26]/70 leading-relaxed">
                              {settings.bankAccount.instructions}
                            </p>
                          )}

                          <div>
                            <label
                              htmlFor="checkout-payment-ref"
                              className="block text-[11px] font-medium text-[#3A2C26] mb-1"
                            >
                              Transaction Reference / Raast ID (Optional)
                            </label>
                            <input
                              id="checkout-payment-ref"
                              type="text"
                              value={paymentReference}
                              onChange={(e) => setPaymentReference(e.target.value)}
                              placeholder="e.g. RAAST-948201 or IBFT Slip Reference"
                              className="w-full px-3.5 py-2 text-xs bg-[#F9F7F3] text-[#3A2C26] placeholder:text-[#3A2C26]/45 border border-[#D7C2A8]/60 focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </label>
                )}

                <label
                  className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'bg-[#EFE7DA] border border-[#8B6F63]/40 shadow-[0_10px_28px_rgba(58,44,38,0.06)]'
                      : 'bg-[#EFE7DA]/45 hover:bg-[#EFE7DA]/80'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="mt-1 accent-[#8B6F63]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#3A2C26]">
                        Credit or Debit Card (Visa · Mastercard)
                      </span>
                      <CreditCard className="w-4 h-4 text-[#3A2C26]" />
                    </div>
                    {paymentMethod === 'card' && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                        <input
                          type="text"
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          aria-label="Card number"
                          className="sm:col-span-2 px-3.5 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none focus:shadow-[0_0_0_2px_#8B6F63]"
                        />
                        <input
                          type="text"
                          placeholder="MM / YY"
                          aria-label="Card expiry"
                          className="px-3.5 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none focus:shadow-[0_0_0_2px_#8B6F63]"
                        />
                        <input
                          type="text"
                          placeholder="CVV"
                          aria-label="Security code"
                          className="px-3.5 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none focus:shadow-[0_0_0_2px_#8B6F63]"
                        />
                      </div>
                    )}
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 cursor-pointer transition-all ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#EFE7DA] border border-[#8B6F63]/40 shadow-[0_10px_28px_rgba(58,44,38,0.06)]'
                      : 'bg-[#EFE7DA]/45 hover:bg-[#EFE7DA]/80'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="wallet"
                    checked={paymentMethod === 'wallet'}
                    onChange={() => setPaymentMethod('wallet')}
                    className="mt-1 accent-[#8B6F63]"
                  />
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-[#3A2C26] block">
                        Digital Wallet (SadaPay / NayaPay / JazzCash)
                      </span>
                      {paymentMethod === 'wallet' && (
                        <span className="text-xs text-[#3A2C26]/65 block mt-0.5">
                          Instant confirmation with zero processing surcharge.
                        </span>
                      )}
                    </div>
                    <Smartphone className="w-4 h-4 text-[#3A2C26] shrink-0" />
                  </div>
                </label>
              </div>

              {/* Clean Collapsed Billing Toggle */}
              <div className="pt-1">
                <label className="inline-flex items-center gap-2.5 text-xs text-[#3A2C26]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={billingSameAsShipping}
                    onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                    className="accent-[#8B6F63]"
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
                      className="w-full px-4 py-3 text-xs bg-[#EFE7DA]/70 text-[#3A2C26] focus:outline-none focus:bg-white focus:shadow-[0_0_0_2px_#8B6F63]"
                    />
                  </div>
                )}
              </div>
            </fieldset>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={submitting || items.length === 0}
                className="w-full py-4 px-6 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#8B6F63] disabled:bg-[#3A2C26]/30 transition-colors flex items-center justify-center gap-2 cursor-pointer"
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

              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-[#3A2C26]/65">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8B6F63]" />
                  <span>7-Day Complimentary Size Exchange</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#8B6F63]" />
                  <span>Same-Day Dispatch before 4:00 PM</span>
                </span>
              </div>
            </div>
          </form>

          {/* Right Sticky Frosted Liquid-Glass Summary Column */}
          <aside className="checkout-animate hidden lg:block lg:col-span-5 bg-[#F9F7F3]/92 backdrop-blur-2xl border border-[#D7C2A8]/55 p-7 xl:p-8 lg:sticky lg:top-20 shadow-[0_28px_72px_rgba(58,44,38,0.08)]">
            <h2
              className="text-base font-medium text-[#3A2C26] pb-4 mb-4 border-b border-[#D7C2A8]/45"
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
