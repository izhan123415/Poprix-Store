import { useEffect, useRef, useState } from 'react';
import { Check, Globe, Instagram, Mail, ShoppingBag, X } from 'lucide-react';
import gsap from 'gsap';
import { revealOnScroll } from '../utils/gsapAnimations';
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
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!footerRef.current) return;
    const ctx = gsap.context(() => {
      revealOnScroll('.avor-footer-col', footerRef.current, { y: 20, stagger: 0.08, start: 'top 90%' });
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const supportAddress = settings.supportEmail || settings.ownerEmail || 'avorclo252@gmail.com';

  const topicDetails: Record<
    FooterTopicKey,
    { title: string; subtitle: string; body: string[] }
  > = {
    about: {
      title: 'About AVOR',
      subtitle: 'Contemporary Architecture & Mill Craftsmanship',
      body: [
        'AVOR is a contemporary fashion house focused on restrained silhouettes, heavyweight natural fabrics, and enduring neutral tones.',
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
      subtitle: 'All-Pakistan Express COD & International Dispatch',
      body: [
        'We deliver across all of Pakistan (150+ cities across Sindh, Punjab, KPK, Balochistan, Islamabad, AJK & Gilgit-Baltistan) including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot & Hyderabad.',
        'Prepaid and Cash on Delivery orders confirmed before 4:00 PM PKT dispatch the same business day via tracked courier. Estimated transit is 2–4 working days nationwide and 4–7 business days internationally.',
      ],
    },
    returns: {
      title: 'Returns & Exchanges',
      subtitle: '7-Day Unworn Exchange Guarantee',
      body: [
        'Unworn garments with original tags and packaging intact qualify for a complimentary size exchange or store credit within 7 days of delivery.',
        `To initiate an exchange, contact ${supportAddress} with your AVOR order number.`,
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Client Data & Confidentiality',
      body: [
        'AVOR collects only the contact, shipping, and billing information required to fulfill your orders and share requested collection updates.',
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
      setFooterStatus({ type: 'success', message: 'Subscribed to AVOR updates.' });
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
      setContactFeedback({ type: 'error', message: 'Enter a valid email address for our reply.' });
      return;
    }
    if (contactForm.message.trim().length < 5) {
      setContactFeedback({ type: 'error', message: 'Please share your question or inquiry.' });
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
        setContactFeedback({ type: 'error', message: data.error || 'Could not send inquiry.' });
        return;
      }
      setContactForm({ name: '', email: '', orderNumber: '', message: '' });
      setContactFeedback({
        type: 'success',
        message: `Thank you! Your inquiry was sent to ${data.routedTo || supportAddress}.`,
      });
    } catch {
      setContactFeedback({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setContactSubmitting(false);
    }
  };

  const activeContent = activeTopic ? topicDetails[activeTopic] : null;

  return (
    <footer ref={footerRef} className="bg-black text-white relative overflow-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-18 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Summary & Socials */}
        <div className="avor-footer-col lg:col-span-4 space-y-5">
          <div className="flex items-center">
            <img
              src="/assets/aistudio/Avore_f9baab46.png"
              alt="AVOR"
              style={{ filter: 'url(#avor-alpha-knockout) brightness(0) invert(1)' }}
              className="h-5 sm:h-6 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-xs text-white/70 max-w-sm leading-relaxed">
            Contemporary fashion crafted in heavyweight combed cotton, merino
            knitwear, and rope-dyed indigo denim.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="AVOR on Instagram"
              className="inline-flex items-center gap-2 text-xs text-white/80 hover:text-[#104934] transition-colors"
            >
              <Instagram className="w-4 h-4" strokeWidth={1.65} />
              <span>@avor.atelier</span>
            </a>
            <a
              href={`mailto:${supportAddress}`}
              aria-label="Email AVOR Concierge"
              className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-[#104934] transition-colors"
            >
              <Mail className="w-4 h-4" strokeWidth={1.65} />
              <span>{supportAddress}</span>
            </a>
          </div>
        </div>

        {/* House & Client Care */}
        <div className="avor-footer-col lg:col-span-2 space-y-2.5 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#104934] mb-3.5">
            The House
          </p>
          <button
            type="button"
            onClick={() => setActiveTopic('about')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('contact')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            Contact Us
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('faqs')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            FAQs
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('shipping')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            Shipping Information
          </button>
        </div>

        {/* Policies & Legal */}
        <div className="avor-footer-col lg:col-span-2 space-y-2.5 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#104934] mb-3.5">
            Client Policies
          </p>
          <button
            type="button"
            onClick={() => setActiveTopic('returns')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            Returns &amp; Exchanges
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('privacy')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTopic('terms')}
            className="block text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
        </div>

        {/* Footer Newsletter */}
        <div className="avor-footer-col lg:col-span-4 space-y-3 text-xs">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#104934]">
            Newsletter
          </p>
          <p className="text-white/70 leading-relaxed">
            Discover new collections, private atelier previews, and seasonal releases.
          </p>
          <form onSubmit={handleFooterNewsletter} className="flex gap-2 pt-1">
            <input
              type="email"
              value={footerEmail}
              onChange={(e) => setFooterEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Footer newsletter email"
              className="flex-1 min-w-0 px-4 py-3 text-xs bg-white/10 text-white placeholder:text-white/45 focus:outline-none focus:bg-white/15 transition-colors"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-white text-black text-xs font-semibold uppercase tracking-wider hover:bg-[#104934] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              Subscribe
            </button>
          </form>
          {footerStatus.type !== 'idle' && (
            <p
              className={`text-[11px] flex items-center gap-1.5 ${
                footerStatus.type === 'success' ? 'text-[#104934]' : 'text-red-300'
              }`}
            >
              {footerStatus.type === 'success' && <Check className="w-3 h-3" />}
              <span>{footerStatus.message}</span>
            </p>
          )}
        </div>
      </div>

      {/* Jet Black Bottom Bar (Zero Borders) */}
      <div className="bg-black shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/65">
          <p>&copy; {new Date().getFullYear()} {settings.storeName || 'AVOR'}. All Rights Reserved.</p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-2 text-white">
              <Globe className="w-3.5 h-3.5 text-[#104934] shrink-0" />
              <select
                aria-label="Footer country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-white text-xs font-medium focus:outline-none cursor-pointer"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="bg-black text-white">
                    {opt.name} ({opt.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-black font-semibold text-xs hover:bg-[#104934] hover:text-white transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Borderless Footer Information / Policy Modal */}
      {activeContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeContent.title}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white/88 backdrop-blur-2xl text-black max-w-lg w-full p-7 sm:p-9 shadow-[0_32px_90px_rgba(0,0,0,0.35)]">
            <div className="flex items-start justify-between gap-4 pb-4 mb-5">
              <div>
                <h3
                  className="text-2xl font-medium text-black"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {activeContent.title}
                </h3>
                <p className="text-xs text-black/60 mt-0.5">{activeContent.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopic(null)}
                aria-label="Close information dialog"
                className="p-1.5 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-black/75 leading-relaxed mb-6">
              {activeContent.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {activeTopic === 'contact' && (
              <form onSubmit={handleContactSubmit} className="space-y-3 mb-6 bg-black/[0.03] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#104934]">
                  Send Concierge Email ({supportAddress})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Your full name"
                    aria-label="Contact full name"
                    className="w-full px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]"
                  />
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="Your email address"
                    aria-label="Contact email address"
                    className="w-full px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]"
                  />
                </div>
                <input
                  type="text"
                  value={contactForm.orderNumber}
                  onChange={(e) => setContactForm((p) => ({ ...p, orderNumber: e.target.value }))}
                  placeholder="Order number (optional, e.g. AVR-1042)"
                  aria-label="Contact order reference"
                  className="w-full px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]"
                />
                <textarea
                  rows={3}
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Sizing question, delivery request, or styling note..."
                  aria-label="Contact message"
                  className="w-full px-3 py-2.5 text-xs bg-white text-black focus:outline-none focus:ring-2 focus:ring-[#104934]"
                />
                {contactFeedback.type !== 'idle' && (
                  <p
                    className={`text-xs font-medium ${
                      contactFeedback.type === 'success' ? 'text-[#104934]' : 'text-red-600'
                    }`}
                  >
                    {contactFeedback.message}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={contactSubmitting}
                  className="w-full py-3 bg-[#104934] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-black disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {contactSubmitting ? 'Sending Inquiry...' : 'Send Email to Concierge'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setActiveTopic(null)}
              className="w-full py-3.5 bg-black text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#104934] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
