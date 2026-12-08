import { Globe, Mail, Package, ShieldCheck, User, X } from 'lucide-react';
import type { CountryCode, StoreSettings } from '../types/store';
import { COUNTRY_OPTIONS, formatDisplayPrice } from '../utils/commerce';

export interface CustomerOrderRecord {
  orderNumber: string;
  createdAt: string;
  totalInStoreCurrency: number;
  status: string;
  itemCount: number;
}

interface CustomerAccountDrawerProps {
  open: boolean;
  settings: StoreSettings;
  countryCode: CountryCode;
  recentOrders: CustomerOrderRecord[];
  onCountryChange: (code: CountryCode) => void;
  onClose: () => void;
}

export function CustomerAccountDrawer({
  open,
  settings,
  countryCode,
  recentOrders,
  onCountryChange,
  onClose,
}: CustomerAccountDrawerProps) {
  if (!open) return null;

  const activeCountry =
    COUNTRY_OPTIONS.find((c) => c.code === countryCode) || COUNTRY_OPTIONS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Client Account & Region"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-white/88 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/82 h-full flex flex-col shadow-[0_28px_80px_rgba(0,0,0,0.28)]">
        <div className="px-6 py-4 bg-black text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#104934]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Client Preferences &amp; Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client drawer"
            className="p-1.5 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-white">
          {/* Country & Currency Selector */}
          <div className="bg-[#104934]/[0.05] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black">
              <Globe className="w-4 h-4 text-[#104934]" />
              <span>Shipping Destination &amp; Currency</span>
            </div>
            <p className="text-xs text-black/65 leading-relaxed">
              Currently browsing in{' '}
              <strong className="text-black">
                {activeCountry.name} ({activeCountry.currencyCode})
              </strong>
              . Prices update automatically across the catalog and bag.
            </p>
            <select
              aria-label="Account country and currency selector"
              value={countryCode}
              onChange={(e) => onCountryChange(e.target.value as CountryCode)}
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white text-black shadow-[0_4px_16px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-[#104934]/40 cursor-pointer"
            >
              {COUNTRY_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.name} — {opt.currencyCode} ({opt.currencySymbol.trim()})
                </option>
              ))}
            </select>
          </div>

          {/* Recent Customer Orders */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black mb-3">
              <Package className="w-4 h-4 text-[#104934]" />
              <span>Your Recent Orders ({recentOrders.length})</span>
            </div>
            {recentOrders.length === 0 ? (
              <div className="p-5 text-center bg-[#104934]/[0.04]">
                <p className="text-xs font-medium text-black mb-1">
                  No orders placed in this session yet
                </p>
                <p className="text-[11px] text-black/60">
                  Completed orders automatically appear here with instant dispatch tracking numbers.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.orderNumber}
                    className="p-4 bg-white shadow-[0_6px_24px_rgba(0,0,0,0.05)] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-mono font-semibold text-black">
                        {ord.orderNumber}
                      </p>
                      <p className="text-[11px] text-black/60 mt-0.5">
                        {ord.itemCount} {ord.itemCount === 1 ? 'item' : 'items'} ·{' '}
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-black tabular-nums">
                        {formatDisplayPrice(
                          ord.totalInStoreCurrency,
                          settings.currencyCode,
                          countryCode
                        )}
                      </p>
                      <p className="text-[11px] font-medium text-[#104934] capitalize mt-0.5">
                        {ord.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Care & Concierge */}
          <div className="bg-[#104934]/[0.04] p-5 space-y-3 text-xs text-black/65">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#104934] shrink-0 mt-0.5" />
              <p>
                <strong className="text-black">AVOR Client Guarantee:</strong> Cash on Delivery
                &amp; Express Courier with 7-day unworn exchange protection.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#104934] shrink-0 mt-0.5" />
              <p>
                Need sizing or order assistance? Reach our atelier team at{' '}
                <a
                  href={`mailto:${settings.supportEmail || settings.ownerEmail}`}
                  className="text-[#104934] font-semibold underline underline-offset-2"
                >
                  {settings.supportEmail || settings.ownerEmail}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
