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
      {/* Slim Editorial Announcement Bar */}
      {settings.announcementEnabled && !bannerDismissed && activeView !== 'owner' && (
        <div className="bg-[#22231F] text-[#F7F5F0] text-[11px] py-2 px-10 flex items-center justify-center relative border-b border-[#E6E0D6]/15">
          <p className="text-center tracking-[0.08em] font-medium truncate max-w-2xl">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#F7F5F0]/70 hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Main Editorial Header */}
      <header className="border-b border-[#E6E0D6] bg-[#F7F5F0]/92 backdrop-blur-xl supports-[backdrop-filter]:bg-[#F7F5F0]/86 transition-colors">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#252720] hover:text-[#A58B65] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onNavigateHome('All', 'All');
              }}
              aria-label="POPRIX Home"
              className="flex items-center shrink-0 h-10 w-32 sm:w-40 overflow-hidden cursor-pointer"
            >
              <img
                src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                alt="POPRIX"
                style={{ filter: 'url(#poprix-alpha-knockout)' }}
                className="w-full h-full object-contain scale-[1.28] origin-center"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>

          {/* Center: Clean Editorial Navigation Links */}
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
                  className={`relative text-[12px] font-medium tracking-[0.08em] uppercase whitespace-nowrap py-1 transition-colors cursor-pointer group ${
                    isSelected
                      ? 'text-[#252720]'
                      : isSale
                      ? 'text-[#A58B65] hover:text-[#252720]'
                      : 'text-[#77736C] hover:text-[#252720]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] transition-transform duration-300 origin-left ${
                      isSelected
                        ? 'scale-x-100 bg-[#252720]'
                        : 'scale-x-0 group-hover:scale-x-100 bg-[#A58B65]'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right: Country Selector + Search + Account + Wishlist + Bag */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 border border-[#E6E0D6] px-2.5 py-1.5 bg-[#FFFFFF]">
              <Globe className="w-3.5 h-3.5 text-[#77736C] shrink-0" />
              <select
                aria-label="Header country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-[11px] font-medium tracking-wider text-[#252720] focus:outline-none cursor-pointer"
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
              className="p-2 text-[#252720] hover:text-[#A58B65] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Customer account and orders"
              title="Account & Region"
              className="p-2 text-[#252720] hover:text-[#A58B65] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.65} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorites (${wishlistCount})`}
              title="Saved Favorites"
              className="hidden sm:flex relative p-2 text-[#252720] hover:text-[#A58B65] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.65} />
              {wishlistCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-[#A58B65] text-[#FFFFFF] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Bag with ${cartCount} items`}
              title="Shopping Bag"
              className="relative p-2 text-[#252720] hover:text-[#A58B65] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
              <span className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 bg-[#252720] text-[#FFFFFF] text-[9px] font-semibold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Clean Collapsible Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E6E0D6] px-4 sm:px-6 lg:px-10 py-3 bg-[#FFFFFF]">
            <div className="max-w-[1440px] mx-auto flex items-center gap-3">
              <Search className="w-4 h-4 text-[#77736C] shrink-0" />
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
                aria-label="Search POPRIX catalog"
                className="flex-1 text-xs tracking-wide bg-transparent text-[#252720] placeholder:text-[#77736C] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-[11px] font-medium text-[#77736C] hover:text-[#252720] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-1 text-[#77736C] hover:text-[#252720] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Mobile & Editorial Navigation Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="POPRIX Store Navigation"
          className="fixed inset-0 z-50 flex bg-black/45 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-xs bg-[#F7F5F0] h-full flex flex-col border-r border-[#E6E0D6] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E6E0D6] flex items-center justify-between bg-[#FFFFFF]">
              <div className="h-8 w-32 overflow-hidden">
                <img
                  src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                  alt="POPRIX"
                  style={{ filter: 'url(#poprix-alpha-knockout)' }}
                  className="w-full h-full object-contain scale-[1.28] origin-center"
                />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#77736C] hover:text-[#252720] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A58B65] uppercase mb-3">
                  Collections
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="w-full text-left py-2 text-sm font-medium text-[#252720] hover:text-[#A58B65] cursor-pointer"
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
                          ? 'text-[#A58B65] hover:text-[#252720]'
                          : 'text-[#252720] hover:text-[#A58B65]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E6E0D6] pt-5">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#77736C] uppercase mb-3">
                  Departments
                </p>
                <div className="space-y-1">
                  {DRAWER_SUBCATEGORIES.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleSubCategoryClick(sub)}
                      className="w-full text-left py-1.5 text-xs font-medium text-[#77736C] hover:text-[#252720] cursor-pointer"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E6E0D6] pt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full flex items-center justify-between py-2 text-xs font-medium text-[#252720] border-b border-[#E6E0D6] cursor-pointer"
                >
                  <span>Saved Wishlist</span>
                  <span className="tabular-nums text-[#77736C]">({wishlistCount})</span>
                </button>

                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#77736C] uppercase mb-2">
                    Country &amp; Currency
                  </p>
                  <select
                    aria-label="Mobile drawer country selector"
                    value={countryCode}
                    onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                    className="w-full px-3 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#E6E0D6] text-[#252720]"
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
