import { useState } from 'react';
import { Check, Globe, Instagram, Mail, ShoppingBag, X } from 'lucide-react';
import type {
  CountryCode,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreSettings,
} from '../types/store';
import { COUNTRY_OPTIONS, validateNewsletterEmail } from '../utils/commerce';

export type FooterTopicKey = 'about' | 'contact' | 'shipping' | 'returns' | 'privacy' | 'terms';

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
  onSelectCategory,
  onOpenCart,
}: BrandFooterProps) {
  const [activeTopic, setActiveTopic] = useState<FooterTopicKey | null>(null);
  const [footerEmail, setFooterEmail] = useState('');
  const [footerStatus, setFooterStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    orderNumber: '',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const supportAddress = settings.supportEmail || settings.ownerEmail || 'avorclo252@gmail.com';

  const topicDetails: Record<
    FooterTopicKey,
    { title: string; subtitle: string; body: string[] }
  > = {
    about: {
      title: "AVOR Women's Fashion",
      subtitle: 'Stitched Pret & Unstitched 3-Piece Suits',
      body: [
        "AVOR Women's Fashion brings together ready-to-wear Stitched Pret, Festive Formals, and Embroidered 3-Piece Unstitched suites across Pakistan.",
      ],
    },
    contact: {
      title: 'Contact Us',
      subtitle: 'Order & Sizing Support',
      body: [
        `Email us at ${supportAddress} for order updates, stitched sizing help, or unstitched inquiries.`,
      ],
    },
    shipping: {
      title: 'Shipping Information',
      subtitle: 'All-Pakistan Delivery',
      body: [
        'We deliver nationwide across Pakistan in 2–4 working days via Cash on Delivery (COD) and Direct Bank Transfer (IBAN / Raast).',
      ],
    },
    returns: {
      title: 'Returns & Exchanges',
      subtitle: '7-Day Exchange',
      body: [
        `Unworn stitched suits and unopened unstitched boxes qualify for a size exchange within 7 days. Contact ${supportAddress} with your order number.`,
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Client Privacy',
      body: [
        'We collect only the contact and shipping details needed to deliver your order and never share your information with third parties.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Store Terms',
      body: [
        'Prices update automatically based on your selected currency. Promotional codes apply to eligible items at checkout.',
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
      setFooterStatus({ type: 'success', message: 'Subscribed.' });
    } catch {
      setFooterStatus({ type: 'error', message: 'Network error. Please try again.' });
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactFeedback({ type: 'idle', message: '' });
    if (contactForm.name.trim().length < 2) {
      setContactFeedback({ type: 'error', message: 'Please enter your name.' });
      return;
    }
    if (!validateNewsletterEmail(contactForm.email)) {
      setContactFeedback({ type: 'error', message: 'Enter a valid email address.' });
      return;
    }
    if (contactForm.message.trim().length < 5) {
      setContactFeedback({ type: 'error', message: 'Please enter your message.' });
      return;
    }

    try {
      setContactSubmitting(true);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = (await res.json()) as { error?: string; routedTo?: string };
      if (!res.ok) {
        setContactFeedback({ type: 'error', message: data.error || 'Could not send message.' });
        return;
      }
      setContactForm({ name: '', email: '', orderNumber: '', message: '' });
      setContactFeedback({
        type: 'success',
        message: `Sent to ${data.routedTo || supportAddress}.`,
      });
    } catch {
      setContactFeedback({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setContactSubmitting(false);
    }
  };

  const activeContent = activeTopic ? topicDetails[activeTopic] : null;

  return (
    <footer className="bg-[#1E1613] text-[#F9F7F3] overflow-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-10 pt-12 pb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
        {/* Brand */}
        <div className="lg:col-span-4 space-y-4">
          <div className="inline-flex items-center bg-white px-3.5 py-2">
            <img
              src="/assets/aistudio/Avor_56463e8d.png"
              alt="AVOR Women's Fashion"
              className="h-9 w-auto object-contain mix-blend-multiply"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href="https://www.instagram.com/avorclo.store"
              target="_blank"
              rel="noreferrer"
              aria-label="AVOR on Instagram"
              className="inline-flex items-center gap-1.5 text-[#F9F7F3]/80 hover:text-[#D9A7A7] transition-colors"
            >
              <Instagram className="w-4 h-4" strokeWidth={1.5} />
              <span>@avorclo.store</span>
            </a>
            <a
              href={`mailto:${supportAddress}`}
              aria-label="Email AVOR"
              className="inline-flex items-center gap-1.5 text-[#F9F7F3]/80 hover:text-[#D9A7A7] transition-colors"
            >
              <Mail className="w-4 h-4" strokeWidth={1.5} />
              <span>{supportAddress}</span>
            </a>
          </div>
        </div>

        {/* Shop Links */}
        <div className="lg:col-span-2 space-y-2 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D7C2A8] mb-3">
            Shop
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('New Arrivals')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('Stitched')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Stitched
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('Unstitched')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Unstitched
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('Sale')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Sale
          </button>
        </div>

        {/* Policies */}
        <div className="lg:col-span-2 space-y-2 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D7C2A8] mb-3">
            Information
          </p>
          <button
            type="button"
            onClick={() => setActiveTopic('contact')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('shipping')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Shipping
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('returns')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Returns &amp; Exchanges
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('privacy')}
            className="block text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
        </div>

        {/* Minimal Newsletter */}
        <div className="lg:col-span-4 space-y-3 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D7C2A8]">
            Newsletter
          </p>
          <form onSubmit={handleFooterNewsletter} className="flex gap-2">
            <input
              type="email"
              value={footerEmail}
              onChange={(e) => setFooterEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Footer newsletter email"
              className="flex-1 min-w-0 px-4 py-2.5 text-xs bg-[#F9F7F3]/12 text-[#F9F7F3] placeholder:text-[#F9F7F3]/50 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#F9F7F3] text-[#1E1613] text-xs font-semibold uppercase tracking-wider hover:bg-[#D9A7A7] transition-colors cursor-pointer shrink-0"
            >
              Join
            </button>
          </form>
          {footerStatus.type !== 'idle' && (
            <p
              className={`text-[11px] flex items-center gap-1.5 ${
                footerStatus.type === 'success' ? 'text-[#D9A7A7]' : 'text-red-300'
              }`}
            >
              {footerStatus.type === 'success' && <Check className="w-3 h-3" />}
              <span>{footerStatus.message}</span>
            </p>
          )}
        </div>
      </div>

      {/* Bottom Legal & Currency Row */}
      <div className="w-full px-4 sm:px-6 lg:px-10 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-[#F9F7F3]/65">
        <p>&copy; {new Date().getFullYear()} {settings.storeName || 'AVOR'} Women&apos;s Fashion</p>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center gap-1.5 text-[#F9F7F3]">
            <Globe className="w-3.5 h-3.5 text-[#D9A7A7] shrink-0" strokeWidth={1.5} />
            <select
              aria-label="Footer country and currency selector"
              value={countryCode}
              onChange={(e) => onCountryChange(e.target.value as CountryCode)}
              className="bg-transparent text-[#F9F7F3] text-xs font-medium focus:outline-none cursor-pointer"
            >
              {COUNTRY_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#1E1613] text-[#F9F7F3]">
                  {opt.name} ({opt.currencyCode})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 text-[#F9F7F3] hover:text-[#D9A7A7] text-xs font-medium transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Information / Contact Modal */}
      {activeContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeContent.title}
          className="fixed inset-0 z-50 bg-[#1E1613]/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-[#F9F7F3] text-[#3A2C26] max-w-lg w-full p-7 sm:p-8 shadow-[0_32px_90px_rgba(30,22,19,0.35)]">
            <div className="flex items-start justify-between gap-4 pb-4 mb-4">
              <div>
                <h3
                  className="text-2xl font-medium text-[#3A2C26]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeContent.title}
                </h3>
                <p className="text-xs text-[#8B6F63] mt-0.5">{activeContent.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                aria-label="Close information dialog"
                className="p-1.5 text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#3A2C26]/80 leading-relaxed mb-6">
              {activeContent.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {activeTopic === 'contact' && (
              <form onSubmit={handleContactSubmit} className="space-y-3 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                    aria-label="Contact full name"
                    className="w-full px-3 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none"
                  />
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="Your email address"
                    aria-label="Contact email address"
                    className="w-full px-3 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={contactForm.orderNumber}
                  onChange={(e) => setContactForm((p) => ({ ...p, orderNumber: e.target.value }))}
                  placeholder="Order number (optional)"
                  aria-label="Contact order reference"
                  className="w-full px-3 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Your message..."
                  aria-label="Contact message"
                  className="w-full px-3 py-2.5 text-xs bg-white text-[#3A2C26] focus:outline-none"
                />
                {contactFeedback.type !== 'idle' && (
                  <p
                    className={`text-xs font-medium ${
                      contactFeedback.type === 'success' ? 'text-[#8B6F63]' : 'text-red-700'
                    }`}
                  >
                    {contactFeedback.message}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="w-full py-3 bg-[#8B6F63] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2C26] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {contactSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setActiveTopic(null)}
              className="w-full py-3 bg-[#3A2C26] text-[#F9F7F3] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#8B6F63] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
