export type AppLanguage = 'EN' | 'BN';

export type AppearanceMode = 'SYSTEM' | 'LIGHT' | 'DARK';

export type HeadingFontOption = 'PLAYFAIR' | 'FRAUNCES' | 'JAKARTA';

export interface HeadingFontMeta {
  id: HeadingFontOption;
  label: string;
  fontName: string;
  cssFamily: string;
}

export const HEADING_FONTS: HeadingFontMeta[] = [
  {
    id: 'PLAYFAIR',
    label: 'Playfair',
    fontName: 'Playfair Display',
    cssFamily: "'Playfair Display', Georgia, 'Hind Siliguri', serif",
  },
  {
    id: 'FRAUNCES',
    label: 'Fraunces',
    fontName: 'Fraunces',
    cssFamily: "'Fraunces', Georgia, 'Hind Siliguri', serif",
  },
  {
    id: 'JAKARTA',
    label: 'Jakarta',
    fontName: 'Plus Jakarta Sans',
    cssFamily: "'Plus Jakarta Sans', 'Hind Siliguri', system-ui, sans-serif",
  },
];

export interface BrandPreset {
  label: string;
  primaryHex: string;
  secondaryHex: string;
  tintHex: string;
  glowPercent: number;
  roundnessPt: number;
  headingFont: HeadingFontOption;
}

export const BRAND_PRESETS: BrandPreset[] = [
  {
    label: 'Espresso',
    primaryHex: '#2A1F19',
    secondaryHex: '#B07A45',
    tintHex: '#9C8A78',
    glowPercent: 15,
    roundnessPt: 20,
    headingFont: 'PLAYFAIR',
  },
  {
    label: 'Riviera',
    primaryHex: '#1D3545',
    secondaryHex: '#C58C52',
    tintHex: '#7D9099',
    glowPercent: 18,
    roundnessPt: 22,
    headingFont: 'FRAUNCES',
  },
  {
    label: 'Terracotta',
    primaryHex: '#5D2A1E',
    secondaryHex: '#D4845A',
    tintHex: '#A68678',
    glowPercent: 20,
    roundnessPt: 18,
    headingFont: 'PLAYFAIR',
  },
  {
    label: 'Olive',
    primaryHex: '#2C3524',
    secondaryHex: '#B59454',
    tintHex: '#8C9282',
    glowPercent: 12,
    roundnessPt: 16,
    headingFont: 'JAKARTA',
  },
  {
    label: 'Rosé',
    primaryHex: '#4A2530',
    secondaryHex: '#C9878E',
    tintHex: '#A68D93',
    glowPercent: 16,
    roundnessPt: 24,
    headingFont: 'FRAUNCES',
  },
];

export interface BrandConfig {
  presetName: string;
  primaryHex: string;
  secondaryHex: string;
  tintHex: string;
  glowPercent: number;
  roundnessPt: number;
  headingFont: HeadingFontOption;
}

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
  presetName: 'Espresso',
  primaryHex: '#2A1F19',
  secondaryHex: '#B07A45',
  tintHex: '#9C8A78',
  glowPercent: 15,
  roundnessPt: 20,
  headingFont: 'PLAYFAIR',
};

export function countBrandChanges(cfg: BrandConfig): number {
  let count = 0;
  if (cfg.primaryHex.toUpperCase() !== DEFAULT_BRAND_CONFIG.primaryHex) count++;
  if (cfg.secondaryHex.toUpperCase() !== DEFAULT_BRAND_CONFIG.secondaryHex) count++;
  if (cfg.tintHex.toUpperCase() !== DEFAULT_BRAND_CONFIG.tintHex) count++;
  if (cfg.glowPercent !== DEFAULT_BRAND_CONFIG.glowPercent) count++;
  if (cfg.roundnessPt !== DEFAULT_BRAND_CONFIG.roundnessPt) count++;
  if (cfg.headingFont !== DEFAULT_BRAND_CONFIG.headingFont) count++;
  return count;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AUD' | 'JPY';

export interface CurrencyOption {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: 'USD', symbol: '$', rateFromUsd: 1.0, label: 'US Dollar' },
  { code: 'EUR', symbol: '€', rateFromUsd: 0.92, label: 'Euro' },
  { code: 'GBP', symbol: '£', rateFromUsd: 0.79, label: 'British Pound' },
  { code: 'AUD', symbol: 'A$', rateFromUsd: 1.54, label: 'Australian Dollar' },
  { code: 'JPY', symbol: '¥', rateFromUsd: 155.0, label: 'Japanese Yen' },
];

export interface EditorialPalette {
  startHex: string;
  midHex: string;
  endHex: string;
  accentHex: string;
  motif: string;
}

export interface LookItem {
  id: string;
  title: string;
  category: string;
  season: string;
  date: string;
  likes: string;
  stylingNote: string;
  productIds: string[];
  palette: EditorialPalette;
  heightRatio: number;
  priceTaka: number;
  imageUri?: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  priceTaka: number;
  prepInfo: string;
  description: string;
  palette: EditorialPalette;
  imageUri?: string;
}

export interface TravelPost {
  id: string;
  title: string;
  location: string;
  date: string;
  readTime: string;
  excerpt: string;
  bodyParagraphs: string[];
  tips: string[];
  palette: EditorialPalette;
}

export interface VlogItem {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  views: string;
  date: string;
  isNewest: boolean;
  watchProgress: number;
  palette: EditorialPalette;
  chapters: Array<{ timestamp: string; label: string }>;
}

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductItem {
  id: string;
  brand: string;
  name: string;
  category: string;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  isNew: boolean;
  colors: ProductColorOption[];
  quote: string;
  details: string[];
  palette: EditorialPalette;
}

export interface CartLine {
  productId: string;
  colorName: string;
  quantity: number;
}

export type DeliveryMethodId = 'STANDARD' | 'EXPRESS';

export interface DeliveryMethodOption {
  id: DeliveryMethodId;
  title: string;
  subtitle: string;
  priceUsd: number;
}

export const DELIVERY_METHODS: DeliveryMethodOption[] = [
  { id: 'STANDARD', title: 'Standard', subtitle: '3–5 business days', priceUsd: 6.5 },
  { id: 'EXPRESS', title: 'Express', subtitle: '1–2 business days', priceUsd: 14.0 },
];

export type PaymentMethodId = 'APPLE_PAY' | 'VISA';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  { id: 'APPLE_PAY', title: 'Apple Pay', subtitle: "Ava's iPhone" },
  { id: 'VISA', title: 'Visa •••• 4242', subtitle: 'Expires 08/29' },
];

export interface OrderRecord {
  id: string;
  date: string;
  status: string;
  itemsSummary: string;
  totalUsd: number;
  itemCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  isUnread: boolean;
  routeHint: string;
}

export interface OnboardingSlide {
  eyebrow: string;
  title: string;
  body: string;
  palette: EditorialPalette;
  imageUri?: string;
}

export interface UserProfile {
  initials: string;
  name: string;
  email: string;
  addressLine: string;
}

export type MainTab = 'home' | 'looks' | 'food' | 'add' | 'about';

export type AppRoute =
  | { name: 'onboarding' }
  | { name: 'sign_in' }
  | { name: 'home' }
  | { name: 'looks' }
  | { name: 'look_detail'; lookId: string }
  | { name: 'food' }
  | { name: 'post_detail'; postId: string }
  | { name: 'vlog_player'; vlogId: string }
  | { name: 'add' }
  | { name: 'product_detail'; productId: string }
  | { name: 'bag' }
  | { name: 'checkout' }
  | { name: 'about' }
  | { name: 'brand' }
  | { name: 'saved' }
  | { name: 'orders' }
  | { name: 'notifications' }
  | { name: 'notification_settings' }
  | { name: 'currency' }
  | { name: 'work_with_me' }
  | { name: 'static_info'; kind: 'privacy' | 'terms' | 'contact' };
