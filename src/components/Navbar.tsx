import { useState } from 'react';
import { Globe, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type {
  CountryCode,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreSettings,
} from '../types/store';
import { COUNTRY_OPTIONS } from '../utils/commerce';

export type AppView = 'store' | 'product' | 'checkout' | 'owner';

interface NavbarProps {
  settings: StoreSettings;
  activeView: AppView;
  activeCategory: StoreCategoryFilter;
  activeSubCategory: ProductSubCategory | 'All';
  searchQuery: string;
  cartCount: number;
  wishlistCount: number;
  countryCode: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  onNavigateHome: (category?: StoreCategoryFilter, subCategory?: ProductSubCategory | 'All') => void;
  onSearchChange: (q: string) => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
}

const PRIMARY_NAV_LINKS: { label: string; category: StoreCategoryFilter }[] = [
  { label: 'New Arrivals', category: 'New Arrivals' },
  { label: 'Stitched', category: 'Stitched' },
  { label: 'Unstitched', category: 'Unstitched' },
  { label: 'Luxury Pret', category: 'Luxury Pret' },
  { label: 'Formals', category: 'Formals' },
  { label: 'Sale', category: 'Sale' },
];

const DRAWER_SUBCATEGORIES: ProductSubCategory[] = [
  '3-Piece Stitched',
  '2-Piece Stitched',
  '3-Piece Unstitched',
  '2-Piece Unstitched',
  'Luxury Pret',
  'Festive Formals',
  'Co-Ords & Kurtis',
  'Lawn & Cotton',
  'Silk & Organza',
  'Velvet',
  'Dupattas & Shawls',
];

export function Navbar({
  settings,
  activeView,
  activeCategory,
  activeSubCategory,
  searchQuery,
  cartCount,
  wishlistCount,
  countryCode,
  onCountryChange,
  onNavigateHome,
  onSearchChange,
  onOpenWishlist,
  onOpenAccount,
  onOpenCart,
}: NavbarProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleCategoryClick = (category: StoreCategoryFilter) => {
    setDrawerOpen(false);
    onSearchChange('');
    onNavigateHome(category, 'All');
  };

  const handleSubCategoryClick = (sub: ProductSubCategory) => {
    setDrawerOpen(false);
    onSearchChange('');
    onNavigateHome('All', sub);
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Espresso Announcement Bar */}
      {settings.announcementEnabled && !bannerDismissed && activeView !== 'owner' && (
        <div className="bg-[#3A2C26] text-[#F9F7F3] text-[10px] sm:text-[11px] py-2 px-9 flex items-center justify-center relative">
          <p className="text-center leading-snug tracking-[0.08em] sm:tracking-[0.11em] font-medium max-w-5xl">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Frosted Ivory Flagship Header */}
      <header className="bg-[#F9F7F3]/90 backdrop-blur-2xl supports-[backdrop-filter]:bg-[#F9F7F3]/82 border-b border-[#D7C2A8]/45 shadow-[0_10px_30px_rgba(58,44,38,0.06)] transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-6">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onNavigateHome('All', 'All');
              }}
              aria-label="AVOR Women's Fashion Home"
              className="flex items-center shrink-0 py-1 cursor-pointer"
            >
              <img
                src="/assets/aistudio/Avor_56463e8d.png"
                alt="AVOR Women's Fashion"
                className="h-9 sm:h-11 w-auto object-contain mix-blend-multiply"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>

          {/* Center: Clean Women's Navigation Links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
            {PRIMARY_NAV_LINKS.map((item) => {
              const isSelected =
                activeView === 'store' &&
                activeCategory === item.category &&
                activeSubCategory === 'All' &&
                !searchQuery.trim();
              const isSale = item.category === 'Sale';
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleCategoryClick(item.category)}
                  className={`relative text-[12px] font-medium tracking-[0.11em] uppercase whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer group ${
                    isSelected
                      ? 'text-[#3A2C26]'
                      : isSale
                      ? 'text-[#8B6F63] hover:text-[#3A2C26]'
                      : 'text-[#3A2C26]/75 hover:text-[#3A2C26]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] transition-transform duration-300 origin-left ${
                      isSelected
                        ? 'scale-x-100 bg-[#3A2C26]'
                        : 'scale-x-0 group-hover:scale-x-100 bg-[#8B6F63]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Country Selector + Search + Account + Wishlist + Bag */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-white/75 border border-[#D7C2A8]/50 hover:bg-white transition-all">
              <Globe className="w-3.5 h-3.5 text-[#8B6F63] shrink-0" />
              <select
                aria-label="Header country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-[11px] font-medium tracking-wider text-[#3A2C26] focus:outline-none cursor-pointer"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code} · {opt.currencyCode}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search catalog"
              title="Search"
              className="p-2 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Customer account and orders"
              title="Account & Region"
              className="p-2 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorites (${wishlistCount})`}
              title="Saved Favorites"
              className="hidden sm:flex relative p-2 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.65} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-[#8B6F63] text-[#F9F7F3] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Bag with ${cartCount} items`}
              title="Shopping Bag"
              className="relative p-2 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
              <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 bg-[#3A2C26] text-[#F9F7F3] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Frosted Search Tray */}
        {searchOpen && (
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 bg-[#F9F7F3]/95 backdrop-blur-2xl border-t border-[#D7C2A8]/40">
            <div className="w-full flex items-center gap-3 bg-white/95 border border-[#D7C2A8]/60 px-4 py-2.5">
              <Search className="w-4 h-4 text-[#8B6F63] shrink-0" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (activeView !== 'store') {
                    onNavigateHome('All', 'All');
                  }
                }}
                placeholder="Search stitched suits, unstitched lawn, luxury pret, festive formals..."
                aria-label="Search AVOR Women's Fashion catalog"
                className="flex-1 text-xs tracking-wide bg-transparent text-[#3A2C26] placeholder:text-[#3A2C26]/45 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-[11px] font-medium text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-1 text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Borderless Editorial Women's Navigation Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AVOR Women's Store Navigation"
          className="fixed inset-0 z-50 flex bg-[#3A2C26]/45 backdrop-blur-xs"
        >
          <div className="w-full max-w-xs bg-[#F9F7F3] h-full flex flex-col shadow-[0_28px_72px_rgba(58,44,38,0.24)]">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#D7C2A8]/45">
              <div className="flex items-center py-0.5">
                <img
                  src="/assets/aistudio/Avor_56463e8d.png"
                  alt="AVOR Women's Fashion"
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8B6F63] uppercase mb-3">
                  Collections
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="w-full text-left py-2 text-sm font-medium text-[#3A2C26] hover:text-[#8B6F63] cursor-pointer"
                  >
                    Home
                  </button>
                  {PRIMARY_NAV_LINKS.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() => handleCategoryClick(item.category)}
                      className={`w-full text-left py-2 text-sm font-medium cursor-pointer ${
                        item.category === 'Sale'
                          ? 'text-[#8B6F63] hover:text-[#3A2C26]'
                          : 'text-[#3A2C26] hover:text-[#8B6F63]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-1 border-t border-[#D7C2A8]/40">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#3A2C26]/60 uppercase mb-2.5 pt-3">
                  Shop By Style
                </p>
                {DRAWER_SUBCATEGORIES.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleSubCategoryClick(sub)}
                    className="w-full text-left py-1.5 text-xs font-medium text-[#3A2C26]/80 hover:text-[#8B6F63] cursor-pointer"
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <div className="space-y-4 pt-2 border-t border-[#D7C2A8]/40">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white border border-[#D7C2A8]/50 text-xs font-medium text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
                >
                  <span>Saved Wishlist</span>
                  <span className="tabular-nums opacity-75">({wishlistCount})</span>
                </button>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#3A2C26]/60 uppercase mb-2">
                    Country &amp; Currency
                  </p>
                  <select
                    aria-label="Mobile drawer country selector"
                    value={countryCode}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-[#D7C2A8]/60 text-[#3A2C26] focus:outline-none"
                  >
                    {COUNTRY_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.name} ({opt.currencyCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}
