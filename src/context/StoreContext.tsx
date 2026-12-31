import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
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
import { BUSINESS_INFO } from '../data/businessInfo';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  estimateServerNowMs,
  evaluateLicense,
  isOwnerAdminIdentity,
  type LicenseEvaluation,
  type LicenseRecord,
} from '../licensing/licenseEngine';
import {
  activateOrVerifyLicense,
  subscribeToOwnLicense,
} from '../licensing/licenseService';

export type LicenseGateState =
  | 'IDLE'
  | 'CHECKING'
  | 'ACTIVE'
  | 'PERMANENT'
  | 'EXPIRED'
  | 'SUSPENDED'
  | 'ERROR';

const MAX_TIMEOUT_MS = 2_147_000_000;
const FOREGROUND_REVERIFY_THROTTLE_MS = 30_000;

const STORAGE_KEY = 'amishghar_local_prefs_v1';
const HTTPS_IMAGE_REGEX = /^https:\/\/.{1,492}$/;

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

function loadLocalOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'onboarded';
  } catch {
    return false;
  }
}

function saveLocalOnboarding(): void {
  try {
    localStorage.setItem(STORAGE_KEY, 'onboarded');
  } catch {
    // Ignore storage errors
  }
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

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function isValidHttpsImageUrl(url?: string): url is string {
  return typeof url === 'string' && HTTPS_IMAGE_REGEX.test(url.trim());
}

function safeDocId(prefix: string): string {
  return `${prefix}-${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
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

interface StoreContextValue extends PersistedState {
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  firebaseUser: FirebaseUser | null;
  license: LicenseRecord | null;
  licenseEval: LicenseEvaluation | null;
  licenseGateState: LicenseGateState;
  licenseError: string | null;
  licenseAllowed: boolean;
  isOwnerAdmin: boolean;
  reverifyLicense: () => Promise<void>;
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
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  clearAuthError: () => void;
  signOut: () => Promise<void>;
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
  const [state, setState] = useState<PersistedState>(() => ({
    ...getDefaultPersistedState(),
    onboardingCompleted: loadLocalOnboarding(),
  }));
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [license, setLicense] = useState<LicenseRecord | null>(null);
  const [licenseEval, setLicenseEval] = useState<LicenseEvaluation | null>(null);
  const [licenseGateState, setLicenseGateState] = useState<LicenseGateState>('IDLE');
  const [licenseError, setLicenseError] = useState<string | null>(null);

  const [history, setHistory] = useState<AppRoute[]>(() =>
    loadLocalOnboarding() ? [{ name: 'sign_in' }] : [{ name: 'onboarding' }]
  );
  const [lookFilter, setLookFilter] = useState('All');
  const [foodFilter, setFoodFilter] = useState('All');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('APPLE_PAY');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  // Track refs for debounced Firestore preference writes & user-added Firestore doc IDs
  const prefsLoadedUidRef = useRef<string | null>(null);
  const prefsDirtyRef = useRef(false);
  const prefsSaveTimerRef = useRef<number | null>(null);
  const userClothIdsRef = useRef<string[]>([]);
  const userFoodIdsRef = useRef<string[]>([]);
  const userOrderDocIdsRef = useRef<string[]>([]);
  const userNotifDocIdsRef = useRef<string[]>([]);
  const localOnlyClothesRef = useRef<Map<string, string>>(new Map());
  const localOnlyFoodsRef = useRef<Map<string, string>>(new Map());
  const serverAnchorRef = useRef<{ serverMs: number; clientMs: number } | null>(null);
  const lastReverifyAtRef = useRef<number>(0);

  const isOwnerAdmin = useMemo(
    () => isOwnerAdminIdentity(firebaseUser?.email, firebaseUser?.emailVerified),
    [firebaseUser?.email, firebaseUser?.emailVerified]
  );

  const licenseAllowed =
    !firebaseUser ||
    isOwnerAdmin ||
    licenseGateState === 'ACTIVE' ||
    licenseGateState === 'PERMANENT';

  if (fatalError) {
    throw fatalError;
  }

  const reportError = useCallback((error: unknown, op: OperationType, path: string | null) => {
    try {
      handleFirestoreError(error, op, path);
    } catch (wrapped) {
      setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
    }
  }, []);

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
    const fontMeta = HEADING_FONTS.find((f) => f.id === cfg.headingFont) ?? HEADING_FONTS[0];

    root.style.setProperty('--mg-primary', effectivePrimary);
    root.style.setProperty('--mg-on-primary', onPrimary);
    root.style.setProperty('--mg-secondary', cfg.secondaryHex);
    root.style.setProperty('--mg-tint', cfg.tintHex);
    root.style.setProperty('--mg-card-radius', `${Math.min(24, Math.max(8, cfg.roundnessPt * 0.8))}px`);
    root.style.setProperty('--mg-modal-radius', `${Math.min(28, Math.max(14, cfg.roundnessPt * 1.1))}px`);
    root.style.setProperty('--mg-glow-alpha', `${Math.min(0.4, Math.max(0, cfg.glowPercent / 100))}`);
    root.style.setProperty('--mg-heading-font', "'Outfit', 'Noto Sans Bengali', sans-serif");
  }, [isDark, state.brandConfig]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Helper to build preferences payload matching firestore.rules strictly
  const buildPreferencesPayload = useCallback((uid: string, s: PersistedState) => {
    return {
      userId: uid,
      language: s.language,
      appearanceMode: s.appearanceMode,
      currency: s.currency,
      newsletterSubscribed: Boolean(s.newsletterSubscribed),
      biometricEnabled: Boolean(s.biometricEnabled),
      pushVlogs: Boolean(s.pushVlogs),
      pushRestocks: Boolean(s.pushRestocks),
      pushOrders: Boolean(s.pushOrders),
      brandConfig: sanitizeBrandConfig(s.brandConfig),
      savedLookIds: s.savedLookIds.slice(0, 200).map((id) => clampString(id, 80)),
      savedPostIds: s.savedPostIds.slice(0, 200).map((id) => clampString(id, 80)),
      savedProductIds: s.savedProductIds.slice(0, 200).map((id) => clampString(id, 80)),
      savedFoodIds: s.savedFoodIds.slice(0, 200).map((id) => clampString(id, 80)),
      cart: s.cart.slice(0, 50).map((line) => ({
        productId: clampString(line.productId, 80),
        colorName: clampString(line.colorName || 'Default', 40),
        quantity: Math.min(99, Math.max(1, Math.round(line.quantity))),
      })),
      updatedAt: serverTimestamp(),
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        saveLocalOnboarding();
        const displayName = clampString(user.displayName || user.email?.split('@')[0] || 'Member', 80);
        const email = clampString(user.email || '', 120);
        const initials = makeInitials(displayName);
        setState((prev) => ({
          ...prev,
          onboardingCompleted: true,
          isSignedIn: true,
          user: {
            ...prev.user,
            name: displayName,
            email,
            initials,
          },
        }));
        setHistory((prev) => {
          const top = prev[prev.length - 1];
          if (!top || top.name === 'onboarding' || top.name === 'sign_in') {
            return [{ name: 'home' }];
          }
          return prev;
        });
      } else {
        prefsLoadedUidRef.current = null;
        prefsDirtyRef.current = false;
        userClothIdsRef.current = [];
        userFoodIdsRef.current = [];
        userOrderDocIdsRef.current = [];
        userNotifDocIdsRef.current = [];
        localOnlyClothesRef.current.clear();
        localOnlyFoodsRef.current.clear();
        serverAnchorRef.current = null;
        setLicense(null);
        setLicenseEval(null);
        setLicenseGateState('IDLE');
        setLicenseError(null);
        setState({
          ...getDefaultPersistedState(),
          onboardingCompleted: loadLocalOnboarding(),
          isSignedIn: false,
        });
        setHistory((prev) => {
          const top = prev[prev.length - 1];
          if (top?.name === 'onboarding') return prev;
          return loadLocalOnboarding() ? [{ name: 'sign_in' }] : [{ name: 'onboarding' }];
        });
      }
    });
    return () => unsub();
  }, []);

  const applyEvaluatedLicense = useCallback(
    (record: LicenseRecord, serverNowMs: number, clientNowMs: number) => {
      serverAnchorRef.current = { serverMs: serverNowMs, clientMs: clientNowMs };
      const evaluation = evaluateLicense(record, serverNowMs);
      setLicense(record);
      setLicenseEval(evaluation);
      setLicenseError(null);
      setLicenseGateState(evaluation.effectiveStatus);
      return evaluation;
    },
    []
  );

  const reverifyLicense = useCallback(async () => {
    if (!firebaseUser) return;
    setLicenseError(null);
    if (!isOwnerAdmin) {
      setLicenseGateState((prev) => (prev === 'ACTIVE' || prev === 'PERMANENT' ? prev : 'CHECKING'));
    }
    try {
      lastReverifyAtRef.current = Date.now();
      const res = await activateOrVerifyLicense(firebaseUser);
      applyEvaluatedLicense(res.record, res.serverNowMs, res.clientNowMs);
      if (res.wasNewlyActivated) {
        setToastMessage('7-day trial activated');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to verify license status with server.';
      setLicenseError(msg);
      if (!isOwnerAdmin) {
        setLicenseGateState('ERROR');
      }
    }
  }, [firebaseUser, isOwnerAdmin, applyEvaluatedLicense]);

  // Activate or verify remote license against server time + live subscription
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    let cancelled = false;
    const uid = firebaseUser.uid;
    setLicenseGateState(isOwnerAdmin ? 'ACTIVE' : 'CHECKING');
    setLicenseError(null);

    const run = async () => {
      try {
        lastReverifyAtRef.current = Date.now();
        const res = await activateOrVerifyLicense(firebaseUser);
        if (cancelled) return;
        applyEvaluatedLicense(res.record, res.serverNowMs, res.clientNowMs);
        if (res.wasNewlyActivated) {
          setToastMessage('7-day trial activated');
        }
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error ? err.message : 'Unable to verify license status with server.';
        setLicenseError(msg);
        if (!isOwnerAdmin) {
          setLicenseGateState('ERROR');
        }
      }
    };
    void run();

    const unsubLicense = subscribeToOwnLicense(
      uid,
      (updatedRecord) => {
        if (cancelled) return;
        const anchor = serverAnchorRef.current;
        const nowServerMs = anchor
          ? estimateServerNowMs(anchor.serverMs, anchor.clientMs, Date.now())
          : Date.now();
        const evaluation = evaluateLicense(updatedRecord, nowServerMs);
        setLicense(updatedRecord);
        setLicenseEval(evaluation);
        setLicenseError(null);
        setLicenseGateState(evaluation.effectiveStatus);
      },
      () => {
        // Ignore transient permission denials before activation finishes
      }
    );

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastReverifyAtRef.current < FOREGROUND_REVERIFY_THROTTLE_MS) return;
      void reverifyLicense();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      unsubLicense();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [authReady, firebaseUser, isOwnerAdmin, applyEvaluatedLicense, reverifyLicense]);

  // Auto-lock timer scheduled for exact remaining trial duration (re-checks server time on fire)
  useEffect(() => {
    if (!authReady || !firebaseUser || isOwnerAdmin) return;
    if (!licenseEval || licenseEval.effectiveStatus !== 'ACTIVE' || licenseEval.isPermanent) return;
    if (licenseEval.remainingMs <= 0) {
      void reverifyLicense();
      return;
    }
    const waitMs = Math.min(licenseEval.remainingMs + 250, MAX_TIMEOUT_MS);
    const timer = window.setTimeout(() => {
      void reverifyLicense();
    }, waitMs);
    return () => window.clearTimeout(timer);
  }, [authReady, firebaseUser, isOwnerAdmin, licenseEval, reverifyLicense]);

  // Firestore profile & preferences hydration (reads allowed before license lock for theme/language)
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    let cancelled = false;

    const userDocRef = doc(db, 'users', uid);
    const prefsDocRef = doc(db, 'users', uid, 'settings', 'preferences');

    const hydrateProfileAndPrefs = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;
        const displayName = clampString(
          firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Member',
          80
        );
        const email = clampString(firebaseUser.email || '', 120);
        const initials = makeInitials(displayName);

        if (snap.exists()) {
          const d = snap.data();
          setState((prev) => ({
            ...prev,
            user: {
              name: typeof d.name === 'string' && d.name ? d.name : displayName,
              email: typeof d.email === 'string' && d.email ? d.email : email,
              initials: typeof d.initials === 'string' && d.initials ? d.initials : initials,
              addressLine:
                typeof d.addressLine === 'string' && d.addressLine.trim() && d.addressLine !== 'Dhaka, Bangladesh'
                  ? d.addressLine
                  : BUSINESS_INFO.fullAddress,
            },
          }));
        } else if (email && email.includes('@') && firebaseUser.emailVerified) {
          await setDoc(userDocRef, {
            uid,
            name: displayName,
            email,
            initials,
            addressLine: BUSINESS_INFO.fullAddress,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        if (!cancelled) reportError(err, OperationType.GET, `users/${uid}`);
      }

      try {
        const prefSnap = await getDoc(prefsDocRef);
        if (cancelled) return;
        if (prefSnap.exists()) {
          const d = prefSnap.data();
          setState((prev) => ({
            ...prev,
            language: d.language === 'BN' ? 'BN' : 'EN',
            appearanceMode:
              d.appearanceMode === 'SYSTEM' || d.appearanceMode === 'DARK'
                ? d.appearanceMode
                : 'LIGHT',
            currency:
              d.currency === 'USD' ||
              d.currency === 'EUR' ||
              d.currency === 'GBP' ||
              d.currency === 'AUD' ||
              d.currency === 'JPY'
                ? d.currency
                : 'USD',
            newsletterSubscribed: Boolean(d.newsletterSubscribed),
            biometricEnabled: Boolean(d.biometricEnabled),
            pushVlogs: typeof d.pushVlogs === 'boolean' ? d.pushVlogs : true,
            pushRestocks: typeof d.pushRestocks === 'boolean' ? d.pushRestocks : true,
            pushOrders: typeof d.pushOrders === 'boolean' ? d.pushOrders : true,
            brandConfig: sanitizeBrandConfig(d.brandConfig as Partial<BrandConfig>),
            savedLookIds: Array.isArray(d.savedLookIds)
              ? d.savedLookIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
              : [...DEFAULT_SAVED_LOOK_IDS],
            savedPostIds: Array.isArray(d.savedPostIds)
              ? d.savedPostIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
              : [...DEFAULT_SAVED_POST_IDS],
            savedProductIds: Array.isArray(d.savedProductIds)
              ? d.savedProductIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
              : [...DEFAULT_SAVED_PRODUCT_IDS],
            savedFoodIds: Array.isArray(d.savedFoodIds)
              ? d.savedFoodIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
              : [...DEFAULT_SAVED_FOOD_IDS],
            cart: Array.isArray(d.cart)
              ? d.cart
                  .filter(
                    (l): l is CartLine =>
                      Boolean(l) &&
                      typeof l.productId === 'string' &&
                      typeof l.colorName === 'string' &&
                      typeof l.quantity === 'number'
                  )
                  .slice(0, 50)
              : [],
          }));
        } else if (firebaseUser.emailVerified && licenseAllowed) {
          const defaults = getDefaultPersistedState();
          await setDoc(prefsDocRef, buildPreferencesPayload(uid, defaults));
        }
        prefsLoadedUidRef.current = uid;
      } catch (err) {
        if (!cancelled) {
          const isPermDenied =
            err instanceof Error && err.message.toLowerCase().includes('permission');
          if (!isPermDenied) {
            reportError(err, OperationType.GET, `users/${uid}/settings/preferences`);
          }
        }
      }
    };

    void hydrateProfileAndPrefs();

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, licenseAllowed, buildPreferencesPayload, reportError]);

  // Protected Firestore listeners strictly gated on active/permanent server-verified license
  useEffect(() => {
    if (!authReady || !firebaseUser || !licenseAllowed) return;
    const uid = firebaseUser.uid;
    const handleProtectedError = (err: unknown, path: string) => {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'permission-denied') {
        void reverifyLicense();
        return;
      }
      reportError(err, OperationType.LIST, path);
    };

    const ordersQuery = query(
      collection(db, 'users', uid, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snap) => {
        userOrderDocIdsRef.current = snap.docs.map((d) => d.id);
        const list: OrderRecord[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: typeof d.orderCode === 'string' ? d.orderCode : docSnap.id,
            date: typeof d.date === 'string' ? d.date : '',
            status: typeof d.status === 'string' ? d.status : 'Processing',
            itemsSummary: typeof d.itemsSummary === 'string' ? d.itemsSummary : '',
            totalUsd: typeof d.totalUsd === 'number' ? d.totalUsd : 0,
            itemCount: typeof d.itemCount === 'number' ? d.itemCount : 1,
          };
        });
        setState((prev) => ({ ...prev, orders: list }));
      },
      (err) => handleProtectedError(err, `users/${uid}/orders`)
    );

    const notifsQuery = query(
      collection(db, 'users', uid, 'notifications'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubNotifs = onSnapshot(
      notifsQuery,
      (snap) => {
        userNotifDocIdsRef.current = snap.docs.map((d) => d.id);
        const list: AppNotification[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: typeof d.title === 'string' ? d.title : '',
            body: typeof d.body === 'string' ? d.body : '',
            timeAgo: typeof d.timeAgo === 'string' ? d.timeAgo : 'Recently',
            isUnread: Boolean(d.isUnread),
            routeHint: typeof d.routeHint === 'string' ? d.routeHint : '',
          };
        });
        setState((prev) => ({ ...prev, notifications: list }));
      },
      (err) => handleProtectedError(err, `users/${uid}/notifications`)
    );

    const clothesQuery = query(
      collection(db, 'users', uid, 'clothes'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubClothes = onSnapshot(
      clothesQuery,
      (snap) => {
        userClothIdsRef.current = snap.docs.map((d) => d.id);
        const remoteClothes: LookItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const localPreview = localOnlyClothesRef.current.get(docSnap.id);
          return {
            id: docSnap.id,
            title: typeof d.title === 'string' ? d.title : '',
            category: typeof d.category === 'string' ? d.category : 'Women',
            season: typeof d.season === 'string' ? d.season : 'All Season',
            date: typeof d.date === 'string' ? d.date : '',
            likes: typeof d.likes === 'string' ? d.likes : 'New arrival',
            stylingNote: typeof d.stylingNote === 'string' ? d.stylingNote : '',
            productIds: Array.isArray(d.productIds)
              ? d.productIds.filter((x): x is string => typeof x === 'string')
              : ['riviera-sunglasses'],
            palette: (d.palette as EditorialPalette) ?? INITIAL_LOOKS[0].palette,
            heightRatio: typeof d.heightRatio === 'number' ? d.heightRatio : 1.18,
            priceTaka: typeof d.priceTaka === 'number' ? d.priceTaka : 100,
            imageUri:
              typeof d.imageUri === 'string' && d.imageUri
                ? d.imageUri
                : localPreview || undefined,
          };
        });
        setState((prev) => ({ ...prev, clothesList: [...remoteClothes, ...INITIAL_LOOKS] }));
      },
      (err) => handleProtectedError(err, `users/${uid}/clothes`)
    );

    const foodsQuery = query(
      collection(db, 'users', uid, 'foods'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubFoods = onSnapshot(
      foodsQuery,
      (snap) => {
        userFoodIdsRef.current = snap.docs.map((d) => d.id);
        const remoteFoods: FoodItem[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const localPreview = localOnlyFoodsRef.current.get(docSnap.id);
          return {
            id: docSnap.id,
            name: typeof d.name === 'string' ? d.name : '',
            category: typeof d.category === 'string' ? d.category : 'Traditional',
            priceTaka: typeof d.priceTaka === 'number' ? d.priceTaka : 100,
            prepInfo: typeof d.prepInfo === 'string' ? d.prepInfo : 'Freshly made',
            description: typeof d.description === 'string' ? d.description : '',
            palette: (d.palette as EditorialPalette) ?? INITIAL_FOODS[0].palette,
            imageUri:
              typeof d.imageUri === 'string' && d.imageUri
                ? d.imageUri
                : localPreview || undefined,
          };
        });
        setState((prev) => ({ ...prev, foodList: [...remoteFoods, ...INITIAL_FOODS] }));
      },
      (err) => handleProtectedError(err, `users/${uid}/foods`)
    );

    return () => {
      unsubOrders();
      unsubNotifs();
      unsubClothes();
      unsubFoods();
    };
  }, [authReady, firebaseUser, licenseAllowed, reverifyLicense, reportError]);

  // Debounced sync of preferences to Firestore (>= 1s to conserve write quota)
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified || !licenseAllowed) return;
    if (prefsLoadedUidRef.current !== firebaseUser.uid) return;
    if (!prefsDirtyRef.current) return;

    if (prefsSaveTimerRef.current) {
      window.clearTimeout(prefsSaveTimerRef.current);
    }

    const uid = firebaseUser.uid;
    prefsSaveTimerRef.current = window.setTimeout(() => {
      prefsDirtyRef.current = false;
      const payload = buildPreferencesPayload(uid, state);
      setDoc(doc(db, 'users', uid, 'settings', 'preferences'), payload).catch((err) => {
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'permission-denied') {
          void reverifyLicense();
          return;
        }
        reportError(err, OperationType.WRITE, `users/${uid}/settings/preferences`);
      });
    }, 1000);

    return () => {
      if (prefsSaveTimerRef.current) {
        window.clearTimeout(prefsSaveTimerRef.current);
      }
    };
  }, [
    authReady,
    firebaseUser,
    licenseAllowed,
    state.language,
    state.appearanceMode,
    state.currency,
    state.newsletterSubscribed,
    state.biometricEnabled,
    state.pushVlogs,
    state.pushRestocks,
    state.pushOrders,
    state.brandConfig,
    state.savedLookIds,
    state.savedPostIds,
    state.savedProductIds,
    state.savedFoodIds,
    state.cart,
    buildPreferencesPayload,
    reverifyLicense,
    reportError,
  ]);

  const markPrefsDirty = useCallback(() => {
    if (firebaseUser && prefsLoadedUidRef.current === firebaseUser.uid) {
      prefsDirtyRef.current = true;
    }
  }, [firebaseUser]);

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

  const savedTotalCount =
    state.savedLookIds.length + state.savedPostIds.length + state.savedProductIds.length;
  const unreadNotificationsCount = state.notifications.filter((n) => n.isUnread).length;

  const completeOnboarding = useCallback(() => {
    saveLocalOnboarding();
    setState((prev) => ({ ...prev, onboardingCompleted: true }));
    setHistory([{ name: firebaseUser ? 'home' : 'sign_in' }]);
  }, [firebaseUser]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      saveLocalOnboarding();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      const messages: Record<string, string> = {
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/user-not-found': 'No account was found for this email address.',
        'auth/wrong-password': 'Incorrect password. Please try again.',
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
        'auth/operation-not-allowed': 'Email/password sign-in is disabled. Enable it in Firebase Console → Authentication → Sign-in method.',
        'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
      };
      setAuthError(messages[code] || (err instanceof Error ? err.message : 'Unable to sign in.'));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      const messages: Record<string, string> = {
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/user-not-found': 'No account was found for this email address.',
        'auth/operation-not-allowed': 'Email/password sign-in must be enabled in Firebase Console first.',
        'auth/unauthorized-continue-uri': 'The password reset domain is not authorized in Firebase Authentication settings.',
        'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
      };
      setAuthError(messages[code] || (err instanceof Error ? err.message : 'Unable to send reset email.'));
      throw err;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      saveLocalOnboarding();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Sign-in popup was closed. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup blocked by browser. Please allow popups for this site.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Google sign-in is disabled. Enable the Google provider in Firebase Console → Authentication → Sign-in method.');
      } else if (code === 'auth/invalid-action-code') {
        setAuthError('Firebase rejected this sign-in action. Check the Firebase project and OAuth provider configuration.');
      } else if (code === 'auth/invalid-api-key' || code === 'auth/app-not-authorized') {
        setAuthError('This app is not authorized for the configured Firebase project. Check the Firebase app configuration.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
      setToastMessage('Signed out');
    } catch (err) {
      setToastMessage(err instanceof Error ? err.message : 'Failed to sign out');
    }
  }, []);

  const setLanguage = useCallback(
    (language: AppLanguage) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, language }));
    },
    [markPrefsDirty]
  );

  const setAppearance = useCallback(
    (appearanceMode: AppearanceMode) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, appearanceMode }));
    },
    [markPrefsDirty]
  );

  const applyBrandPreset = useCallback(
    (preset: BrandPreset) => {
      markPrefsDirty();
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
    },
    [markPrefsDirty]
  );

  const updateBrandColors = useCallback(
    (partial: Partial<Pick<BrandConfig, 'primaryHex' | 'secondaryHex' | 'tintHex'>>) => {
      markPrefsDirty();
      setState((prev) => ({
        ...prev,
        brandConfig: { ...prev.brandConfig, presetName: 'Custom', ...partial },
      }));
    },
    [markPrefsDirty]
  );

  const updateBrandGlow = useCallback(
    (glowPercent: number) => {
      markPrefsDirty();
      setState((prev) => ({
        ...prev,
        brandConfig: { ...prev.brandConfig, glowPercent: Math.min(40, Math.max(0, glowPercent)) },
      }));
    },
    [markPrefsDirty]
  );

  const updateBrandRoundness = useCallback(
    (roundnessPt: number) => {
      markPrefsDirty();
      setState((prev) => ({
        ...prev,
        brandConfig: { ...prev.brandConfig, roundnessPt: Math.min(28, Math.max(8, roundnessPt)) },
      }));
    },
    [markPrefsDirty]
  );

  const updateHeadingFont = useCallback(
    (headingFont: HeadingFontOption) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, brandConfig: { ...prev.brandConfig, headingFont } }));
    },
    [markPrefsDirty]
  );

  const resetBrandConfig = useCallback(() => {
    markPrefsDirty();
    setState((prev) => ({ ...prev, brandConfig: DEFAULT_BRAND_CONFIG }));
    showToast('Brand settings reset to Espresso');
  }, [markPrefsDirty, showToast]);

  const setCurrency = useCallback(
    (currency: CurrencyCode) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, currency }));
    },
    [markPrefsDirty]
  );

  const toggleNewsletter = useCallback(() => {
    markPrefsDirty();
    setState((prev) => {
      const next = !prev.newsletterSubscribed;
      setToastMessage(next ? 'Subscribed to AmishGhar updates' : 'Unsubscribed from newsletter');
      return { ...prev, newsletterSubscribed: next };
    });
  }, [markPrefsDirty]);

  const toggleBiometric = useCallback(() => {
    markPrefsDirty();
    setState((prev) => ({ ...prev, biometricEnabled: !prev.biometricEnabled }));
  }, [markPrefsDirty]);

  const setPushSetting = useCallback(
    (partial: Partial<Pick<PersistedState, 'pushVlogs' | 'pushRestocks' | 'pushOrders'>>) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, ...partial }));
    },
    [markPrefsDirty]
  );

  const toggleId = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const toggleSaveLook = useCallback(
    (id: string) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, savedLookIds: toggleId(prev.savedLookIds, id) }));
    },
    [markPrefsDirty]
  );

  const toggleSavePost = useCallback(
    (id: string) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, savedPostIds: toggleId(prev.savedPostIds, id) }));
    },
    [markPrefsDirty]
  );

  const toggleSaveProduct = useCallback(
    (id: string) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, savedProductIds: toggleId(prev.savedProductIds, id) }));
    },
    [markPrefsDirty]
  );

  const toggleSaveFood = useCallback(
    (id: string) => {
      markPrefsDirty();
      setState((prev) => ({ ...prev, savedFoodIds: toggleId(prev.savedFoodIds, id) }));
    },
    [markPrefsDirty]
  );

  const addToCart = useCallback(
    (productId: string, colorName?: string, quantity = 1) => {
      const product = getProductById(productId);
      if (!product) return;
      const resolvedColor = colorName || product.colors[0]?.name || 'Default';
      markPrefsDirty();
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
    },
    [markPrefsDirty]
  );

  const updateCartQuantity = useCallback(
    (productId: string, colorName: string, delta: number) => {
      markPrefsDirty();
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
    [markPrefsDirty]
  );

  const removeCartLine = useCallback(
    (productId: string, colorName: string) => {
      markPrefsDirty();
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((l) => !(l.productId === productId && l.colorName === colorName)),
      }));
    },
    [markPrefsDirty]
  );

  const updateAddress = useCallback(
    (newAddress: string) => {
      const trimmed = clampString(newAddress, 200);
      if (!trimmed) return;
      setState((prev) => {
        const updatedUser = { ...prev.user, addressLine: trimmed };
        if (firebaseUser && firebaseUser.emailVerified) {
          setDoc(
            doc(db, 'users', firebaseUser.uid),
            {
              uid: firebaseUser.uid,
              name: clampString(updatedUser.name, 80) || 'Member',
              email: clampString(updatedUser.email || firebaseUser.email || '', 120),
              initials: clampString(updatedUser.initials, 4) || 'AG',
              addressLine: trimmed,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch((err) => {
            reportError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
          });
        }
        return { ...prev, user: updatedUser };
      });
    },
    [firebaseUser, reportError]
  );

  const placeDemoOrder = useCallback((): OrderRecord | null => {
    if (!licenseAllowed) {
      setToastMessage('Active license required to place orders');
      void reverifyLicense();
      return null;
    }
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
    const orderDocId = safeDocId('order');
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

    const notifDocId = safeDocId('notif');
    const notification: AppNotification = {
      id: notifDocId,
      title: clampString(`Order ${orderCode} confirmed`, 100),
      body: clampString(`Demo order placed for ${formatPrice(safeTotal)}. Nothing was charged.`, 300),
      timeAgo: 'Just now',
      isUnread: true,
      routeHint: 'orders',
    };

    markPrefsDirty();
    setState((prev) => ({
      ...prev,
      cart: [],
      orders: [order, ...prev.orders],
      notifications: [notification, ...prev.notifications],
    }));

    if (firebaseUser && firebaseUser.emailVerified) {
      const uid = firebaseUser.uid;
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', uid, 'orders', orderDocId), {
        userId: uid,
        orderCode,
        date: dateStr,
        status: 'Processing',
        itemsSummary: summary,
        totalUsd: safeTotal,
        itemCount: safeItemCount,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, 'users', uid, 'notifications', notifDocId), {
        userId: uid,
        title: notification.title,
        body: notification.body,
        timeAgo: notification.timeAgo,
        isUnread: true,
        routeHint: 'orders',
        createdAt: serverTimestamp(),
      });
      batch.commit().catch((err) => {
        reportError(err, OperationType.WRITE, `users/${uid}/orders/${orderDocId}`);
      });
    }

    return order;
  }, [
    state.cart,
    state.orders.length,
    cartTotalUsd,
    cartItemCount,
    formatPrice,
    firebaseUser,
    licenseAllowed,
    reverifyLicense,
    markPrefsDirty,
    reportError,
  ]);

  const markAllNotificationsRead = useCallback(() => {
    if (!licenseAllowed) {
      void reverifyLicense();
      return;
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isUnread: false })),
    }));
    if (firebaseUser && firebaseUser.emailVerified && userNotifDocIdsRef.current.length > 0) {
      const uid = firebaseUser.uid;
      const batch = writeBatch(db);
      state.notifications.forEach((n) => {
        if (n.isUnread && userNotifDocIdsRef.current.includes(n.id)) {
          batch.update(doc(db, 'users', uid, 'notifications', n.id), { isUnread: false });
        }
      });
      batch.commit().catch((err) => {
        reportError(err, OperationType.UPDATE, `users/${uid}/notifications`);
      });
    }
  }, [firebaseUser, licenseAllowed, reverifyLicense, state.notifications, reportError]);

  const addClothItem = useCallback(
    (item: {
      title: string;
      category: string;
      season: string;
      priceTaka: number;
      note: string;
      imageUri?: string;
    }) => {
      if (!licenseAllowed) {
        setToastMessage('Active license required to add items');
        void reverifyLicense();
        return;
      }
      const palettes: EditorialPalette[] = [
        { startHex: '#4E6570', midHex: '#9EB0B5', endHex: '#E9DFD1', accentHex: '#24343B', motif: 'coast' },
        { startHex: '#4C3A2E', midHex: '#8C705B', endHex: '#E2D3C2', accentHex: '#2A1F19', motif: 'knit' },
        { startHex: '#7B5C41', midHex: '#B89675', endHex: '#EBDCCB', accentHex: '#322316', motif: 'tailor' },
        { startHex: '#8C6239', midHex: '#C79B68', endHex: '#F2E2C9', accentHex: '#3E2613', motif: 'evening' },
      ];
      const docId = safeDocId('cloth');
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
      const rawImg = item.imageUri?.trim() || '';
      const isHttps = isValidHttpsImageUrl(rawImg);
      const isDataUrl = rawImg.startsWith('data:');
      if (isDataUrl) {
        localOnlyClothesRef.current.set(docId, rawImg);
      }
      const palette = palettes[state.clothesList.length % palettes.length];

      const next: LookItem = {
        id: docId,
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
        imageUri: rawImg || undefined,
      };

      setState((prev) => ({ ...prev, clothesList: [next, ...prev.clothesList] }));
      setToastMessage(
        isDataUrl
          ? `Saved "${safeTitle}" to Firebase (paste an https:// URL to sync photo)`
          : `Saved "${safeTitle}" to Looks (৳${safePrice})`
      );

      if (firebaseUser && firebaseUser.emailVerified) {
        const uid = firebaseUser.uid;
        const payload: Record<string, unknown> = {
          userId: uid,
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
          createdAt: serverTimestamp(),
        };
        if (isHttps) {
          payload.imageUri = rawImg;
        }
        setDoc(doc(db, 'users', uid, 'clothes', docId), payload).catch((err) => {
          reportError(err, OperationType.CREATE, `users/${uid}/clothes/${docId}`);
        });
      }
    },
    [firebaseUser, licenseAllowed, reverifyLicense, state.clothesList.length, reportError]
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
      if (!licenseAllowed) {
        setToastMessage('Active license required to add items');
        void reverifyLicense();
        return;
      }
      const palettes: EditorialPalette[] = [
        { startHex: '#7B4A1E', midHex: '#C4863A', endHex: '#F2DCB8', accentHex: '#3E220C', motif: 'sun' },
        { startHex: '#8C5A3C', midHex: '#C89B7B', endHex: '#F5E6D8', accentHex: '#3A2214', motif: 'bottle' },
        { startHex: '#6B3F22', midHex: '#B07241', endHex: '#EAD0B0', accentHex: '#2D190C', motif: 'arch' },
        { startHex: '#A66B1F', midHex: '#E0A44B', endHex: '#F9EAC8', accentHex: '#472A08', motif: 'market' },
      ];
      const docId = safeDocId('food');
      const safeName = clampString(item.name, 100);
      if (!safeName) return;
      const safeCategory = VALID_FOOD_CATEGORIES.has(item.category) ? item.category : 'Traditional';
      const safePrice = Math.min(1000000, Math.max(0, Number(item.priceTaka) || 0));
      const safePrep = clampString(item.prepInfo.trim() || 'Freshly made', 100) || 'Freshly made';
      const safeDesc = clampString(
        item.description.trim() || 'Homemade Amish Food specialty from AmishGhar.',
        500
      );
      const rawImg = item.imageUri?.trim() || '';
      const isHttps = isValidHttpsImageUrl(rawImg);
      const isDataUrl = rawImg.startsWith('data:');
      if (isDataUrl) {
        localOnlyFoodsRef.current.set(docId, rawImg);
      }
      const palette = palettes[state.foodList.length % palettes.length];

      const next: FoodItem = {
        id: docId,
        name: safeName,
        category: safeCategory,
        priceTaka: safePrice,
        prepInfo: safePrep,
        description: safeDesc,
        palette,
        imageUri: rawImg || undefined,
      };

      setState((prev) => ({ ...prev, foodList: [next, ...prev.foodList] }));
      setToastMessage(
        isDataUrl
          ? `Saved "${safeName}" to Firebase (paste an https:// URL to sync photo)`
          : `Saved "${safeName}" to Amish Food (৳${safePrice})`
      );

      if (firebaseUser && firebaseUser.emailVerified) {
        const uid = firebaseUser.uid;
        const payload: Record<string, unknown> = {
          userId: uid,
          name: safeName,
          category: safeCategory,
          priceTaka: safePrice,
          prepInfo: safePrep,
          description: safeDesc,
          palette,
          createdAt: serverTimestamp(),
        };
        if (isHttps) {
          payload.imageUri = rawImg;
        }
        setDoc(doc(db, 'users', uid, 'foods', docId), payload).catch((err) => {
          reportError(err, OperationType.CREATE, `users/${uid}/foods/${docId}`);
        });
      }
    },
    [firebaseUser, licenseAllowed, reverifyLicense, state.foodList.length, reportError]
  );

  const resetDemoData = useCallback(() => {
    if (!licenseAllowed) {
      setToastMessage('Active license required');
      void reverifyLicense();
      return;
    }
    const fresh = getDefaultPersistedState();
    setState((prev) => ({
      ...fresh,
      onboardingCompleted: true,
      isSignedIn: prev.isSignedIn,
      user: prev.user,
      orders: firebaseUser ? [] : fresh.orders,
      notifications: firebaseUser ? [] : fresh.notifications,
    }));
    setLookFilter('All');
    setFoodFilter('All');
    setDeliveryMethod('STANDARD');
    setPaymentMethod('APPLE_PAY');
    localOnlyClothesRef.current.clear();
    localOnlyFoodsRef.current.clear();

    if (firebaseUser && firebaseUser.emailVerified) {
      const uid = firebaseUser.uid;
      setDoc(doc(db, 'users', uid, 'settings', 'preferences'), buildPreferencesPayload(uid, fresh)).catch(
        (err) => reportError(err, OperationType.WRITE, `users/${uid}/settings/preferences`)
      );
      const deletes: Promise<void>[] = [];
      userClothIdsRef.current.forEach((id) =>
        deletes.push(deleteDoc(doc(db, 'users', uid, 'clothes', id)))
      );
      userFoodIdsRef.current.forEach((id) =>
        deletes.push(deleteDoc(doc(db, 'users', uid, 'foods', id)))
      );
      userOrderDocIdsRef.current.forEach((id) =>
        deletes.push(deleteDoc(doc(db, 'users', uid, 'orders', id)))
      );
      userNotifDocIdsRef.current.forEach((id) =>
        deletes.push(deleteDoc(doc(db, 'users', uid, 'notifications', id)))
      );
      Promise.all(deletes).catch((err) => {
        reportError(err, OperationType.DELETE, `users/${uid}`);
      });
    }

    setToastMessage('Preferences & added items reset');
  }, [firebaseUser, licenseAllowed, reverifyLicense, buildPreferencesPayload, reportError]);

  const value: StoreContextValue = {
    ...state,
    authReady,
    authLoading,
    authError,
    firebaseUser,
    license,
    licenseEval,
    licenseGateState,
    licenseError,
    licenseAllowed,
    isOwnerAdmin,
    reverifyLicense,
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
    signInWithGoogle,
    signInWithEmail,
    sendPasswordReset,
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
