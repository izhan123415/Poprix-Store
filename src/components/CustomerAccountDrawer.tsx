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
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
    >
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-md bg-[#F7F5F0] h-full flex flex-col border-l border-[#E6E0D6] shadow-2xl">
        <div className="px-6 py-4 border-b border-[#E6E0D6] bg-[#FFFFFF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 text-[#252720]" strokeWidth={1.75} />
            <h2
              className="text-base font-semibold text-[#252720]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Client Preferences &amp; Orders
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client drawer"
            className="p-1.5 text-[#77736C] hover:text-[#252720] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
          {/* Country & Currency Selector */}
          <div className="bg-[#FFFFFF] border border-[#E6E0D6] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#252720]">
              <Globe className="w-4 h-4 text-[#A58B65]" />
              <span>Shipping Destination &amp; Currency</span>
            </div>
            <p className="text-xs text-[#77736C] leading-relaxed">
              Currently browsing in{' '}
              <strong className="text-[#252720]">
                {activeCountry.name} ({activeCountry.currencyCode})
              </strong>
              . Prices update automatically across the catalog and bag.
            </p>
            <select
              aria-label="Account country and currency selector"
              value={countryCode}
              onChange={(e) => onCountryChange(e.target.value as CountryCode)}
              className="w-full px-3 py-2.5 text-xs font-medium bg-[#F7F5F0] border border-[#E6E0D6] text-[#252720] focus:outline-none focus:border-[#252720]"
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
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#252720] mb-3">
              <Package className="w-4 h-4 text-[#A58B65]" />
              <span>Your Recent Orders ({recentOrders.length})</span>
            </div>
            {recentOrders.length === 0 ? (
              <div className="border border-[#E6E0D6] p-5 text-center bg-[#FFFFFF]">
                <p className="text-xs font-medium text-[#252720] mb-1">
                  No orders placed in this session yet
                </p>
                <p className="text-[11px] text-[#77736C]">
                  Completed orders automatically appear here with instant dispatch tracking numbers.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.orderNumber}
                    className="border border-[#E6E0D6] p-4 bg-[#FFFFFF] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-mono font-semibold text-[#252720]">
                        {ord.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#77736C] mt-0.5">
                        {ord.itemCount} {ord.itemCount === 1 ? 'item' : 'items'} ·{' '}
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#252720] tabular-nums">
                        {formatDisplayPrice(
                          ord.totalInStoreCurrency,
                          settings.currencyCode,
                          countryCode
                        )}
                      </p>
                      <p className="text-[11px] font-medium text-[#A58B65] capitalize mt-0.5">
                        {ord.status.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Client Care & Concierge */}
          <div className="border-t border-[#E6E0D6] pt-5 space-y-3 text-xs text-[#77736C]">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#A58B65] shrink-0 mt-0.5" />
              <p>
                <strong className="text-[#252720]">AVOR Client Guarantee:</strong> Cash on Delivery
                &amp; Express Courier with 7-day unworn exchange protection.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#A58B65] shrink-0 mt-0.5" />
              <p>
                Need sizing or order assistance? Reach our atelier team at{' '}
                <a
                  href={`mailto:${settings.supportEmail || settings.ownerEmail}`}
                  className="text-[#252720] font-semibold underline underline-offset-2"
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
