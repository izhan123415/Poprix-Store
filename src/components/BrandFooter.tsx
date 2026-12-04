import { useState } from 'react';
import { Check, Globe, Instagram, Mail, ShoppingBag, X } from 'lucide-react';
import type {
  CountryCode,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreSettings,
} from '../types/store';
import { COUNTRY_OPTIONS, validateNewsletterEmail } from '../utils/commerce';

export type FooterTopicKey =
  | 'about'
  | 'contact'
  | 'faqs'
  | 'shipping'
  | 'returns'
  | 'privacy'
  | 'terms';

interface BrandFooterProps {
  settings: StoreSettings;
  countryCode: CountryCode;
  cartCount: number;
  onCountryChange: (code: CountryCode) => void;
  onSelectCategory: (cat: StoreCategoryFilter) => void;
  onSelectSubCategory: (sub: ProductSubCategory | 'All') => void;
  onOpenCart: () => void;
}

export function BrandFooter({
  settings,
  countryCode,
  cartCount,
  onCountryChange,
  onOpenCart,
}: BrandFooterProps) {
  const [activeTopic, setActiveTopic] = useState<FooterTopicKey | null>(null);
  const [footerEmail, setFooterEmail] = useState('');
  const [footerStatus, setFooterStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const supportAddress = settings.supportEmail || settings.ownerEmail || 'concierge@poprix.store';

  const topicDetails: Record<
    FooterTopicKey,
    { title: string; subtitle: string; body: string[] }
  > = {
    about: {
      title: 'About POPRIX',
      subtitle: 'Contemporary Architecture & Mill Craftsmanship',
      body: [
        'POPRIX is a contemporary fashion house focused on restrained silhouettes, heavyweight natural fabrics, and enduring neutral tones.',
        'Each release is crafted in small batches from 480 GSM combed cotton, 12-gauge Australian merino wool, and 13.5oz rope-dyed indigo denim.',
      ],
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'Client Concierge & Styling Assistance',
      body: [
        `Email our atelier concierge directly at ${supportAddress} for sizing advice, bespoke garment measurements, or order status inquiries.`,
        'Client support hours: Monday through Saturday, 10:00 AM – 7:00 PM PKT. Typical response time is under 4 business hours.',
      ],
    },
    faqs: {
      title: 'Frequently Asked Questions',
      subtitle: 'Sizing, Care & Currency Information',
      body: [
        'Fit & Sizing: Relaxed and boxy pieces are tailored for clean drape; take your true size for the intended silhouette or size down for a closer fit.',
        'International Pricing: Use the country selector in the header or footer to switch live between PKR, USD, GBP, AED, SAR, and CAD.',
      ],
    },
    shipping: {
      title: 'Shipping Information',
      subtitle: 'Domestic Express & International Dispatch',
      body: [
        'Prepaid and Cash on Delivery orders confirmed before 4:00 PM dispatch the same business day via tracked express courier.',
        'Estimated transit is 2–4 working days domestically and 4–7 business days for international destinations.',
      ],
    },
    returns: {
      title: 'Returns & Exchanges',
      subtitle: '7-Day Unworn Exchange Guarantee',
      body: [
        'Unworn garments with original tags and packaging intact qualify for a complimentary size exchange or store credit within 7 days of delivery.',
        `To initiate an exchange, contact ${supportAddress} with your POPRIX order number.`,
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Client Data & Confidentiality',
      body: [
        'POPRIX collects only the contact, shipping, and billing information required to fulfill your orders and share requested collection updates.',
        'We never sell, rent, or distribute client contact details to third-party marketing lists.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Atelier Purchases & Promotions',
      body: [
        'All prices update automatically by selected destination currency and exclude local import duties where applicable outside domestic regions.',
        'Promotional codes apply to full-price eligible garments at checkout and cannot be combined unless specified.',
      ],
    },
  };

  const handleFooterNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateNewsletterEmail(footerEmail)) {
      setFooterStatus({ type: 'error', message: 'Enter a valid email address.' });
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: footerEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFooterStatus({ type: 'error', message: data.error || 'Could not subscribe.' });
        return;
      }
      setFooterEmail('');
      setFooterStatus({ type: 'success', message: 'Subscribed to POPRIX updates.' });
    } catch {
      setFooterStatus({ type: 'error', message: 'Network error. Please try again.' });
    }
  };

  const activeContent = activeTopic ? topicDetails[activeTopic] : null;

  return (
    <footer className="bg-[#22231F] text-[#F7F5F0] relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Summary & Socials */}
        <div className="lg:col-span-4 space-y-5">
          <div className="h-11 w-40 -ml-1 overflow-hidden">
            <img
              src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
              alt="POPRIX"
              style={{ filter: 'url(#poprix-alpha-knockout) brightness(0) invert(1)' }}
              className="w-full h-full object-contain scale-[1.24] origin-left"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-xs text-[#F7F5F0]/70 max-w-sm leading-relaxed">
            Contemporary fashion crafted in mineral neutrals, heavyweight combed cotton, merino
            knitwear, and rope-dyed indigo denim.
          </p>
          <div className="flex items-center gap-4 pt-1">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="POPRIX on Instagram"
              className="inline-flex items-center gap-2 text-xs text-[#F7F5F0]/80 hover:text-[#A58B65] transition-colors"
            >
              <Instagram className="w-4 h-4" strokeWidth={1.65} />
              <span>@poprix.atelier</span>
            </a>
            <a
              href={`mailto:${supportAddress}`}
              aria-label="Email POPRIX Concierge"
              className="inline-flex items-center gap-1.5 text-xs text-[#F7F5F0]/80 hover:text-[#A58B65] transition-colors"
            >
              <Mail className="w-4 h-4" strokeWidth={1.65} />
              <span>Email</span>
            </a>
          </div>
        </div>

        {/* House & Client Care */}
        <div className="lg:col-span-2 space-y-2.5 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A58B65] mb-3.5">
            The House
          </p>
          <button
            type="button"
            onClick={() => setActiveTopic('about')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('contact')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('faqs')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('shipping')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            Shipping Information
          </button>
        </div>

        {/* Policies & Legal */}
        <div className="lg:col-span-2 space-y-2.5 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A58B65] mb-3.5">
            Client Policies
          </p>
          <button
            type="button"
            onClick={() => setActiveTopic('returns')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            Returns &amp; Exchanges
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('privacy')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('terms')}
            className="block text-[#F7F5F0]/75 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
        </div>

        {/* Footer Newsletter */}
        <div className="lg:col-span-4 space-y-3 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A58B65]">
            Newsletter
          </p>
          <p className="text-[#F7F5F0]/70 leading-relaxed">
            Discover new collections, private atelier previews, and seasonal releases.
          </p>
          <form onSubmit={handleFooterNewsletter} className="flex gap-2 pt-1">
            <input
              type="email"
              value={footerEmail}
              onChange={(e) => setFooterEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Footer newsletter email"
              className="flex-1 min-w-0 px-3.5 py-2.5 text-xs bg-[#252720] border border-[#E6E0D6]/20 text-[#F7F5F0] placeholder:text-[#F7F5F0]/45 focus:outline-none focus:border-[#A58B65]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#F7F5F0] text-[#252720] text-xs font-semibold uppercase tracking-wider hover:bg-[#FFFFFF] transition-colors cursor-pointer shrink-0"
            >
              Subscribe
            </button>
          </form>
          {footerStatus.type !== 'idle' && (
            <p
              className={`text-[11px] flex items-center gap-1.5 ${
                footerStatus.type === 'success' ? 'text-[#A58B65]' : 'text-red-300'
              }`}
            >
              {footerStatus.type === 'success' && <Check className="w-3 h-3" />}
              <span>{footerStatus.message}</span>
            </p>
          )}
        </div>
      </div>

      {/* Subtle Divider + Currency + Copyright */}
      <div className="border-t border-[#E6E0D6]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#F7F5F0]/65">
          <p>&copy; {new Date().getFullYear()} POPRIX. All Rights Reserved.</p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 border border-[#E6E0D6]/20 bg-[#252720] px-3 py-1.5 text-[#F7F5F0]">
              <Globe className="w-3.5 h-3.5 text-[#A58B65] shrink-0" />
              <select
                aria-label="Footer country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-[#252720] text-[#F7F5F0] text-xs font-medium focus:outline-none cursor-pointer"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="bg-[#252720] text-[#F7F5F0]">
                    {opt.name} ({opt.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F7F5F0] text-[#252720] font-semibold text-xs hover:bg-[#FFFFFF] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Gradient Signature Wordmark */}
      <div className="w-full overflow-hidden pt-2 pb-1 select-none pointer-events-none">
        <p
          aria-hidden="true"
          className="text-center font-bold uppercase tracking-[-0.04em] leading-[0.82] text-[20vw] sm:text-[18vw] bg-gradient-to-b from-[#F7F5F0]/22 via-[#F7F5F0]/8 to-transparent bg-clip-text text-transparent"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {settings.storeName || 'POPRIX'}
        </p>
      </div>

      {/* Footer Information / Policy Modal */}
      {activeContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeContent.title}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#F7F5F0] text-[#252720] border border-[#E6E0D6] max-w-lg w-full p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#E6E0D6]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A58B65] mb-1">
                  POPRIX ATELIER
                </p>
                <h3
                  className="text-2xl font-medium text-[#252720]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeContent.title}
                </h3>
                <p className="text-xs text-[#77736C] mt-0.5">{activeContent.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                aria-label="Close information dialog"
                className="p-1.5 text-[#77736C] hover:text-[#252720] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#77736C] leading-relaxed mb-6">
              {activeContent.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveTopic(null)}
              className="w-full py-3 bg-[#252720] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#22231F] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
