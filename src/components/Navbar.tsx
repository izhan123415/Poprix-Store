import { useState } from 'react';
import { Globe, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type {
  CountryCode,
  ProductCategory,
  ProductSubCategory,
  StoreSettings,
} from '../types/store';
import { COUNTRY_OPTIONS } from '../utils/commerce';

export type AppView = 'store' | 'product' | 'checkout' | 'owner';

interface NavbarProps {
  settings: StoreSettings;
  activeView: AppView;
  activeCategory: ProductCategory | 'All';
  activeSubCategory: ProductSubCategory | 'All';
  searchQuery: string;
  cartCount: number;
  wishlistCount: number;
  countryCode: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  onNavigateHome: (category?: ProductCategory | 'All', subCategory?: ProductSubCategory | 'All') => void;
  onSearchChange: (q: string) => void;
  onOpenWishlist: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
}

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

  const genderLinks: { label: string; category: ProductCategory }[] = [
    { label: 'MEN', category: 'Men' },
    { label: 'WOMEN', category: 'Women' },
    { label: 'JUNIORS', category: 'Juniors' },
    { label: 'NEW ARRIVALS', category: 'New Arrivals' },
  ];

  const handleCategoryClick = (category: ProductCategory | 'All') => {
    setDrawerOpen(false);
    onNavigateHome(category, 'All');
  };

  const handleSubCategoryClick = (sub: ProductSubCategory) => {
    setDrawerOpen(false);
    onNavigateHome('All', sub);
  };

  const accent = settings.accentColor || '#4A3222';

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Wood-Brown / Espresso Announcement Bar */}
      {settings.announcementEnabled && !bannerDismissed && activeView !== 'owner' && (
        <div
          className="text-[#FAF7F2] text-[11px] py-1.5 px-10 flex items-center justify-center relative"
          style={{ backgroundColor: accent }}
        >
          <p className="text-center tracking-[0.06em] truncate max-w-2xl">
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

      {/* Main Warm Ivory Liquid-Glass Header (Breakout / Shopify Luxury Icon Cluster) */}
      <header className="border-b border-[#E5DDD2]/80 bg-[#FAF7F2]/80 backdrop-blur-xl supports-[backdrop-filter]:bg-[#FAF7F2]/75">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Hamburger + POPRIX Wordmark + Primary Collections */}
          <div className="flex items-center gap-3 sm:gap-5 lg:gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open category navigation menu"
              className="p-2 -ml-2 text-[#1D1511] hover:text-[#4A3222] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onNavigateHome('All', 'All');
              }}
              aria-label="POPRIX Home"
              className="flex items-center shrink-0 h-11 w-36 sm:w-44 overflow-hidden cursor-pointer"
            >
              <img
                src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                alt="POPRIX"
                style={{ filter: 'url(#poprix-alpha-knockout)' }}
                className="w-full h-full object-contain scale-[1.28] origin-center"
                referrerPolicy="no-referrer"
              />
            </button>

            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 pl-2">
              {genderLinks.map((item) => {
                const isSelected =
                  activeView === 'store' &&
                  activeCategory === item.category &&
                  activeSubCategory === 'All';
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => handleCategoryClick(item.category)}
                    className={`text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                      isSelected
                        ? 'text-[#4A3222] border-[#4A3222]'
                        : 'text-[#5C4E44] border-transparent hover:text-[#1D1511]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleSubCategoryClick('Denim')}
                className={`text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                  activeView === 'store' && activeSubCategory === 'Denim'
                    ? 'text-[#4A3222] border-[#4A3222]'
                    : 'text-[#5C4E44] border-transparent hover:text-[#1D1511]'
                }`}
              >
                DENIM
              </button>
              <button
                type="button"
                onClick={() => handleSubCategoryClick('Footwear')}
                className={`text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 cursor-pointer ${
                  activeView === 'store' && activeSubCategory === 'Footwear'
                    ? 'text-[#4A3222] border-[#4A3222]'
                    : 'text-[#5C4E44] border-transparent hover:text-[#1D1511]'
                }`}
              >
                FOOTWEAR
              </button>
            </nav>
          </div>

          {/* Right: Country Selector + Search + Favorites Icon + Account Icon + Bag Icon */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 border border-[#DDD3C5] px-2.5 py-1.5 bg-[#F2ECE3]">
              <Globe className="w-3.5 h-3.5 text-[#5C4E44] shrink-0" />
              <select
                aria-label="Header country and currency selector"
                value={countryCode}
                onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                className="bg-transparent text-[11px] font-semibold tracking-wider text-[#1D1511] focus:outline-none cursor-pointer"
              >
                {COUNTRY_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code} · {opt.currencyCode}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden xl:flex items-center border-b border-[#CFC3B4] focus-within:border-[#4A3222] pb-1 w-40 mr-1">
              <Search className="w-3.5 h-3.5 text-[#7A6B5D] mr-2 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (activeView !== 'store') {
                    onNavigateHome('All', 'All');
                  }
                }}
                placeholder="SEARCH"
                aria-label="Search POPRIX catalog"
                className="w-full text-[11px] tracking-wider uppercase bg-transparent text-[#1D1511] placeholder:text-[#8A796A] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle product search"
              title="Search"
              className="xl:hidden p-2 text-[#1D1511] hover:text-[#4A3222] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Favorites (${wishlistCount})`}
              title="Saved Favorites"
              className="relative p-2 text-[#1D1511] hover:text-[#4A3222] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span
                  className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 text-white text-[9px] font-bold flex items-center justify-center tabular-nums"
                  style={{ backgroundColor: accent }}
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Customer account and orders"
              title="Account & Region"
              className="p-2 text-[#1D1511] hover:text-[#4A3222] transition-colors cursor-pointer"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            {/* Clean Shopping Bag Icon with Numeric Counter Badge */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Shopping Bag with ${cartCount} items`}
              title="Shopping Bag"
              className="relative p-2 text-[#1D1511] hover:text-[#4A3222] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.75} />
              <span
                className="absolute top-0.5 right-0 min-w-[16px] h-4 px-1 text-white text-[9px] font-bold flex items-center justify-center tabular-nums"
                style={{ backgroundColor: accent }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar on Tablet/Mobile */}
        {searchOpen && (
          <div className="xl:hidden border-t border-[#E5DDD2] px-4 py-2.5 bg-[#F2ECE3]">
            <div className="max-w-[1440px] mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-[#7A6B5D] shrink-0" />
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
                placeholder="SEARCH JACKETS, DENIM, FOOTWEAR..."
                aria-label="Mobile search POPRIX catalog"
                className="flex-1 text-xs uppercase tracking-wider bg-transparent text-[#1D1511] placeholder:text-[#8A796A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search bar"
                className="p-1 text-[#5C4E44] hover:text-[#1D1511] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Left Slide-Over Category Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="POPRIX Store Navigation"
          className="fixed inset-0 z-50 flex bg-black/45 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-xs bg-[#FAF7F2] h-full flex flex-col border-r border-[#E5DDD2] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5DDD2] flex items-center justify-between">
              <div className="h-8 w-32 overflow-hidden mix-blend-multiply">
                <img
                  src="/assets/aistudio/POPRIX_Luxury_Wordmark_4d993311.png"
                  alt="POPRIX"
                  className="w-full h-full object-contain scale-[1.28] origin-center"
                />
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 text-[#5C4E44] hover:text-[#1D1511] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div>
                <p className="text-[10px] font-semibold tracking-widest text-[#7A6B5D] uppercase mb-2.5">
                  Collections
                </p>
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="w-full text-left py-2 text-sm font-semibold text-[#1D1511] hover:text-[#4A3222] hover:underline cursor-pointer"
                  >
                    Editorial Home
                  </button>
                  {genderLinks.map((item) => (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() => handleCategoryClick(item.category)}
                      className="w-full text-left py-2 text-sm font-semibold text-[#1D1511] hover:text-[#4A3222] hover:underline cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E5DDD2] pt-5">
                <p className="text-[10px] font-semibold tracking-widest text-[#7A6B5D] uppercase mb-2.5">
                  Shop by Category
                </p>
                <div className="space-y-1">
                  {DRAWER_SUBCATEGORIES.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleSubCategoryClick(sub)}
                      className="w-full text-left py-1.5 text-xs font-medium uppercase tracking-wider text-[#4A3B31] hover:text-[#1D1511] hover:underline cursor-pointer"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E5DDD2] pt-5 space-y-2.5">
                <p className="text-[10px] font-semibold tracking-widest text-[#7A6B5D] uppercase">
                  Country &amp; Currency
                </p>
                <select
                  aria-label="Mobile drawer country selector"
                  value={countryCode}
                  onChange={(e) => onCountryChange(e.target.value as CountryCode)}
                  className="w-full px-3 py-2 text-xs font-medium bg-white border border-[#DDD3C5] text-[#1D1511]"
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
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}
