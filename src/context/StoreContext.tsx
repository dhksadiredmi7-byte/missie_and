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
  CartItemType,
  CartLine,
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
  INITIAL_FOODS,
  INITIAL_LOOKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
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

const LEGACY_TEMPLATE_LOOK_IDS = new Set([
  'seaside-linen',
  'cafe-knit',
  'camel-suit',
  'city-trench',
  'golden-hour-slip',
  'market-day',
]);

const LEGACY_TEMPLATE_NOTIF_IDS = new Set(['n1', 'n2', 'n3']);

interface PersistedState {
  onboardingCompleted: boolean;
  isSignedIn: boolean;
  user: UserProfile;
  language: AppLanguage;
  appearanceMode: AppearanceMode;
  brandConfig: BrandConfig;
  newsletterSubscribed: boolean;
  biometricEnabled: boolean;
  pushDrops: boolean;
  pushRestocks: boolean;
  pushOrders: boolean;
  savedLookIds: string[];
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
    newsletterSubscribed: false,
    biometricEnabled: false,
    pushDrops: true,
    pushRestocks: true,
    pushOrders: true,
    savedLookIds: [...DEFAULT_SAVED_LOOK_IDS],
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
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      pushVlogs?: boolean;
      orders?: Array<Partial<OrderRecord> & { totalUsd?: number }>;
      cart?: Array<Partial<CartLine>>;
    };
    const rawAddr = typeof parsed.user?.addressLine === 'string' ? parsed.user.addressLine.trim() : '';
    const addressLine =
      rawAddr && rawAddr !== 'Dhaka, Bangladesh' ? rawAddr : BUSINESS_INFO.fullAddress;

    // Migrate clothesList: preserve user-created custom entries, replace legacy template looks
    const parsedClothes = Array.isArray(parsed.clothesList) ? parsed.clothesList : [];
    const customClothes = parsedClothes.filter(
      (item) => item && typeof item.id === 'string' && !LEGACY_TEMPLATE_LOOK_IDS.has(item.id)
    );
    const hasUpdatedDefaults = parsedClothes.some((item) =>
      INITIAL_LOOKS.some((d) => d.id === item.id)
    );
    const migratedClothes: LookItem[] = hasUpdatedDefaults
      ? parsedClothes
          .filter((item) => !LEGACY_TEMPLATE_LOOK_IDS.has(item.id))
          .map((item) => {
            const def = INITIAL_LOOKS.find((l) => l.id === item.id);
            if (def && !item.imageUri && def.imageUri) {
              return { ...item, imageUri: def.imageUri };
            }
            return item;
          })
      : [...customClothes, ...INITIAL_LOOKS];

    // Migrate foodList: backfill missing images from INITIAL_FOODS
    const parsedFoods = Array.isArray(parsed.foodList) && parsed.foodList.length > 0
      ? parsed.foodList.map((item) => {
          const def = INITIAL_FOODS.find((f) => f.id === item.id);
          if (def && !item.imageUri && def.imageUri) {
            return { ...item, imageUri: def.imageUri };
          }
          return item;
        })
      : defaults.foodList;

    // Migrate cart: drop legacy USD template product lines
    const migratedCart: CartLine[] = Array.isArray(parsed.cart)
      ? parsed.cart
          .filter(
            (l): l is CartLine =>
              Boolean(l) &&
              (l.itemType === 'look' || l.itemType === 'food') &&
              typeof l.itemId === 'string' &&
              typeof l.quantity === 'number' &&
              l.quantity > 0
          )
          .map((l) => ({
            itemType: l.itemType,
            itemId: l.itemId,
            optionLabel: typeof l.optionLabel === 'string' ? l.optionLabel : 'Standard',
            quantity: Math.min(99, Math.max(1, Math.round(l.quantity))),
          }))
      : [];

    // Migrate orders: drop legacy MS-4082 USD records and convert any existing orders cleanly
    const migratedOrders: OrderRecord[] = Array.isArray(parsed.orders)
      ? parsed.orders
          .filter((o) => Boolean(o) && typeof o.id === 'string' && !o.id.startsWith('MS-'))
          .map((rawOrder) => {
            const o = rawOrder as Partial<OrderRecord> & { totalUsd?: number };
            return {
              id: o.id || 'AG-1042',
              date: typeof o.date === 'string' ? o.date : 'Recent',
              status: typeof o.status === 'string' ? o.status : 'Processing',
              itemsSummary: typeof o.itemsSummary === 'string' ? o.itemsSummary : 'AmishGhar Order',
              totalTaka:
                typeof o.totalTaka === 'number'
                  ? o.totalTaka
                  : Math.round((o.totalUsd ?? 1) * 100),
              itemCount: typeof o.itemCount === 'number' ? o.itemCount : 1,
            };
          })
      : defaults.orders;

    // Migrate notifications: purge San Francisco / Paris template notifications
    const parsedNotifs = Array.isArray(parsed.notifications) ? parsed.notifications : [];
    const cleanedNotifs = parsedNotifs.filter(
      (n) =>
        n &&
        typeof n.id === 'string' &&
        !LEGACY_TEMPLATE_NOTIF_IDS.has(n.id) &&
        !n.body?.includes('San Francisco') &&
        !n.body?.includes('Paris') &&
        !n.title?.includes('Ambre Soleil')
    );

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
      newsletterSubscribed: Boolean(parsed.newsletterSubscribed),
      biometricEnabled: Boolean(parsed.biometricEnabled),
      pushDrops:
        typeof parsed.pushDrops === 'boolean'
          ? parsed.pushDrops
          : typeof parsed.pushVlogs === 'boolean'
          ? parsed.pushVlogs
          : true,
      pushRestocks: typeof parsed.pushRestocks === 'boolean' ? parsed.pushRestocks : true,
      pushOrders: typeof parsed.pushOrders === 'boolean' ? parsed.pushOrders : true,
      savedLookIds: Array.isArray(parsed.savedLookIds)
        ? parsed.savedLookIds.map((id) => (id === 'golden-hour-slip' ? 'festive-evening-drape' : id))
        : defaults.savedLookIds,
      savedFoodIds: Array.isArray(parsed.savedFoodIds)
        ? parsed.savedFoodIds
        : defaults.savedFoodIds,
      cart: migratedCart,
      orders: migratedOrders.length > 0 ? migratedOrders : defaults.orders,
      notifications: cleanedNotifs.length > 0 ? cleanedNotifs : defaults.notifications,
      clothesList: migratedClothes.length > 0 ? migratedClothes : defaults.clothesList,
      foodList: parsedFoods,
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
  cartSubtotalTaka: number;
  freeShippingThresholdTaka: number;
  qualifiesForFreeShipping: boolean;
  remainingForFreeShippingTaka: number;
  cartTotalTaka: number;
  savedTotalCount: number;
  unreadNotificationsCount: number;
  shippingTaka: (method?: DeliveryMethodId) => number;
  formatTaka: (amount: number) => string;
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
  toggleNewsletter: () => void;
  toggleBiometric: () => void;
  setPushSetting: (partial: Partial<Pick<PersistedState, 'pushDrops' | 'pushRestocks' | 'pushOrders'>>) => void;
  toggleSaveLook: (id: string) => void;
  toggleSaveFood: (id: string) => void;
  setLookFilter: (filter: string) => void;
  setFoodFilter: (filter: string) => void;
  addLookToCart: (lookId: string, optionLabel?: string, quantity?: number) => void;
  addFoodToCart: (foodId: string, optionLabel?: string, quantity?: number) => void;
  updateCartQuantity: (itemType: CartItemType, itemId: string, optionLabel: string, delta: number) => void;
  removeCartLine: (itemType: CartItemType, itemId: string, optionLabel: string) => void;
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('COD');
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

  const resolveCartItemPrice = useCallback(
    (line: CartLine): number => {
      if (line.itemType === 'look') {
        return state.clothesList.find((l) => l.id === line.itemId)?.priceTaka ?? 100;
      }
      return state.foodList.find((f) => f.id === line.itemId)?.priceTaka ?? 100;
    },
    [state.clothesList, state.foodList]
  );

  const cartItemCount = useMemo(() => state.cart.reduce((s, l) => s + l.quantity, 0), [state.cart]);
  const cartSubtotalTaka = useMemo(
    () => state.cart.reduce((sum, line) => sum + resolveCartItemPrice(line) * line.quantity, 0),
    [state.cart, resolveCartItemPrice]
  );

  const freeShippingThresholdTaka = 500;
  const qualifiesForFreeShipping = cartSubtotalTaka >= freeShippingThresholdTaka;
  const remainingForFreeShippingTaka = Math.max(0, freeShippingThresholdTaka - cartSubtotalTaka);

  const shippingTaka = useCallback(
    (method: DeliveryMethodId = deliveryMethod) => {
      if (state.cart.length === 0) return 0;
      const opt = DELIVERY_METHODS.find((m) => m.id === method) ?? DELIVERY_METHODS[0];
      return method === 'STANDARD' && qualifiesForFreeShipping ? 0 : opt.priceTaka;
    },
    [state.cart.length, deliveryMethod, qualifiesForFreeShipping]
  );

  const cartTotalTaka = cartSubtotalTaka + shippingTaka();

  const formatTaka = useCallback((amount: number) => {
    return `৳${Math.round(amount).toLocaleString('en-US')}`;
  }, []);

  const savedTotalCount = useMemo(() => {
    const looksCount = state.clothesList.filter((l) => state.savedLookIds.includes(l.id)).length;
    const foodsCount = state.foodList.filter((f) => state.savedFoodIds.includes(f.id)).length;
    return looksCount + foodsCount;
  }, [state.clothesList, state.foodList, state.savedLookIds, state.savedFoodIds]);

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

  const toggleNewsletter = useCallback(() => {
    setState((prev) => {
      const next = !prev.newsletterSubscribed;
      setToastMessage(next ? 'Subscribed to AmishGhar updates' : 'Unsubscribed from updates');
      return { ...prev, newsletterSubscribed: next };
    });
  }, []);

  const toggleBiometric = useCallback(() => {
    setState((prev) => ({ ...prev, biometricEnabled: !prev.biometricEnabled }));
  }, []);

  const setPushSetting = useCallback(
    (partial: Partial<Pick<PersistedState, 'pushDrops' | 'pushRestocks' | 'pushOrders'>>) => {
      setState((prev) => ({ ...prev, ...partial }));
    },
    []
  );

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const toggleSaveLook = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedLookIds: toggleId(prev.savedLookIds, id) }));
  }, []);

  const toggleSaveFood = useCallback((id: string) => {
    setState((prev) => ({ ...prev, savedFoodIds: toggleId(prev.savedFoodIds, id) }));
  }, []);

  const addLookToCart = useCallback(
    (lookId: string, optionLabel = 'Free Size', quantity = 1) => {
      const look = state.clothesList.find((l) => l.id === lookId);
      if (!look) return;
      const resolvedOption = optionLabel || look.sizes?.[0] || 'Free Size';
      setState((prev) => {
        const idx = prev.cart.findIndex(
          (l) => l.itemType === 'look' && l.itemId === lookId && l.optionLabel === resolvedOption
        );
        const nextCart =
          idx >= 0
            ? prev.cart.map((l, i) =>
                i === idx ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l
              )
            : [
                ...prev.cart,
                {
                  itemType: 'look' as const,
                  itemId: lookId,
                  optionLabel: resolvedOption,
                  quantity: Math.min(99, quantity),
                },
              ];
        return { ...prev, cart: nextCart };
      });
      setToastMessage(`Added ${look.title} (৳${look.priceTaka}) to bag`);
    },
    [state.clothesList]
  );

  const addFoodToCart = useCallback(
    (foodId: string, optionLabel = 'Regular', quantity = 1) => {
      const food = state.foodList.find((f) => f.id === foodId);
      if (!food) return;
      const resolvedOption = optionLabel || food.portions?.[0] || 'Regular';
      setState((prev) => {
        const idx = prev.cart.findIndex(
          (l) => l.itemType === 'food' && l.itemId === foodId && l.optionLabel === resolvedOption
        );
        const nextCart =
          idx >= 0
            ? prev.cart.map((l, i) =>
                i === idx ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l
              )
            : [
                ...prev.cart,
                {
                  itemType: 'food' as const,
                  itemId: foodId,
                  optionLabel: resolvedOption,
                  quantity: Math.min(99, quantity),
                },
              ];
        return { ...prev, cart: nextCart };
      });
      setToastMessage(`Added ${food.name} (৳${food.priceTaka}) to bag`);
    },
    [state.foodList]
  );

  const updateCartQuantity = useCallback(
    (itemType: CartItemType, itemId: string, optionLabel: string, delta: number) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart
          .map((l) =>
            l.itemType === itemType && l.itemId === itemId && l.optionLabel === optionLabel
              ? { ...l, quantity: Math.min(99, l.quantity + delta) }
              : l
          )
          .filter((l) => l.quantity > 0),
      }));
    },
    []
  );

  const removeCartLine = useCallback((itemType: CartItemType, itemId: string, optionLabel: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (l) => !(l.itemType === itemType && l.itemId === itemId && l.optionLabel === optionLabel)
      ),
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
          const name =
            line.itemType === 'look'
              ? state.clothesList.find((l) => l.id === line.itemId)?.title ?? 'Outfit'
              : state.foodList.find((f) => f.id === line.itemId)?.name ?? 'Amish Dish';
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
    const orderCode = `AG-${1050 + state.orders.length * 7}`;
    const safeTotal = Math.min(1000000, Math.max(0, Math.round(cartTotalTaka)));
    const safeItemCount = Math.min(500, Math.max(1, Math.round(cartItemCount)));
    const order: OrderRecord = {
      id: orderCode,
      date: dateStr,
      status: 'Preparing · Dhaka',
      itemsSummary: summary,
      totalTaka: safeTotal,
      itemCount: safeItemCount,
    };

    const notification: AppNotification = {
      id: safeDocId('notif'),
      title: clampString(`Order ${orderCode} confirmed`, 100),
      body: clampString(`Your AmishGhar order (${formatTaka(safeTotal)}) is being prepared.`, 300),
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
  }, [state.cart, state.clothesList, state.foodList, state.orders.length, cartTotalTaka, cartItemCount, formatTaka]);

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
          month: 'short',
          day: 'numeric',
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
        palette,
        heightRatio: 1.18,
        priceTaka: safePrice,
        sizes: ['S', 'M', 'L', 'XL'],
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
        portions: ['Regular', 'Family Pack'],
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
    setPaymentMethod('COD');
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
    cartSubtotalTaka,
    freeShippingThresholdTaka,
    qualifiesForFreeShipping,
    remainingForFreeShippingTaka,
    cartTotalTaka,
    savedTotalCount,
    unreadNotificationsCount,
    shippingTaka,
    formatTaka,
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
    toggleNewsletter,
    toggleBiometric,
    setPushSetting,
    toggleSaveLook,
    toggleSaveFood,
    setLookFilter,
    setFoodFilter,
    addLookToCart,
    addFoodToCart,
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
