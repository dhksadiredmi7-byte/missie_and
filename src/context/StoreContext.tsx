import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppLanguage,
  AppearanceMode,
  AppNotification,
  AppRoute,
  BrandConfig,
  BrandPreset,
  CartLine,
  CURRENCY_OPTIONS,
  CurrencyCode,
  DEFAULT_BRAND_CONFIG,
  DELIVERY_METHODS,
  DeliveryMethodId,
  EditorialPalette,
  FoodItem,
  HEADING_FONTS,
  HeadingFontOption,
  LookItem,
  OrderRecord,
  PaymentMethodId,
  UserProfile,
} from '../types/models';
import {
  DEFAULT_SAVED_FOOD_IDS,
  DEFAULT_SAVED_LOOK_IDS,
  DEFAULT_SAVED_POST_IDS,
  DEFAULT_SAVED_PRODUCT_IDS,
  getProductById,
  INITIAL_FOODS,
  INITIAL_LOOKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
} from '../data/repository';

const STORAGE_KEY = 'amishghar_state_v1';

interface PersistedState {
  onboardingCompleted: boolean;
  isSignedIn: boolean;
  user: UserProfile;
  language: AppLanguage;
  appearanceMode: AppearanceMode;
  brandConfig: BrandConfig;
  currency: CurrencyCode;
  newsletterSubscribed: boolean;
  biometricEnabled: boolean;
  pushVlogs: boolean;
  pushRestocks: boolean;
  pushOrders: boolean;
  savedLookIds: string[];
  savedPostIds: string[];
  savedProductIds: string[];
  savedFoodIds: string[];
  cart: CartLine[];
  orders: OrderRecord[];
  notifications: AppNotification[];
  clothesList: LookItem[];
  foodList: FoodItem[];
}

function getDefaultPersistedState(): PersistedState {
  return {
    onboardingCompleted: false,
    isSignedIn: false,
    user: {
      initials: 'AM',
      name: 'Ava Morgan',
      email: 'admin@amish.app',
      addressLine: '1840 Fillmore St, San Francisco, CA 94115',
    },
    language: 'EN',
    appearanceMode: 'LIGHT',
    brandConfig: DEFAULT_BRAND_CONFIG,
    currency: 'USD',
    newsletterSubscribed: false,
    biometricEnabled: false,
    pushVlogs: true,
    pushRestocks: true,
    pushOrders: true,
    savedLookIds: [...DEFAULT_SAVED_LOOK_IDS],
    savedPostIds: [...DEFAULT_SAVED_POST_IDS],
    savedProductIds: [...DEFAULT_SAVED_PRODUCT_IDS],
    savedFoodIds: [...DEFAULT_SAVED_FOOD_IDS],
    cart: [],
    orders: [...INITIAL_ORDERS],
    notifications: [...INITIAL_NOTIFICATIONS],
    clothesList: [...INITIAL_LOOKS],
    foodList: [...INITIAL_FOODS],
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultPersistedState();
    return {
      ...defaults,
      ...parsed,
      brandConfig: { ...defaults.brandConfig, ...(parsed.brandConfig ?? {}) },
      user: { ...defaults.user, ...(parsed.user ?? {}) },
    };
  } catch {
    return getDefaultPersistedState();
  }
}

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

interface StoreContextValue extends PersistedState {
  isDark: boolean;
  route: AppRoute;
  lookFilter: string;
  foodFilter: string;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  toastMessage: string | null;
  cartItemCount: number;
  cartSubtotalUsd: number;
  freeShippingThresholdUsd: number;
  qualifiesForFreeShipping: boolean;
  remainingForFreeShippingUsd: number;
  cartTotalUsd: number;
  savedTotalCount: number;
  unreadNotificationsCount: number;
  shippingUsd: (method?: DeliveryMethodId) => number;
  formatPrice: (usd: number) => string;
  navigate: (next: AppRoute, options?: { replace?: boolean }) => void;
  goBack: () => void;
  completeOnboarding: () => void;
  signIn: (email: string, fullName?: string) => void;
  signOut: () => void;
  setLanguage: (lang: AppLanguage) => void;
  setAppearance: (mode: AppearanceMode) => void;
  applyBrandPreset: (preset: BrandPreset) => void;
  updateBrandColors: (partial: Partial<Pick<BrandConfig, 'primaryHex' | 'secondaryHex' | 'tintHex'>>) => void;
  updateBrandGlow: (glowPercent: number) => void;
  updateBrandRoundness: (roundnessPt: number) => void;
  updateHeadingFont: (font: HeadingFontOption) => void;
  resetBrandConfig: () => void;
  setCurrency: (code: CurrencyCode) => void;
  toggleNewsletter: () => void;
  toggleBiometric: () => void;
  setPushSetting: (partial: Partial<Pick<PersistedState, 'pushVlogs' | 'pushRestocks' | 'pushOrders'>>) => void;
  toggleSaveLook: (id: string) => void;
  toggleSavePost: (id: string) => void;
  toggleSaveProduct: (id: string) => void;
  toggleSaveFood: (id: string) => void;
  setLookFilter: (filter: string) => void;
  setFoodFilter: (filter: string) => void;
  addToCart: (productId: string, colorName?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, colorName: string, delta: number) => void;
  removeCartLine: (productId: string, colorName: string) => void;
  setDeliveryMethod: (method: DeliveryMethodId) => void;
  setPaymentMethod: (method: PaymentMethodId) => void;
  updateAddress: (newAddress: string) => void;
  placeDemoOrder: () => OrderRecord | null;
  markAllNotificationsRead: () => void;
  addClothItem: (item: {
    title: string;
    category: string;
    season: string;
    priceTaka: number;
    note: string;
    imageUri?: string;
  }) => void;
  addFoodItem: (item: {
    name: string;
    category: string;
    priceTaka: number;
    prepInfo: string;
    description: string;
    imageUri?: string;
  }) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [history, setHistory] = useState<AppRoute[]>(() => {
    const initial = loadState();
    if (!initial.onboardingCompleted) return [{ name: 'onboarding' }];
    if (!initial.isSignedIn) return [{ name: 'sign_in' }];
    return [{ name: 'home' }];
  });
  const [lookFilter, setLookFilter] = useState('All');
  const [foodFilter, setFoodFilter] = useState('All');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('APPLE_PAY');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark =
    state.appearanceMode === 'DARK' ? true : state.appearanceMode === 'LIGHT' ? false : systemDark;

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors (e.g. very large data URLs)
    }
  }, [state]);

  // Apply dynamic theme & brand customizer tokens to :root
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const cfg = state.brandConfig;
    const effectivePrimary =
      isDark && hexLuminance(cfg.primaryHex) < 0.2 ? '#F1E6D8' : cfg.primaryHex;
    const onPrimary = hexLuminance(effectivePrimary) > 0.45 ? '#1E1611' : '#FBF7F1';
    const fontMeta = HEADING_FONTS.find((f) => f.id === cfg.headingFont) ?? HEADING_FONTS[0];

    root.style.setProperty('--mg-primary', effectivePrimary);
    root.style.setProperty('--mg-on-primary', onPrimary);
    root.style.setProperty('--mg-secondary', cfg.secondaryHex);
    root.style.setProperty('--mg-tint', cfg.tintHex);
    root.style.setProperty('--mg-card-radius', `${Math.min(24, Math.max(8, cfg.roundnessPt * 0.8))}px`);
    root.style.setProperty('--mg-modal-radius', `${Math.min(28, Math.max(14, cfg.roundnessPt * 1.1))}px`);
    root.style.setProperty('--mg-glow-alpha', `${Math.min(0.4, Math.max(0, cfg.glowPercent / 100))}`);
    root.style.setProperty('--mg-heading-font', fontMeta.cssFamily);
  }, [isDark, state.brandConfig]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const route = history[history.length - 1] ?? { name: 'home' };

  const navigate = useCallback((next: AppRoute, options?: { replace?: boolean }) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setHistory((prev) => {
      if (options?.replace) return [next];
      const top = prev[prev.length - 1];
      if (top && JSON.stringify(top) === JSON.stringify(next)) return prev;
      // Keep main tab switching clean
      const mainNames = new Set(['home', 'looks', 'food', 'add', 'about']);
      if (mainNames.has(next.name) && mainNames.has(top?.name ?? '')) {
        return next.name === 'home' ? [next] : [{ name: 'home' }, next];
      }
      return [...prev, next];
    });
  }, []);

  const goBack = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ name: 'home' }]));
  }, []);

  const showToast = useCallback((msg: string) => setToastMessage(msg), []);
  const clearToast = useCallback(() => setToastMessage(null), []);

  const cartItemCount = useMemo(() => state.cart.reduce((s, l) => s + l.quantity, 0), [state.cart]);
  const cartSubtotalUsd = useMemo(
    () =>
      state.cart.reduce((sum, line) => {
        const p = getProductById(line.productId);
        return sum + (p?.priceUsd ?? 0) * line.quantity;
      }, 0),
    [state.cart]
  );

  const freeShippingThresholdUsd = 75;
  const qualifiesForFreeShipping = cartSubtotalUsd >= freeShippingThresholdUsd;
  const remainingForFreeShippingUsd = Math.max(0, freeShippingThresholdUsd - cartSubtotalUsd);

  const shippingUsd = useCallback(
    (method: DeliveryMethodId = deliveryMethod) => {
      if (state.cart.length === 0) return 0;
      const opt = DELIVERY_METHODS.find((m) => m.id === method) ?? DELIVERY_METHODS[0];
      return method === 'STANDARD' && qualifiesForFreeShipping ? 0 : opt.priceUsd;
    },
    [state.cart.length, deliveryMethod, qualifiesForFreeShipping]
  );

  const cartTotalUsd = cartSubtotalUsd + shippingUsd();

  const formatPrice = useCallback(
    (usd: number) => {
      const opt = CURRENCY_OPTIONS.find((c) => c.code === state.currency) ?? CURRENCY_OPTIONS[0];
      const converted = usd * opt.rateFromUsd;
      if (opt.code === 'JPY') {
        return `${opt.symbol}${Math.round(converted).toLocaleString('en-US')}`;
      }
      return `${opt.symbol}${converted.toFixed(2)}`;
    },
    [state.currency]
  );

  const savedTotalCount =
    state.savedLookIds.length + state.savedPostIds.length + state.savedProductIds.length;
  const unreadNotificationsCount = state.notifications.filter((n) => n.isUnread).length;

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingCompleted: true }));
    setHistory([{ name: 'sign_in' }]);
  }, []);

  const signIn = useCallback((email: string, fullName?: string) => {
    setState((prev) => {
      const trimmedEmail = email.trim() || 'admin@amish.app';
      const nextName = fullName?.trim() || prev.user.name;
      const initials = nextName
        .split(/\s+/)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .slice(0, 2)
        .join('') || 'AM';
      return {
        ...prev,
        onboardingCompleted: true,
        isSignedIn: true,
        user: { ...prev.user, email: trimmedEmail, name: nextName, initials },
      };
    });
    setHistory([{ name: 'home' }]);
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, isSignedIn: false }));
    setHistory([{ name: 'sign_in' }]);
  }, []);

  const setLanguage = useCallback((language: AppLanguage) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setAppearance = useCallback((appearanceMode: AppearanceMode) => {
    setState((prev) => ({ ...prev, appearanceMode }));
  }, []);

  const applyBrandPreset = useCallback((preset: BrandPreset) => {
    setState((prev) => ({
      ...prev,
      brandConfig: {
        presetName: preset.label,
        primaryHex: preset.primaryHex,
        secondaryHex: preset.secondaryHex,
        tintHex: preset.tintHex,
        glowPercent: preset.glowPercent,
        roundnessPt: preset.roundnessPt,
        headingFont: preset.headingFont,
      },
    }));
  }, []);

  const updateBrandColors = useCallback(
    (partial: Partial<Pick<BrandConfig, 'primaryHex' | 'secondaryHex' | 'tintHex'>>) => {
      setState((prev) => ({
        ...prev,
        brandConfig: { ...prev.brandConfig, presetName: 'Custom', ...partial },
      }));
    },
    []
  );

  const updateBrandGlow = useCallback((glowPercent: number) => {
    setState((prev) => ({
      ...prev,
      brandConfig: { ...prev.brandConfig, glowPercent: Math.min(40, Math.max(0, glowPercent)) },
    }));
  }, []);

  const updateBrandRoundness = useCallback((roundnessPt: number) => {
    setState((prev) => ({
      ...prev,
      brandConfig: { ...prev.brandConfig, roundnessPt: Math.min(28, Math.max(8, roundnessPt)) },
    }));
  }, []);

  const updateHeadingFont = useCallback((headingFont: HeadingFontOption) => {
    setState((prev) => ({ ...prev, brandConfig: { ...prev.brandConfig, headingFont } }));
  }, []);

  const resetBrandConfig = useCallback(() => {
    setState((prev) => ({ ...prev, brandConfig: DEFAULT_BRAND_CONFIG }));
    showToast('Brand settings reset to Espresso');
  }, [showToast]);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const toggleNewsletter = useCallback(() => {
    setState((prev) => {
      const next = !prev.newsletterSubscribed;
      setToastMessage(next ? 'Subscribed to AmishGhar updates' : 'Unsubscribed from newsletter');
      return { ...prev, newsletterSubscribed: next };
    });
  }, []);

  const toggleBiometric = useCallback(() => {
    setState((prev) => ({ ...prev, biometricEnabled: !prev.biometricEnabled }));
  }, []);

  const setPushSetting = useCallback(
    (partial: Partial<Pick<PersistedState, 'pushVlogs' | 'pushRestocks' | 'pushOrders'>>) => {
      setState((prev) => ({ ...prev, ...partial }));
    },
    []
  );

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const toggleSaveLook = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedLookIds: toggleId(prev.savedLookIds, id) }));
  }, []);

  const toggleSavePost = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedPostIds: toggleId(prev.savedPostIds, id) }));
  }, []);

  const toggleSaveProduct = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedProductIds: toggleId(prev.savedProductIds, id) }));
  }, []);

  const toggleSaveFood = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedFoodIds: toggleId(prev.savedFoodIds, id) }));
  }, []);

  const addToCart = useCallback((productId: string, colorName?: string, quantity = 1) => {
    const product = getProductById(productId);
    if (!product) return;
    const resolvedColor = colorName || product.colors[0]?.name || 'Default';
    setState((prev) => {
      const idx = prev.cart.findIndex(
        (l) => l.productId === productId && l.colorName === resolvedColor
      );
      const nextCart =
        idx >= 0
          ? prev.cart.map((l, i) => (i === idx ? { ...l, quantity: l.quantity + quantity } : l))
          : [...prev.cart, { productId, colorName: resolvedColor, quantity }];
      return { ...prev, cart: nextCart };
    });
    setToastMessage(`Added ${product.name} to bag`);
  }, []);

  const updateCartQuantity = useCallback((productId: string, colorName: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((l) =>
          l.productId === productId && l.colorName === colorName
            ? { ...l, quantity: l.quantity + delta }
            : l
        )
        .filter((l) => l.quantity > 0),
    }));
  }, []);

  const removeCartLine = useCallback((productId: string, colorName: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((l) => !(l.productId === productId && l.colorName === colorName)),
    }));
  }, []);

  const updateAddress = useCallback((newAddress: string) => {
    if (!newAddress.trim()) return;
    setState((prev) => ({ ...prev, user: { ...prev.user, addressLine: newAddress.trim() } }));
  }, []);

  const placeDemoOrder = useCallback((): OrderRecord | null => {
    if (state.cart.length === 0) return null;
    const summary = state.cart
      .map((line) => {
        const name = getProductById(line.productId)?.name ?? 'Piece';
        return line.quantity > 1 ? `${line.quantity}× ${name}` : name;
      })
      .join(' · ');
    const dateStr = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const order: OrderRecord = {
      id: `MS-${4100 + state.orders.length * 7}`,
      date: dateStr,
      status: 'Processing',
      itemsSummary: summary,
      totalUsd: cartTotalUsd,
      itemCount: cartItemCount,
    };
    const notification: AppNotification = {
      id: `n-order-${Date.now()}`,
      title: `Order ${order.id} confirmed`,
      body: `Demo order placed for ${formatPrice(order.totalUsd)}. Nothing was charged.`,
      timeAgo: 'Just now',
      isUnread: true,
      routeHint: 'orders',
    };
    setState((prev) => ({
      ...prev,
      cart: [],
      orders: [order, ...prev.orders],
      notifications: [notification, ...prev.notifications],
    }));
    return order;
  }, [state.cart, state.orders.length, cartTotalUsd, cartItemCount, formatPrice]);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isUnread: false })),
    }));
  }, []);

  const addClothItem = useCallback(
    (item: {
      title: string;
      category: string;
      season: string;
      priceTaka: number;
      note: string;
      imageUri?: string;
    }) => {
      const palettes: EditorialPalette[] = [
        { startHex: '#4E6570', midHex: '#9EB0B5', endHex: '#E9DFD1', accentHex: '#24343B', motif: 'coast' },
        { startHex: '#4C3A2E', midHex: '#8C705B', endHex: '#E2D3C2', accentHex: '#2A1F19', motif: 'knit' },
        { startHex: '#7B5C41', midHex: '#B89675', endHex: '#EBDCCB', accentHex: '#322316', motif: 'tailor' },
        { startHex: '#8C6239', midHex: '#C79B68', endHex: '#F2E2C9', accentHex: '#3E2613', motif: 'evening' },
      ];
      setState((prev) => {
        const next: LookItem = {
          id: `cloth-${Date.now()}`,
          title: item.title.trim(),
          category: item.category,
          season: item.season || 'All Season',
          date: new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          }),
          likes: 'New arrival',
          stylingNote:
            item.note.trim() || `Freshly added to AmishGhar — available at ৳${item.priceTaka}.`,
          productIds: ['riviera-sunglasses'],
          palette: palettes[prev.clothesList.length % palettes.length],
          heightRatio: 1.18,
          priceTaka: item.priceTaka,
          imageUri: item.imageUri?.trim() || undefined,
        };
        setToastMessage(`Added "${next.title}" to Looks (৳${next.priceTaka})`);
        return { ...prev, clothesList: [next, ...prev.clothesList] };
      });
    },
    []
  );

  const addFoodItem = useCallback(
    (item: {
      name: string;
      category: string;
      priceTaka: number;
      prepInfo: string;
      description: string;
      imageUri?: string;
    }) => {
      const palettes: EditorialPalette[] = [
        { startHex: '#7B4A1E', midHex: '#C4863A', endHex: '#F2DCB8', accentHex: '#3E220C', motif: 'sun' },
        { startHex: '#8C5A3C', midHex: '#C89B7B', endHex: '#F5E6D8', accentHex: '#3A2214', motif: 'bottle' },
        { startHex: '#6B3F22', midHex: '#B07241', endHex: '#EAD0B0', accentHex: '#2D190C', motif: 'arch' },
        { startHex: '#A66B1F', midHex: '#E0A44B', endHex: '#F9EAC8', accentHex: '#472A08', motif: 'market' },
      ];
      setState((prev) => {
        const next: FoodItem = {
          id: `food-${Date.now()}`,
          name: item.name.trim(),
          category: item.category,
          priceTaka: item.priceTaka,
          prepInfo: item.prepInfo.trim() || 'Freshly made',
          description: item.description.trim() || 'Homemade Amish Food specialty from AmishGhar.',
          palette: palettes[prev.foodList.length % palettes.length],
          imageUri: item.imageUri?.trim() || undefined,
        };
        setToastMessage(`Added "${next.name}" to Amish Food (৳${next.priceTaka})`);
        return { ...prev, foodList: [next, ...prev.foodList] };
      });
    },
    []
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = getDefaultPersistedState();
    setState({ ...fresh, onboardingCompleted: true, isSignedIn: true });
    setLookFilter('All');
    setFoodFilter('All');
    setDeliveryMethod('STANDARD');
    setPaymentMethod('APPLE_PAY');
    setToastMessage('Demo data reset');
  }, []);

  const value: StoreContextValue = {
    ...state,
    isDark,
    route,
    lookFilter,
    foodFilter,
    deliveryMethod,
    paymentMethod,
    toastMessage,
    cartItemCount,
    cartSubtotalUsd,
    freeShippingThresholdUsd,
    qualifiesForFreeShipping,
    remainingForFreeShippingUsd,
    cartTotalUsd,
    savedTotalCount,
    unreadNotificationsCount,
    shippingUsd,
    formatPrice,
    navigate,
    goBack,
    completeOnboarding,
    signIn,
    signOut,
    setLanguage,
    setAppearance,
    applyBrandPreset,
    updateBrandColors,
    updateBrandGlow,
    updateBrandRoundness,
    updateHeadingFont,
    resetBrandConfig,
    setCurrency,
    toggleNewsletter,
    toggleBiometric,
    setPushSetting,
    toggleSaveLook,
    toggleSavePost,
    toggleSaveProduct,
    toggleSaveFood,
    setLookFilter,
    setFoodFilter,
    addToCart,
    updateCartQuantity,
    removeCartLine,
    setDeliveryMethod,
    setPaymentMethod,
    updateAddress,
    placeDemoOrder,
    markAllNotificationsRead,
    addClothItem,
    addFoodItem,
    showToast,
    clearToast,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
