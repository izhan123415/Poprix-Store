import { Globe, ShoppingBag } from 'lucide-react';
import type {
  CountryCode,
  ProductCategory,
  ProductSubCategory,
  StoreSettings,
} from '../types/store';
import { COUNTRY_OPTIONS } from '../utils/commerce';

interface BrandFooterProps {
  settings: StoreSettings;
  countryCode: CountryCode;
  cartCount: number;
  onCountryChange: (code: CountryCode) => void;
  onSelectCategory: (cat: ProductCategory | 'All') => void;
  onSelectSubCategory: (sub: ProductSubCategory | 'All') => void;
  onOpenCart: () => void;
}

export function BrandFooter({
  settings,
  countryCode,
  cartCount,
  onCountryChange,
  onSelectCategory,
  onSelectSubCategory,
  onOpenCart,
}: BrandFooterProps) {
  return (
    <footer className="bg-[#100B09] text-white relative overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="h-12 w-44 -ml-1 overflow-hidden mb-4">
            <img
              src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
              alt="POPRIX"
              style={{ filter: 'url(#poprix-alpha-knockout) brightness(0) invert(1)' }}
              className="w-full h-full object-contain scale-[1.22] origin-center"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-xs text-white/65 max-w-sm leading-relaxed">
            Contemporary high-street essentials, rope-dyed indigo denim, studio footwear, and
            tailored outerwear cut in smoked walnut and neutral earth palettes.
          </p>
        </div>

        <div className="lg:col-span-2 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white mb-3">
            Shopping Guide
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('Men')}
            className="block text-white/70 hover:text-white cursor-pointer"
          >
            Men Collection
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('Women')}
            className="block text-white/70 hover:text-white cursor-pointer"
          >
            Women Collection
          </button>
          <button
            type="button"
            onClick={() => onSelectSubCategory('Denim')}
            className="block text-white/70 hover:text-white cursor-pointer"
          >
            New Denim Drop
          </button>
          <button
            type="button"
            onClick={() => onSelectSubCategory('Footwear')}
            className="block text-white/70 hover:text-white cursor-pointer"
          >
            Footwear Capsule
          </button>
        </div>

        <div className="lg:col-span-3 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white mb-3">
            Fabric &amp; Fit Promise
          </p>
          <p className="text-white/70">480 GSM Enzyme-Washed Fleece</p>
          <p className="text-white/70">13.5oz Rope-Dyed Indigo Denim</p>
          <p className="text-white/70">12-Gauge Extra-Fine Merino Knit</p>
          <p className="text-white/70">Burnished Leather &amp; Matte Hardware</p>
        </div>

        <div className="lg:col-span-3 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white mb-3">Client Care</p>
          <p className="text-white/75">
            Concierge:{' '}
            <a
              href={`mailto:${settings.supportEmail || settings.ownerEmail}`}
              className="text-white underline underline-offset-2"
            >
              {settings.supportEmail || settings.ownerEmail}
            </a>
          </p>
          <p className="text-white/65">Express Courier &amp; Cash on Delivery</p>
          <p className="text-white/60">7-Day Hassle-Free Size Exchanges</p>
        </div>
      </div>

      {/* Footer Bottom Controls: Copyright + Country Switcher + Bag */}
      <div className="border-t border-white/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/65">
          <p>@ Copyrights Reserved by POPRIX</p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 border border-white/25 bg-[#18110E] px-3 py-1.5 text-white">
              <Globe className="w-3.5 h-3.5 text-white/75 shrink-0" />
              <select
                aria-label="Footer country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-[#18110E] text-white text-xs font-medium focus:outline-none cursor-pointer"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="bg-[#18110E] text-white">
                    {opt.name} ({opt.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FAF7F2] text-[#1D1511] font-semibold text-xs hover:bg-white transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Giant Gradient Brand Wordmark */}
      <div className="w-full overflow-hidden pt-2 pb-1 select-none pointer-events-none">
        <p
          aria-hidden="true"
          className="text-center font-bold uppercase tracking-[-0.04em] leading-[0.82] text-[20vw] sm:text-[18vw] bg-gradient-to-b from-white/30 via-white/12 to-transparent bg-clip-text text-transparent"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {settings.storeName || 'POPRIX'}
        </p>
      </div>
    </footer>
  );
}
