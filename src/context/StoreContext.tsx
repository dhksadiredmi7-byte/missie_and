import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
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
  INITIAL_PRODUCTS,
  TRAVEL_POSTS,
} from '../data/repository';
import { BUSINESS_INFO } from '../data/businessInfo';
import {
  authenticateWithCredentials,
  registerWithCredentials,
  updateAccountPassword,
} from '../utils/authStore';

const STATE_STORAGE_KEY = 'amishghar_app_state_v2';
const LEGACY_ONBOARDING_KEY = 'amishghar_local_prefs_v1';

const VALID_CLOTH_CATEGORIES = new Set(['Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work']);
const VALID_FOOD_CATEGORIES = new Set(['Traditional', 'Snacks', 'Sweets', 'Drinks']);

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

function getDefaultUser(): UserProfile {
  return {
    initials: 'AG',
    name: 'Guest',
    email: '',
    addressLine: BUSINESS_INFO.fullAddress,
  };
}

function getDefaultPersistedState(): PersistedState {
  return {
    onboardingCompleted: false,
    isSignedIn: false,
    user: getDefaultUser(),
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

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function sanitizeHex(hex: string, fallback: string): string {
  return /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : fallback;
}

function sanitizeBrandConfig(cfg: Partial<BrandConfig> | undefined): BrandConfig {
  return {
    presetName: clampString(cfg?.presetName || DEFAULT_BRAND_CONFIG.presetName, 40) || 'Espresso',
    primaryHex: sanitizeHex(cfg?.primaryHex || '', DEFAULT_BRAND_CONFIG.primaryHex),
    secondaryHex: sanitizeHex(cfg?.secondaryHex || '', DEFAULT_BRAND_CONFIG.secondaryHex),
    tintHex: sanitizeHex(cfg?.tintHex || '', DEFAULT_BRAND_CONFIG.tintHex),
    glowPercent: Math.min(40, Math.max(0, Number(cfg?.glowPercent ?? DEFAULT_BRAND_CONFIG.glowPercent))),
    roundnessPt: Math.min(28, Math.max(8, Number(cfg?.roundnessPt ?? DEFAULT_BRAND_CONFIG.roundnessPt))),
    headingFont:
      cfg?.headingFont === 'PLAYFAIR' || cfg?.headingFont === 'FRAUNCES' || cfg?.headingFont === 'JAKARTA'
        ? cfg.headingFont
        : DEFAULT_BRAND_CONFIG.headingFont,
  };
}

function makeInitials(name: string): string {
  const cleaned = name
    .trim()
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 4);
  return cleaned || 'AG';
}

function safeDocId(prefix: string): string {
  return `${prefix}-${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function loadPersistedState(): PersistedState {
  const defaults = getDefaultPersistedState();
  try {
    const legacyOnboarded = localStorage.getItem(LEGACY_ONBOARDING_KEY) === 'onboarded';
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) {
      return {
        ...defaults,
        onboardingCompleted: legacyOnboarded,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const rawAddr = typeof parsed.user?.addressLine === 'string' ? parsed.user.addressLine.trim() : '';
    const addressLine =
      rawAddr && rawAddr !== 'Dhaka, Bangladesh' ? rawAddr : BUSINESS_INFO.fullAddress;

    return {
      onboardingCompleted: Boolean(parsed.onboardingCompleted ?? legacyOnboarded),
      isSignedIn: Boolean(parsed.isSignedIn),
      user: {
        name:
          typeof parsed.user?.name === 'string' && parsed.user.name.trim()
            ? parsed.user.name
            : defaults.user.name,
        email: typeof parsed.user?.email === 'string' ? parsed.user.email : defaults.user.email,
        initials:
          typeof parsed.user?.initials === 'string' && parsed.user.initials.trim()
            ? parsed.user.initials
            : defaults.user.initials,
        addressLine,
      },
      language: parsed.language === 'BN' ? 'BN' : 'EN',
      appearanceMode:
        parsed.appearanceMode === 'SYSTEM' || parsed.appearanceMode === 'DARK'
          ? parsed.appearanceMode
          : 'LIGHT',
      brandConfig: sanitizeBrandConfig(parsed.brandConfig),
      currency:
        parsed.currency === 'USD' ||
        parsed.currency === 'EUR' ||
        parsed.currency === 'GBP' ||
        parsed.currency === 'AUD' ||
        parsed.currency === 'JPY'
          ? parsed.currency
          : 'USD',
      newsletterSubscribed: Boolean(parsed.newsletterSubscribed),
      biometricEnabled: Boolean(parsed.biometricEnabled),
      pushVlogs: typeof parsed.pushVlogs === 'boolean' ? parsed.pushVlogs : true,
      pushRestocks: typeof parsed.pushRestocks === 'boolean' ? parsed.pushRestocks : true,
      pushOrders: typeof parsed.pushOrders === 'boolean' ? parsed.pushOrders : true,
      savedLookIds: Array.isArray(parsed.savedLookIds)
        ? parsed.savedLookIds
        : defaults.savedLookIds,
      savedPostIds: Array.isArray(parsed.savedPostIds)
        ? parsed.savedPostIds
        : defaults.savedPostIds,
      savedProductIds: Array.isArray(parsed.savedProductIds)
        ? parsed.savedProductIds
        : defaults.savedProductIds,
      savedFoodIds: Array.isArray(parsed.savedFoodIds)
        ? parsed.savedFoodIds
        : defaults.savedFoodIds,
      cart: Array.isArray(parsed.cart) ? parsed.cart : defaults.cart,
      orders: Array.isArray(parsed.orders) ? parsed.orders : defaults.orders,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : defaults.notifications,
      clothesList:
        Array.isArray(parsed.clothesList) && parsed.clothesList.length > 0
          ? parsed.clothesList.map((item) => {
              const def = INITIAL_LOOKS.find((l) => l.id === item.id);
              if (def && !item.imageUri && def.imageUri) {
                return { ...item, imageUri: def.imageUri };
              }
              return item;
            })
          : defaults.clothesList,
      foodList:
        Array.isArray(parsed.foodList) && parsed.foodList.length > 0
          ? parsed.foodList
          : defaults.foodList,
    };
  } catch {
    return defaults;
  }
}

interface StoreContextValue extends PersistedState {
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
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
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  continueAsGuest: () => void;
  clearAuthError: () => void;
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
  updateClothItem: (id: string, partial: Partial<LookItem>) => void;
  addFoodItem: (item: {
    name: string;
    category: string;
    priceTaka: number;
    prepInfo: string;
    description: string;
    imageUri?: string;
  }) => void;
  updateFoodItem: (id: string, partial: Partial<FoodItem>) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [authReady] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [history, setHistory] = useState<AppRoute[]>(() => {
    const initial = loadPersistedState();
    if (!initial.onboardingCompleted) return [{ name: 'onboarding' }];
    return initial.isSignedIn ? [{ name: 'home' }] : [{ name: 'sign_in' }];
  });

  const [lookFilter, setLookFilter] = useState('All');
  const [foodFilter, setFoodFilter] = useState('All');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('APPLE_PAY');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Persist app state locally whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
      if (state.onboardingCompleted) {
        localStorage.setItem(LEGACY_ONBOARDING_KEY, 'onboarded');
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark =
    state.appearanceMode === 'DARK' ? true : state.appearanceMode === 'LIGHT' ? false : systemDark;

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

    root.style.setProperty('--mg-primary', effectivePrimary);
    root.style.setProperty('--mg-on-primary', onPrimary);
    root.style.setProperty('--mg-secondary', cfg.secondaryHex);
    root.style.setProperty('--mg-tint', cfg.tintHex);
    root.style.setProperty('--mg-card-radius', `${Math.min(24, Math.max(8, cfg.roundnessPt * 0.8))}px`);
    root.style.setProperty('--mg-modal-radius', `${Math.min(28, Math.max(14, cfg.roundnessPt * 1.1))}px`);
    root.style.setProperty('--mg-glow-alpha', `${Math.min(0.4, Math.max(0, cfg.glowPercent / 100))}`);
    const headingCss =
      HEADING_FONTS.find((f) => f.id === cfg.headingFont)?.cssFamily ??
      "'Outfit', 'Noto Sans Bengali', sans-serif";
    root.style.setProperty('--mg-heading-font', headingCss);
  }, [isDark, state.brandConfig]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const route = history[history.length - 1] ?? { name: 'home' };

  const navigate = useCallback((next: AppRoute, options?: { replace?: boolean }) => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setHistory((prev) => {
      if (options?.replace) return [next];
      const top = prev[prev.length - 1];
      if (top && JSON.stringify(top) === JSON.stringify(next)) return prev;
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
  const clearAuthError = useCallback(() => setAuthError(null), []);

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

  const savedTotalCount = useMemo(() => {
    const looksCount = state.clothesList.filter((l) => state.savedLookIds.includes(l.id)).length;
    const foodsCount = state.foodList.filter((f) => state.savedFoodIds.includes(f.id)).length;
    const postsCount = TRAVEL_POSTS.filter((p) => state.savedPostIds.includes(p.id)).length;
    const productsCount = INITIAL_PRODUCTS.filter((p) =>
      state.savedProductIds.includes(p.id)
    ).length;
    return looksCount + foodsCount + postsCount + productsCount;
  }, [
    state.clothesList,
    state.foodList,
    state.savedLookIds,
    state.savedFoodIds,
    state.savedPostIds,
    state.savedProductIds,
  ]);
  const unreadNotificationsCount = state.notifications.filter((n) => n.isUnread).length;

  const completeOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, onboardingCompleted: true }));
    setHistory([{ name: state.isSignedIn ? 'home' : 'sign_in' }]);
  }, [state.isSignedIn]);

  const completeSessionSignIn = useCallback((rawName: string, rawEmail: string, welcomePrefix: string) => {
    const cleanEmail = clampString(rawEmail, 120);
    const displayName =
      clampString(rawName, 80)
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(' ') || 'Member';
    const initials = makeInitials(displayName);
    setAuthError(null);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      isSignedIn: true,
      user: {
        ...prev.user,
        name: displayName,
        email: cleanEmail,
        initials,
      },
    }));
    setHistory([{ name: 'home' }]);
    setToastMessage(`${welcomePrefix}, ${displayName}`);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      setAuthError(null);
      setAuthLoading(true);
      try {
        const result = await authenticateWithCredentials(email, password);
        if (!result.ok) {
          setAuthError(result.error);
          return { ok: false, error: result.error };
        }
        completeSessionSignIn(result.user.name, result.user.email, 'Welcome back');
        return { ok: true };
      } catch {
        const msg = 'Unable to sign in right now. Please try again.';
        setAuthError(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthLoading(false);
      }
    },
    [completeSessionSignIn]
  );

  const signUpWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      setAuthError(null);
      setAuthLoading(true);
      try {
        const result = await registerWithCredentials(name, email, password);
        if (!result.ok) {
          setAuthError(result.error);
          return { ok: false, error: result.error };
        }
        completeSessionSignIn(result.user.name, result.user.email, 'Welcome');
        return { ok: true };
      } catch {
        const msg = 'Unable to create account right now. Please try again.';
        setAuthError(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthLoading(false);
      }
    },
    [completeSessionSignIn]
  );

  const resetPassword = useCallback(
    async (email: string, newPassword: string): Promise<{ ok: boolean; error?: string }> => {
      setAuthError(null);
      setAuthLoading(true);
      try {
        const result = await updateAccountPassword(email, newPassword);
        if (!result.ok) {
          setAuthError(result.error);
          return { ok: false, error: result.error };
        }
        setToastMessage('Password updated — you can now sign in');
        return { ok: true };
      } catch {
        const msg = 'Unable to update password right now.';
        setAuthError(msg);
        return { ok: false, error: msg };
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const continueAsGuest = useCallback(() => {
    setAuthError(null);
    setState((prev) => ({
      ...prev,
      onboardingCompleted: true,
      isSignedIn: true,
      user: {
        ...prev.user,
        name: 'AmishGhar Guest',
        email: prev.user.email || BUSINESS_INFO.email,
        initials: 'AG',
      },
    }));
    setHistory([{ name: 'home' }]);
    setToastMessage('Welcome to AmishGhar');
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isSignedIn: false,
    }));
    setHistory([{ name: 'sign_in' }]);
    setToastMessage('Signed out');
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
          ? prev.cart.map((l, i) =>
              i === idx ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l
            )
          : [...prev.cart, { productId, colorName: resolvedColor, quantity: Math.min(99, quantity) }];
      return { ...prev, cart: nextCart };
    });
    setToastMessage(`Added ${product.name} to bag`);
  }, []);

  const updateCartQuantity = useCallback(
    (productId: string, colorName: string, delta: number) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart
          .map((l) =>
            l.productId === productId && l.colorName === colorName
              ? { ...l, quantity: Math.min(99, l.quantity + delta) }
              : l
          )
          .filter((l) => l.quantity > 0),
      }));
    },
    []
  );

  const removeCartLine = useCallback((productId: string, colorName: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((l) => !(l.productId === productId && l.colorName === colorName)),
    }));
  }, []);

  const updateAddress = useCallback((newAddress: string) => {
    const trimmed = clampString(newAddress, 200);
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, addressLine: trimmed },
    }));
  }, []);

  const placeDemoOrder = useCallback((): OrderRecord | null => {
    if (state.cart.length === 0) return null;
    const summary = clampString(
      state.cart
        .map((line) => {
          const name = getProductById(line.productId)?.name ?? 'Piece';
          return line.quantity > 1 ? `${line.quantity}× ${name}` : name;
        })
        .join(' · '),
      300
    );
    const dateStr = clampString(
      new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      40
    );
    const orderCode = `MS-${4100 + state.orders.length * 7}`;
    const safeTotal = Math.min(1000000, Math.max(0, Number(cartTotalUsd.toFixed(2))));
    const safeItemCount = Math.min(500, Math.max(1, Math.round(cartItemCount)));
    const order: OrderRecord = {
      id: orderCode,
      date: dateStr,
      status: 'Processing',
      itemsSummary: summary,
      totalUsd: safeTotal,
      itemCount: safeItemCount,
    };

    const notification: AppNotification = {
      id: safeDocId('notif'),
      title: clampString(`Order ${orderCode} confirmed`, 100),
      body: clampString(`Order placed for ${formatPrice(safeTotal)}.`, 300),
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
      const safeTitle = clampString(item.title, 100);
      if (!safeTitle) return;
      const safeCategory = VALID_CLOTH_CATEGORIES.has(item.category) ? item.category : 'Women';
      const safeSeason = clampString(item.season || 'All Season', 40) || 'All Season';
      const safePrice = Math.min(1000000, Math.max(0, Number(item.priceTaka) || 0));
      const safeDate = clampString(
        new Date().toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }),
        40
      );
      const safeNote = clampString(
        item.note.trim() || `Freshly added to AmishGhar — available at ৳${safePrice}.`,
        500
      );
      const palette = palettes[state.clothesList.length % palettes.length];

      const next: LookItem = {
        id: safeDocId('cloth'),
        title: safeTitle,
        category: safeCategory,
        season: safeSeason,
        date: safeDate,
        likes: 'New arrival',
        stylingNote: safeNote,
        productIds: ['riviera-sunglasses'],
        palette,
        heightRatio: 1.18,
        priceTaka: safePrice,
        imageUri: item.imageUri?.trim() || undefined,
      };

      setState((prev) => ({ ...prev, clothesList: [next, ...prev.clothesList] }));
      setToastMessage(`Saved "${safeTitle}" to Looks (৳${safePrice})`);
    },
    [state.clothesList.length]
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
      const safeName = clampString(item.name, 100);
      if (!safeName) return;
      const safeCategory = VALID_FOOD_CATEGORIES.has(item.category) ? item.category : 'Traditional';
      const safePrice = Math.min(1000000, Math.max(0, Number(item.priceTaka) || 0));
      const safePrep = clampString(item.prepInfo.trim() || 'Freshly made', 100) || 'Freshly made';
      const safeDesc = clampString(
        item.description.trim() || 'Homemade Amish Food specialty from AmishGhar.',
        500
      );
      const palette = palettes[state.foodList.length % palettes.length];

      const next: FoodItem = {
        id: safeDocId('food'),
        name: safeName,
        category: safeCategory,
        priceTaka: safePrice,
        prepInfo: safePrep,
        description: safeDesc,
        palette,
        imageUri: item.imageUri?.trim() || undefined,
      };

      setState((prev) => ({ ...prev, foodList: [next, ...prev.foodList] }));
      setToastMessage(`Saved "${safeName}" to Amish Food (৳${safePrice})`);
    },
    [state.foodList.length]
  );

  const updateClothItem = useCallback(
    (id: string, partial: Partial<LookItem>) => {
      setState((prev) => ({
        ...prev,
        clothesList: prev.clothesList.map((item) => {
          if (item.id !== id) return item;
          const updated = { ...item, ...partial };
          if (partial.priceTaka !== undefined) {
            updated.priceTaka = Math.min(1000000, Math.max(0, Number(partial.priceTaka) || 0));
          }
          if (partial.title !== undefined) {
            updated.title = clampString(partial.title, 100) || item.title;
          }
          if (partial.stylingNote !== undefined) {
            updated.stylingNote = clampString(partial.stylingNote, 500);
          }
          return updated;
        }),
      }));
      setToastMessage('Updated clothing item successfully');
    },
    []
  );

  const updateFoodItem = useCallback(
    (id: string, partial: Partial<FoodItem>) => {
      setState((prev) => ({
        ...prev,
        foodList: prev.foodList.map((item) => {
          if (item.id !== id) return item;
          const updated = { ...item, ...partial };
          if (partial.priceTaka !== undefined) {
            updated.priceTaka = Math.min(1000000, Math.max(0, Number(partial.priceTaka) || 0));
          }
          if (partial.name !== undefined) {
            updated.name = clampString(partial.name, 100) || item.name;
          }
          if (partial.description !== undefined) {
            updated.description = clampString(partial.description, 500);
          }
          return updated;
        }),
      }));
      setToastMessage('Updated food item successfully');
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultPersistedState();
    setState((prev) => ({
      ...fresh,
      onboardingCompleted: true,
      isSignedIn: prev.isSignedIn,
      user: prev.user,
    }));
    setLookFilter('All');
    setFoodFilter('All');
    setDeliveryMethod('STANDARD');
    setPaymentMethod('APPLE_PAY');
    setToastMessage('Preferences & added items reset');
  }, []);

  const value: StoreContextValue = {
    ...state,
    authReady,
    authLoading,
    authError,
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
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    continueAsGuest,
    clearAuthError,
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
    updateClothItem,
    updateFoodItem,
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
