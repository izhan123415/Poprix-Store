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
      className="fixed inset-0 z-50 flex justify-end bg-[#3A2C26]/50 backdrop-blur-xs"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-[#F9F7F3] h-full flex flex-col shadow-[0_28px_80px_rgba(58,44,38,0.28)]">
        <div className="px-6 py-4 bg-[#3A2C26] text-[#F9F7F3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#D9A7A7]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-[#F9F7F3]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Client Preferences &amp; Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client drawer"
            className="p-1.5 text-[#F9F7F3]/75 hover:text-[#D9A7A7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 bg-[#F9F7F3]">
          {/* Country & Currency Selector */}
          <div className="bg-[#D7C2A8]/25 border border-[#D7C2A8]/50 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A2C26]">
              <Globe className="w-4 h-4 text-[#8B6F63]" />
              <span>Shipping Destination &amp; Currency</span>
            </div>
            <p className="text-xs text-[#3A2C26]/70 leading-relaxed">
              Currently browsing in{' '}
              <strong className="text-[#3A2C26]">
                {activeCountry.name} ({activeCountry.currencyCode})
              </strong>
              . Prices update automatically across the catalog and bag.
            </p>
            <select
              aria-label="Account country and currency selector"
              value={countryCode}
              onChange={(e) => onCountryChange(e.target.value as CountryCode)}
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-[#D7C2A8]/60 text-[#3A2C26] focus:outline-none focus:ring-2 focus:ring-[#8B6F63]/40 cursor-pointer"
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
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#3A2C26] mb-3">
              <Package className="w-4 h-4 text-[#8B6F63]" />
              <span>Your Recent Orders ({recentOrders.length})</span>
            </div>
            {recentOrders.length === 0 ? (
              <div className="p-5 text-center bg-white border border-[#D7C2A8]/45">
                <p className="text-xs font-medium text-[#3A2C26] mb-1">
                  No orders placed in this session yet
                </p>
                <p className="text-[11px] text-[#3A2C26]/65">
                  Completed orders automatically appear here with instant dispatch tracking numbers.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.orderNumber}
                    className="p-4 bg-white border border-[#D7C2A8]/45 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-mono font-semibold text-[#3A2C26]">
                        {ord.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#3A2C26]/65 mt-0.5">
                        {ord.itemCount} {ord.itemCount === 1 ? 'item' : 'items'} ·{' '}
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#3A2C26] tabular-nums">
                        {formatDisplayPrice(
                          ord.totalInStoreCurrency,
                          settings.currencyCode,
                          countryCode
                        )}
                      </p>
                      <p className="text-[11px] font-medium text-[#8B6F63] capitalize mt-0.5">
                        {ord.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Care & Concierge */}
          <div className="bg-[#D7C2A8]/20 border border-[#D7C2A8]/45 p-5 space-y-3 text-xs text-[#3A2C26]/75">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#8B6F63] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#3A2C26]">AVOR Client Guarantee:</strong> Cash on Delivery
                &amp; Express Courier with 7-day unworn exchange protection.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#8B6F63] shrink-0 mt-0.5" />
              <p>
                Need sizing or unstitched fabric assistance? Reach our atelier team at{' '}
                <a
                  href={`mailto:${settings.supportEmail || settings.ownerEmail}`}
                  className="text-[#8B6F63] font-semibold underline underline-offset-2"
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
