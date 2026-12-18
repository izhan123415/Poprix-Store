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
  { label: 'Sale', category: 'Sale' },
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

  return (
    <div className="sticky top-0 z-40">
      {settings.announcementEnabled && !bannerDismissed && activeView !== 'owner' && (
        <div className="bg-[#1E1613] text-[#F9F7F3] text-[10.5px] py-1.5 px-9 flex items-center justify-center relative">
          <p className="text-center leading-snug tracking-[0.09em] font-medium max-w-5xl truncate">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#F9F7F3]/75 hover:text-[#D9A7A7] transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <header className="bg-[#F9F7F3]/95 backdrop-blur-xl transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-10 h-[64px] flex items-center justify-between gap-6">
          {/* Menu Trigger + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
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
                className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>

          {/* Clean 4-Item Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8">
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
                  className={`relative text-[11.5px] font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer group ${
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

          {/* Borderless Vector Utility Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1 pr-2">
              <Globe className="w-3.5 h-3.5 text-[#8B6F63] shrink-0" strokeWidth={1.6} />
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
              className="p-1.5 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Customer account and orders"
              title="Account"
              className="p-1.5 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorites (${wishlistCount})`}
              title="Wishlist"
              className="hidden sm:flex relative p-1.5 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 text-[9px] font-bold text-[#8B6F63] tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Bag with ${cartCount} items`}
              title="Shopping Bag"
              className="relative p-1.5 flex items-center gap-1 text-[#3A2C26] hover:text-[#8B6F63] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              <span className="text-[11px] font-semibold tabular-nums">{cartCount}</span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="px-4 sm:px-6 lg:px-10 py-3 bg-[#F9F7F3]">
            <div className="w-full flex items-center gap-3 bg-white px-4 py-2.5">
              <Search className="w-4 h-4 text-[#8B6F63] shrink-0" strokeWidth={1.6} />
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
                placeholder="Search stitched suits, unstitched lawn, formals..."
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
                <X className="w-4 h-4" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        )}
      </header>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AVOR Women's Store Navigation"
          className="fixed inset-0 z-50 flex bg-[#1E1613]/45 backdrop-blur-xs"
        >
          <div className="w-full max-w-xs bg-[#F9F7F3] h-full flex flex-col">
            <div className="px-6 py-4 flex items-center justify-between bg-white">
              <img
                src="/assets/aistudio/Avor_56463e8d.png"
                alt="AVOR Women's Fashion"
                className="h-9 w-auto object-contain mix-blend-multiply"
              />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#3A2C26]/65 hover:text-[#3A2C26] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-7 space-y-8">
              <div className="space-y-2">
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

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white text-xs font-medium text-[#3A2C26] hover:bg-[#3A2C26] hover:text-[#F9F7F3] transition-colors cursor-pointer"
                >
                  <span>Saved Wishlist</span>
                  <span className="tabular-nums opacity-75">({wishlistCount})</span>
                </button>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#3A2C26]/60 uppercase mb-2">
                    Currency
                  </p>
                  <select
                    aria-label="Mobile drawer country selector"
                    value={countryCode}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-white text-[#3A2C26] focus:outline-none"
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
