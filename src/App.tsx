import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from './utils/gsapAnimations';
import {
  fetchCloudOrdersFromFirestore,
  isAuthorizedOwnerUser,
  saveOrderToFirestore,
  signInOwnerWithGoogle,
  signOutOwnerFirebase,
  subscribeOwnerFirebaseAuth,
  testFirestoreConnection,
  updateOrderInFirestore,
} from './lib/firebase';
import { mergeOrdersList } from './utils/orderMerge';
import {
  applyDocumentSeo,
  buildHomeSeoMetadata,
  buildProductSeoMetadata,
} from './utils/seo';
import { BrandFooter } from './components/BrandFooter';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import {
  CustomerAccountDrawer,
  type CustomerOrderRecord,
} from './components/CustomerAccountDrawer';
import { Navbar, type AppView } from './components/Navbar';
import { OwnerAuthGate } from './components/OwnerAuthGate';
import { OwnerDashboard, type OwnerTab } from './components/OwnerDashboard';
import { ProductDetailPage } from './components/ProductDetailPage';
import { StorefrontHome } from './components/StorefrontHome';
import { WishlistDrawer } from './components/WishlistDrawer';
import type {
  CartItem,
  CountryCode,
  CustomerInfo,
  FulfillmentStatus,
  Order,
  PaymentMethod,
  Product,
  ProductColor,
  ProductSubCategory,
  StoreCategoryFilter,
  StoreDataPayload,
  StoreSettings,
} from './types/store';

const CART_STORAGE_KEY = 'avor_shopping_bag_v1';
const COUNTRY_STORAGE_KEY = 'avor_country_code_v1';
const WISHLIST_STORAGE_KEY = 'avor_wishlist_ids_v1';
const RECENT_ORDERS_KEY = 'avor_recent_orders_v1';

const FALLBACK_SETTINGS: StoreSettings = {
  storeName: 'AVOR',
  announcementEnabled: true,
  announcementText:
    'Stitched Pret & Unstitched Suits · Nationwide COD · Code AVOR10',
  currencyCode: 'PKR',
  currencySymbol: 'Rs. ',
  freeShippingThreshold: 10000,
  standardShippingRate: 350,
  codEnabled: true,
  bankAccount: {
    enabled: false,
    bankName: '',
    accountTitle: '',
    accountNumber: '',
    iban: '',
    instructions:
      'Transfer total via IBFT / Raast and enter your transaction reference ID or reply to your order confirmation email.',
  },
  settingsUpdatedAt: '',
  promoCode: 'AVOR10',
  promoDiscountPercent: 10,
  heroEyebrow: "Women's Couture · Stitched & Unstitched '26",
  heroTitle: 'Silk, Chiffon & Artisanal Lawn',
  heroSubtitle:
    'Pakistani designer prêt-à-porter, hand-embellished formals, and unstitched 3-piece suites tailored for timeless grace.',
  heroCtaLabel: 'EXPLORE COLLECTION',
  accentColor: '#8B6F63',
  ownerEmail: '',
  supportEmail: 'avorclo252@gmail.com',
  orderAlertsEnabled: true,
  newsletterWelcomeEnabled: true,
  heroSlides: [
    {
      id: 'slide_1',
      title: 'Silk, Chiffon & Artisanal Lawn',
      subtitle:
        'Pakistani designer prêt-à-porter, hand-embellished formals, and unstitched 3-piece suites tailored for timeless grace.',
      ctaLabel: 'EXPLORE COLLECTION',
      image: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
      targetFilter: 'All',
    },
  ],
  categoryStripItems: [
    {
      label: 'Stitched Suits',
      subCategory: '3-Piece Stitched',
      targetCategory: 'Stitched',
      image: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
    },
    {
      label: 'Unstitched 3-Pc',
      subCategory: '3-Piece Unstitched',
      targetCategory: 'Unstitched',
      image: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
    },
    {
      label: 'Luxury Pret',
      subCategory: 'Luxury Pret',
      targetCategory: 'Luxury Pret',
      image: '/src/assets/images/stitched_blush_formal_1797526563596.jpg',
    },
    {
      label: 'Festive Formals',
      subCategory: 'Festive Formals',
      targetCategory: 'Formals',
      image: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg',
    },
    {
      label: 'Co-Ords & Kurtis',
      subCategory: 'Co-Ords & Kurtis',
      targetCategory: 'Stitched',
      image: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
    },
    {
      label: 'Dupattas & Shawls',
      subCategory: 'Dupattas & Shawls',
      targetCategory: 'Accessories',
      image: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
    },
  ],
  sectionImages: {
    focusBanner: '/src/assets/images/stitched_blush_formal_1797526563596.jpg',
    denimBanner: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
    moodBasics: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
    moodKnits: '/src/assets/images/unstitched_lawn_bundle_1797526561754.jpg',
    footwearBanner: '/src/assets/images/unstitched_festive_chiffon_1797526562271.jpg',
    promoBannerBg: '/src/assets/images/hero_womens_couture_1797526561879.jpg',
    womenSplit: '/src/assets/images/stitched_luxury_pret_1797526561347.jpg',
    juniorsSplit: '/src/assets/images/stitched_taupe_coord_1797526562394.jpg',
  },
  promoBanner: {
    enabled: true,
    headline: 'SEASONAL STITCHED & UNSTITCHED EDIT',
    subheadline: 'FLAT 30% & 20% OFF',
    badgeText: 'LIMITED FESTIVE ARCHIVE',
  },
  sectionTitles: {
    categoriesInFocus: 'Signature Collections',
    denimDrop: 'Unstitched Edit',
    denimSubtitle: '3-Piece Embroidered Lawn, Swiss Voile & Zari Organza Suites.',
    shopTheMood: 'Craft & Drape',
    footwear: 'Dupattas & Shawls',
    mustHaves: 'Best Sellers',
    community: 'ATELIER DIARIES',
  },
  sectionVisibility: {
    categoryStrip: true,
    categoriesInFocus: true,
    denimDrop: true,
    shopTheMood: true,
    footwearCapsule: true,
    mustHaves: true,
    promoBanner: true,
    communityGrid: true,
    genderSplit: true,
    newsletter: true,
  },
};

function isOwnerUrl(): boolean {
  return (
    window.location.pathname.toLowerCase().startsWith('/owner') ||
    window.location.hash.toLowerCase() === '#owner'
  );
}

function pickNewerSettings(incoming: StoreSettings, current: StoreSettings): StoreSettings {
  const inTs = Date.parse(incoming.settingsUpdatedAt || '');
  const curTs = Date.parse(current.settingsUpdatedAt || '');
  if (Number.isFinite(curTs) && (!Number.isFinite(inTs) || curTs > inTs)) {
    return current;
  }
  return incoming;
}

export default function App() {
  const [storeData, setStoreData] = useState<StoreDataPayload>({
    products: [],
    dropshippers: [],
    orders: [],
    settings: FALLBACK_SETTINGS,
    newsletterSubscribers: [],
  });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<AppView>(() => (isOwnerUrl() ? 'owner' : 'store'));
  const [ownerInitialTab] = useState<OwnerTab>('overview');
  // Owner session token stored strictly in React memory (never persisted to Web Storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerAuthError, setOwnerAuthError] = useState('');
  const [cloudOrders, setCloudOrders] = useState<Order[]>([]);
  const [cloudSyncEmail, setCloudSyncEmail] = useState<string | null>(null);
  const [cloudSyncLoading, setCloudSyncLoading] = useState(false);
  const [cloudSyncError, setCloudSyncError] = useState('');
  const [introDone, setIntroDone] = useState<boolean>(() => isOwnerUrl() || prefersReducedMotion());
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const introLogoRef = useRef<HTMLDivElement | null>(null);
  const settingsMutationSeqRef = useRef(0);

  const [activeCategory, setActiveCategory] = useState<StoreCategoryFilter>('All');
  const [activeSubCategory, setActiveSubCategory] = useState<ProductSubCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  const [countryCode, setCountryCode] = useState<CountryCode>(() => {
    try {
      const saved = localStorage.getItem(COUNTRY_STORAGE_KEY) as CountryCode | null;
      return saved || 'PK';
    } catch {
      return 'PK';
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentOrders, setRecentOrders] = useState<CustomerOrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_ORDERS_KEY);
      return saved ? (JSON.parse(saved) as CustomerOrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(COUNTRY_STORAGE_KEY, countryCode);
    } catch {
      // Ignore storage quota issues
    }
  }, [countryCode]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(recentOrders));
    } catch {
      // Ignore storage quota issues
    }
  }, [recentOrders]);

  useEffect(() => {
    const syncFromUrl = () => {
      if (isOwnerUrl()) {
        setView('owner');
      } else {
        setView((prev) => (prev === 'owner' ? 'store' : prev));
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const fetchPublicStore = useCallback(async () => {
    const seqAtStart = settingsMutationSeqRef.current;
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load AVOR store');
      const payload = (await res.json()) as StoreDataPayload;
      setStoreData((prev) => ({
        ...payload,
        settings:
          seqAtStart !== settingsMutationSeqRef.current
            ? prev.settings
            : pickNewerSettings(payload.settings, prev.settings),
        dropshippers: prev.dropshippers,
        orders: prev.orders,
        newsletterSubscribers: prev.newsletterSubscribers,
      }));
    } catch (err) {
      console.error('Store bootstrap error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOwnerStore = useCallback(async (token: string) => {
    const seqAtStart = settingsMutationSeqRef.current;
    try {
      const res = await fetch('/api/owner/store', {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setOwnerToken(null);
        setOwnerAuthError(
          'Session token could not be verified. If running on multi-instance serverless hosting, set OWNER_SESSION_SECRET alongside OWNER_PASSCODE and redeploy.'
        );
        return;
      }
      if (!res.ok) throw new Error('Failed to load AVOR Owner Studio');
      const payload = (await res.json()) as StoreDataPayload;
      setOwnerAuthError('');
      setStoreData((prev) => ({
        ...payload,
        settings:
          seqAtStart !== settingsMutationSeqRef.current
            ? prev.settings
            : pickNewerSettings(payload.settings, prev.settings),
      }));
    } catch (err) {
      console.error('Owner bootstrap error:', err);
      setOwnerToken(null);
      setOwnerAuthError('Unable to load Owner Studio data. Please sign in again.');
    }
  }, []);

  const refreshCloudOrders = useCallback(async () => {
    setCloudSyncLoading(true);
    try {
      const list = await fetchCloudOrdersFromFirestore();
      setCloudOrders(list);
      setCloudSyncError('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch cloud orders.';
      setCloudSyncError(
        msg.startsWith('{')
          ? 'Could not read Cloud Orders. Make sure you signed in with avorclo252@gmail.com.'
          : msg
      );
    } finally {
      setCloudSyncLoading(false);
    }
  }, []);

  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = subscribeOwnerFirebaseAuth((user) => {
      if (isAuthorizedOwnerUser(user)) {
        setCloudSyncEmail(user?.email || 'avorclo252@gmail.com');
        setCloudSyncError('');
      } else {
        setCloudSyncEmail(null);
        setCloudOrders([]);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    fetchPublicStore();
  }, [fetchPublicStore]);

  useEffect(() => {
    if (view !== 'owner' || !ownerToken) return;
    void fetchOwnerStore(ownerToken);
    if (cloudSyncEmail) {
      void refreshCloudOrders();
    }

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void fetchOwnerStore(ownerToken);
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const interval = window.setInterval(() => {
      void fetchOwnerStore(ownerToken);
    }, 20000);

    return () => {
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      window.clearInterval(interval);
    };
  }, [view, ownerToken, cloudSyncEmail, fetchOwnerStore, refreshCloudOrders]);

  useEffect(() => {
    if (loading || introDone) return;
    const overlay = introOverlayRef.current;
    const logo = introLogoRef.current;
    if (!overlay || !logo) {
      setIntroDone(true);
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setIntroDone(true),
      });
      tl.fromTo(
        logo,
        { opacity: 0, y: 14, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' }
      ).to(overlay, {
        yPercent: -100,
        duration: 0.52,
        delay: 0.08,
        ease: 'power4.inOut',
        onStart: () => {
          overlay.style.pointerEvents = 'none';
        },
      });
    });
    return () => ctx.revert();
  }, [loading, introDone]);

  const ownerFetch = async (url: string, init: RequestInit = {}): Promise<Response> => {
    const res = await fetch(url, {
      ...init,
      headers: {
        ...(init.headers || {}),
        Authorization: `Bearer ${ownerToken || ''}`,
      },
    });
    if (res.status === 401) {
      setOwnerToken(null);
      throw new Error('Owner session expired. Please unlock Studio again.');
    }
    return res;
  };

  const selectedProduct =
    storeData.products.find((p) => p.id === selectedProductId) || storeData.products[0] || null;

  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    const origin = window.location.origin;
    if (view === 'product' && selectedProduct) {
      applyDocumentSeo(buildProductSeoMetadata(selectedProduct, storeData.settings, origin));
      return;
    }
    const filterLabel =
      view === 'checkout'
        ? 'Checkout'
        : view === 'owner'
        ? 'Owner Studio'
        : searchQuery.trim()
        ? `Search: ${searchQuery.trim()}`
        : activeSubCategory !== 'All'
        ? activeSubCategory
        : activeCategory !== 'All'
        ? activeCategory
        : undefined;
    applyDocumentSeo(
      buildHomeSeoMetadata(storeData.settings, storeData.products, origin, filterLabel)
    );
  }, [
    loading,
    view,
    selectedProduct,
    activeCategory,
    activeSubCategory,
    searchQuery,
    storeData.settings,
    storeData.products,
  ]);

  const wishlistProducts = storeData.products.filter((p) => p.active && wishlistIds.includes(p.id));
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) =>
      prev.includes(product.id) ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );
  };

  const handleNavigateHome = (
    cat?: StoreCategoryFilter,
    sub?: ProductSubCategory | 'All'
  ) => {
    if (isOwnerUrl()) {
      window.history.pushState({}, '', '/');
    }
    setView('store');
    if (cat !== undefined) setActiveCategory(cat);
    if (sub !== undefined) setActiveSubCategory(sub);
    window.scrollTo(0, 0);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    setView('product');
    window.scrollTo(0, 0);
  };

  const handleAddToCart = (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number,
    openDrawer = true
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.size === size && i.colorName === color.name
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          title: product.title,
          price: product.price,
          costPrice: product.costPrice,
          image: product.image,
          size,
          colorName: color.name,
          colorHex: color.hex,
          quantity,
          supplierName: product.supplierName,
        },
      ];
    });
    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleBuyNow = (
    product: Product,
    size: string,
    color: ProductColor,
    quantity: number
  ) => {
    handleAddToCart(product, size, color, quantity, false);
    setCartOpen(false);
    setView('checkout');
    window.scrollTo(0, 0);
  };

  const handleUpdateQty = (productId: string, size: string, colorName: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size && item.colorName === colorName
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string, colorName: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.colorName === colorName)
      )
    );
  };

  const handlePlaceOrder = async (payload: {
    customer: CustomerInfo;
    items: CartItem[];
    promoCode?: string;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
  }): Promise<Order> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const rawText = await res.text();
    let data: Partial<Order> & { error?: string } = {};
    try {
      data = rawText ? (JSON.parse(rawText) as Partial<Order> & { error?: string }) : {};
    } catch {
      data = {};
    }
    if (!res.ok || !data.id) {
      throw new Error(data.error || 'Checkout could not be completed. Please try again.');
    }
    const created = data as Order;
    // Mirror order to durable Firebase Firestore Cloud DB
    await saveOrderToFirestore(created);
    setRecentOrders((prev) => [
      {
        orderNumber: created.orderNumber,
        createdAt: created.createdAt,
        totalInStoreCurrency: created.total,
        status: created.fulfillmentStatus,
        itemCount: created.items.reduce((acc, i) => acc + i.quantity, 0),
      },
      ...prev.slice(0, 9),
    ]);
    setCart([]);
    await fetchPublicStore();
    return created;
  };

  const readErrorMessage = async (res: Response, fallback: string): Promise<string> => {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        const body = (await res.json()) as { error?: string };
        return body.error || `${fallback} (HTTP ${res.status})`;
      } catch {
        return `${fallback} (HTTP ${res.status})`;
      }
    }
    return `${fallback} (HTTP ${res.status})`;
  };

  const handleSaveProduct = async (product: Partial<Product> & { id?: string }) => {
    const isEdit = Boolean(product.id);
    const res = await ownerFetch(isEdit ? `/api/products/${product.id}` : '/api/products', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to save product.'));
    }
    const saved = (await res.json()) as Product;
    if (saved?.id) {
      setStoreData((prev) => ({
        ...prev,
        products: isEdit
          ? prev.products.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...prev.products.filter((p) => p.id !== saved.id)],
      }));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleDeleteProduct = async (productId: string) => {
    const res = await ownerFetch(`/api/products/${productId}`, { method: 'DELETE' });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to delete product.'));
    }
    setStoreData((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleUpdateDropshipper = async (
    id: string,
    patch: {
      status?: 'connected' | 'disconnected';
      apiKey?: string;
      markupPercent?: number;
      autoSyncInventory?: boolean;
      syncNow?: boolean;
    }
  ) => {
    const res = await ownerFetch(`/api/dropshippers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to update supplier.'));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleAddDropshipper = async (payload: {
    name: string;
    region: string;
    specialty: string;
    apiEndpoint: string;
    apiKey: string;
    markupPercent: number;
    shippingDays: string;
  }) => {
    const res = await ownerFetch('/api/dropshippers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to connect custom supplier.'));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleImportFromDropshipper = async (
    dropshipperId: string,
    supplierSku: string,
    customRetailPrice?: number
  ) => {
    const res = await ownerFetch(`/api/dropshippers/${dropshipperId}/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ supplierSku, customRetailPrice }),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to import supplier product.'));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleAddFeedItemToDropshipper = async (
    dropshipperId: string,
    payload: {
      supplierSku?: string;
      title: string;
      category: Product['category'];
      subCategory: Product['subCategory'];
      gender: Product['gender'];
      supplierCost: number;
      fabric?: string;
      fit?: string;
      image?: string;
    }
  ) => {
    const res = await ownerFetch(`/api/dropshippers/${dropshipperId}/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to link SKU to marketplace feed.'));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    fulfillmentStatus: FulfillmentStatus,
    paymentStatus?: Order['paymentStatus']
  ) => {
    const isCloudOrder = cloudOrders.some((o) => o.id === orderId);
    const patchBody: { fulfillmentStatus: FulfillmentStatus; paymentStatus?: Order['paymentStatus'] } = {
      fulfillmentStatus,
      ...(paymentStatus ? { paymentStatus } : {}),
    };
    const res = await ownerFetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patchBody),
    });
    if (!res.ok && !(res.status === 404 && isCloudOrder)) {
      throw new Error(await readErrorMessage(res, 'Failed to update order status.'));
    }
    if (cloudSyncEmail) {
      try {
        await updateOrderInFirestore(orderId, patchBody);
      } catch {
        // Non-blocking fallback if order only exists in server store
      }
      setCloudOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...patchBody } : o))
      );
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  const handleResendOrderEmails = async (orderId: string): Promise<Order['emailDelivery']> => {
    const res = await ownerFetch(`/api/owner/orders/${orderId}/resend-email`, {
      method: 'POST',
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to resend order emails.'));
    }
    const data = (await res.json()) as { emailDelivery?: Order['emailDelivery'] };
    if (cloudSyncEmail && data.emailDelivery) {
      try {
        await updateOrderInFirestore(orderId, { emailDelivery: data.emailDelivery });
      } catch {
        // Ignore if cloud doc does not exist
      }
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
    return data.emailDelivery;
  };

  const handleConnectCloudSync = async () => {
    setCloudSyncLoading(true);
    setCloudSyncError('');
    try {
      const user = await signInOwnerWithGoogle();
      setCloudSyncEmail(user.email || 'avorclo252@gmail.com');
      const list = await fetchCloudOrdersFromFirestore();
      setCloudOrders(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect Google Cloud Sync.';
      if (msg.includes('auth/unauthorized-domain')) {
        setCloudSyncError(
          `Add ${window.location.hostname} to Firebase Console → Authentication → Settings → Authorized Domains, then retry.`
        );
      } else {
        setCloudSyncError(msg);
      }
    } finally {
      setCloudSyncLoading(false);
    }
  };

  const handleDisconnectCloudSync = async () => {
    await signOutOwnerFirebase();
    setCloudSyncEmail(null);
    setCloudOrders([]);
    setCloudSyncError('');
  };

  const handleRefreshOwnerOrders = async () => {
    if (ownerToken) {
      await fetchOwnerStore(ownerToken);
    }
    if (cloudSyncEmail) {
      await refreshCloudOrders();
    }
  };

  const mergedOwnerOrders = useMemo(
    () => mergeOrdersList(storeData.orders, cloudOrders),
    [storeData.orders, cloudOrders]
  );

  const handleUpdateSettings = async (patch: Partial<StoreSettings>) => {
    settingsMutationSeqRef.current += 1;
    const res = await ownerFetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Failed to save store settings.'));
    }
    const savedSettings = (await res.json()) as StoreSettings;
    if (savedSettings?.storeName) {
      settingsMutationSeqRef.current += 1;
      setStoreData((prev) => ({
        ...prev,
        settings: pickNewerSettings(savedSettings, prev.settings),
      }));
    }
    if (ownerToken) await fetchOwnerStore(ownerToken);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F7F3] flex flex-col items-center justify-center p-6">
        <img
          src="/assets/aistudio/Avor_56463e8d.png"
          alt="AVOR Women's Fashion"
          className="h-12 sm:h-14 w-auto object-contain mb-4 mix-blend-multiply opacity-95"
        />
        <p className="text-xs text-[#3A2C26]/65 tracking-[0.22em] uppercase">LOADING ATELIER...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F3] text-[#3A2C26]">
      {/* Non-blocking luxury GSAP opening reveal */}
      {!introDone && (
        <div
          ref={introOverlayRef}
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-[#F9F7F3] flex flex-col items-center justify-center pointer-events-auto"
        >
          <div ref={introLogoRef} className="flex flex-col items-center gap-3.5">
            <img
              src="/assets/aistudio/Avor_56463e8d.png"
              alt=""
              className="h-12 sm:h-14 w-auto object-contain mix-blend-multiply"
            />
            <span className="block w-12 h-[2px] bg-[#8B6F63]" />
          </div>
        </div>
      )}
      {view === 'store' && (
        <Navbar
          settings={storeData.settings}
          activeView={view}
          activeCategory={activeCategory}
          activeSubCategory={activeSubCategory}
          searchQuery={searchQuery}
          cartCount={cartCount}
          wishlistCount={wishlistProducts.length}
          countryCode={countryCode}
          onCountryChange={setCountryCode}
          onNavigateHome={handleNavigateHome}
          onSearchChange={setSearchQuery}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {view === 'store' && (
        <StorefrontHome
          products={storeData.products}
          settings={storeData.settings}
          activeCategory={activeCategory}
          activeSubCategory={activeSubCategory}
          searchQuery={searchQuery}
          countryCode={countryCode}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            setActiveSubCategory('All');
            window.scrollTo(0, 0);
          }}
          onSelectSubCategory={(sub) => {
            setActiveSubCategory(sub);
            setActiveCategory('All');
            window.scrollTo(0, 0);
          }}
          onSearchChange={setSearchQuery}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
        />
      )}

      {view === 'product' && selectedProduct && (
        <ProductDetailPage
          key={selectedProduct.id}
          product={selectedProduct}
          relatedProducts={storeData.products.filter(
            (p) => p.active && p.id !== selectedProduct.id
          )}
          settings={storeData.settings}
          countryCode={countryCode}
          cartCount={cartCount}
          promoCode={promoCode}
          wishlisted={wishlistIds.includes(selectedProduct.id)}
          onToggleWishlist={handleToggleWishlist}
          onApplyPromoCode={setPromoCode}
          onOpenCart={() => setCartOpen(true)}
          onBack={() => handleNavigateHome()}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
        />
      )}

      {(view === 'store' || view === 'product') && (
        <BrandFooter
          settings={storeData.settings}
          countryCode={countryCode}
          cartCount={cartCount}
          onCountryChange={setCountryCode}
          onSelectCategory={(cat) => {
            handleNavigateHome(cat, 'All');
          }}
          onSelectSubCategory={(sub) => {
            handleNavigateHome('All', sub);
          }}
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {view === 'checkout' && (
        <CheckoutPage
          items={cart}
          settings={storeData.settings}
          countryCode={countryCode}
          promoCode={promoCode}
          onPromoCodeChange={setPromoCode}
          onUpdateQty={handleUpdateQty}
          onBackToStore={() => handleNavigateHome('All', 'All')}
          onPlaceOrder={handlePlaceOrder}
        />
      )}

      {view === 'owner' && !ownerToken && (
        <OwnerAuthGate
          initialError={ownerAuthError}
          onAuthenticated={(token) => {
            setOwnerAuthError('');
            setOwnerToken(token);
          }}
          onExitToStore={() => {
            setOwnerAuthError('');
            handleNavigateHome('All', 'All');
          }}
        />
      )}

      {view === 'owner' && ownerToken && (
        <OwnerDashboard
          key={ownerInitialTab}
          products={storeData.products}
          dropshippers={storeData.dropshippers}
          orders={mergedOwnerOrders}
          settings={storeData.settings}
          newsletterSubscribers={storeData.newsletterSubscribers || []}
          ownerToken={ownerToken}
          storageMode={storeData.storageMode}
          cloudSyncEmail={cloudSyncEmail}
          cloudSyncCount={cloudOrders.length}
          cloudSyncLoading={cloudSyncLoading}
          cloudSyncError={cloudSyncError}
          onRefreshOrders={handleRefreshOwnerOrders}
          onConnectCloudSync={handleConnectCloudSync}
          onDisconnectCloudSync={handleDisconnectCloudSync}
          initialTab={ownerInitialTab}
          onExitOwner={() => handleNavigateHome('All', 'All')}
          onLockOwner={async () => {
            if (ownerToken) {
              try {
                await fetch('/api/owner/logout', {
                  method: 'POST',
                  headers: { Authorization: `Bearer ${ownerToken}` },
                });
              } catch {
                // Clear client state even if offline
              }
            }
            setOwnerToken(null);
            handleNavigateHome('All', 'All');
          }}
          onSaveProduct={handleSaveProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateDropshipper={handleUpdateDropshipper}
          onAddDropshipper={handleAddDropshipper}
          onImportFromDropshipper={handleImportFromDropshipper}
          onAddFeedItemToDropshipper={handleAddFeedItemToDropshipper}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onResendOrderEmails={handleResendOrderEmails}
          onUpdateSettings={handleUpdateSettings}
        />
      )}

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistProducts}
        settings={storeData.settings}
        countryCode={countryCode}
        onClose={() => setWishlistOpen(false)}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToBag={(product, size, color) => handleAddToCart(product, size, color, 1)}
        onSelectProduct={handleSelectProduct}
      />

      <CustomerAccountDrawer
        open={accountOpen}
        settings={storeData.settings}
        countryCode={countryCode}
        recentOrders={recentOrders}
        onCountryChange={setCountryCode}
        onClose={() => setAccountOpen(false)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        settings={storeData.settings}
        countryCode={countryCode}
        promoCode={promoCode}
        onPromoCodeChange={setPromoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          setView('checkout');
          window.scrollTo(0, 0);
        }}
      />
    </div>
  );
}
