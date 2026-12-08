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
  { label: 'Men', category: 'Men' },
  { label: 'Women', category: 'Women' },
  { label: 'Clothing', category: 'Clothing' },
  { label: 'Accessories', category: 'Accessories' },
  { label: 'Sale', category: 'Sale' },
];

const DRAWER_SUBCATEGORIES: ProductSubCategory[] = [
  'T-Shirts',
  'Polos',
  'Shirts',
  'Sweatshirts & Hoodies',
  'Sweaters',
  'Outerwear',
  'Denim',
  'Trousers',
  'Footwear',
  'Accessories',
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
      {/* Slim Jet Black Announcement Bar */}
      {settings.announcementEnabled && !bannerDismissed && activeView !== 'owner' && (
        <div className="bg-black text-white text-[11px] py-2 px-10 flex items-center justify-center relative">
          <p className="text-center tracking-[0.12em] font-medium truncate max-w-2xl">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Frosted Liquid Glass Flagship Header (Full Width) */}
      <header className="bg-white/74 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/68 shadow-[0_12px_36px_rgba(0,0,0,0.05)] transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-[64px] flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-black hover:text-[#104934] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onNavigateHome('All', 'All');
              }}
              aria-label="AVOR Home"
              className="flex items-center shrink-0 py-1 cursor-pointer"
            >
              <img
                src="/assets/aistudio/Avore_f9baab46.png"
                alt="AVOR"
                style={{ filter: 'url(#avor-alpha-knockout)' }}
                className="h-3.5 sm:h-[18px] w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>

          {/* Center: Crisp Navigation Links */}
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
                  className={`relative text-[12px] font-medium tracking-[0.11em] uppercase whitespace-nowrap py-1.5 transition-colors cursor-pointer group ${
                    isSelected
                      ? 'text-black'
                      : isSale
                      ? 'text-[#104934] hover:text-black'
                      : 'text-black/70 hover:text-black'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] transition-transform duration-300 origin-left ${
                      isSelected
                        ? 'scale-x-100 bg-black'
                        : 'scale-x-0 group-hover:scale-x-100 bg-[#104934]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Country Selector + Search + Account + Wishlist + Bag */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-white/75 backdrop-blur-md shadow-[0_2px_10px_rgba(0,0,0,0.05)] hover:bg-white transition-all">
              <Globe className="w-3.5 h-3.5 text-[#104934] shrink-0" />
              <select
                aria-label="Header country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-[11px] font-medium tracking-wider text-black focus:outline-none cursor-pointer"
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
              className="p-2 text-black hover:text-[#104934] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Customer account and orders"
              title="Account & Region"
              className="p-2 text-black hover:text-[#104934] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorites (${wishlistCount})`}
              title="Saved Favorites"
              className="hidden sm:flex relative p-2 text-black hover:text-[#104934] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.65} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-[#104934] text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Bag with ${cartCount} items`}
              title="Shopping Bag"
              className="relative p-2 text-black hover:text-[#104934] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
              <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 bg-black text-white text-[9px] font-semibold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Frosted Liquid Glass Search Tray */}
        {searchOpen && (
          <div className="px-4 sm:px-6 lg:px-8 py-3.5 bg-white/80 backdrop-blur-2xl shadow-[0_14px_34px_rgba(0,0,0,0.06)]">
            <div className="w-full flex items-center gap-3 bg-white/90 px-4 py-2.5 shadow-[0_4px_18px_rgba(0,0,0,0.06)]">
              <Search className="w-4 h-4 text-black/60 shrink-0" />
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
                placeholder="Search outerwear, merino knitwear, denim, footwear..."
                aria-label="Search AVOR catalog"
                className="flex-1 text-xs tracking-wide bg-transparent text-black placeholder:text-black/45 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-[11px] font-medium text-black/60 hover:text-black cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-1 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Borderless Editorial Navigation Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="AVOR Store Navigation"
          className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs"
        >
          <div className="w-full max-w-xs bg-white/88 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/80 h-full flex flex-col shadow-[0_28px_72px_rgba(0,0,0,0.22)]">
            <div className="px-6 py-4 flex items-center justify-between bg-white/70">
              <div className="flex items-center py-0.5">
                <img
                  src="/assets/aistudio/Avore_f9baab46.png"
                  alt="AVOR"
                  style={{ filter: 'url(#avor-alpha-knockout)' }}
                  className="h-3.5 w-auto object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-black/60 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#104934] uppercase mb-3">
                  Collections
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="w-full text-left py-2 text-sm font-medium text-black hover:text-[#104934] cursor-pointer"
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
                          ? 'text-[#104934] hover:text-black'
                          : 'text-black hover:text-[#104934]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-1">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-black/55 uppercase mb-2.5">
                  Departments
                </p>
                {DRAWER_SUBCATEGORIES.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleSubCategoryClick(sub)}
                    className="w-full text-left py-1.5 text-xs font-medium text-black/75 hover:text-black cursor-pointer"
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <div className="space-y-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] text-xs font-medium text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  <span>Saved Wishlist</span>
                  <span className="tabular-nums opacity-70">({wishlistCount})</span>
                </button>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-black/55 uppercase mb-2">
                    Country &amp; Currency
                  </p>
                  <select
                    aria-label="Mobile drawer country selector"
                    value={countryCode}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] text-black focus:outline-none"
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
