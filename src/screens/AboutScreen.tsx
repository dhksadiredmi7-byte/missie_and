import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronRight,
  Clock,
  Layers,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Shirt,
  UtensilsCrossed,
} from 'lucide-react';
import { AppearanceMode } from '../types/models';
import { useStore } from '../context/StoreContext';
import { BUSINESS_INFO } from '../data/businessInfo';
import { BrandWordmark, LanguageTogglePill, PrimaryButton } from '../components/CommonUI';

const CONTACT_STORAGE_KEY = 'amishghar_contact_info_v1';

interface ContactInfo {
  hours: string;
  location: string;
  phone: string;
  email: string;
}

const DEFAULT_CONTACT_INFO: ContactInfo = {
  hours: BUSINESS_INFO.hours,
  location: BUSINESS_INFO.fullAddress,
  phone: BUSINESS_INFO.phonesDisplay,
  email: BUSINESS_INFO.email,
};

function loadContactInfo(): ContactInfo {
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTACT_INFO;
    const parsed = JSON.parse(raw) as Partial<ContactInfo>;
    const rawLoc = typeof parsed.location === 'string' ? parsed.location.trim() : '';
    const location =
      rawLoc && rawLoc !== 'Dhaka, Bangladesh' ? rawLoc : DEFAULT_CONTACT_INFO.location;
    return {
      hours: typeof parsed.hours === 'string' && parsed.hours.trim() ? parsed.hours : DEFAULT_CONTACT_INFO.hours,
      location,
      phone:
        typeof parsed.phone === 'string' && parsed.phone.trim()
          ? parsed.phone
          : DEFAULT_CONTACT_INFO.phone,
      email: typeof parsed.email === 'string' && parsed.email.trim() ? parsed.email : DEFAULT_CONTACT_INFO.email,
    };
  } catch {
    return DEFAULT_CONTACT_INFO;
  }
}

export const AboutScreen: React.FC = () => {
  const {
    language,
    setLanguage,
    user,
    clothesList,
    foodList,
    savedTotalCount,
    orders,
    cartItemCount,
    unreadNotificationsCount,
    appearanceMode,
    setAppearance,
    brandConfig,
    currency,
    navigate,
    resetDemoData,
    showToast,
    signOut,
  } = useStore();
  const isBn = language === 'BN';

  const [contactInfo, setContactInfo] = useState<ContactInfo>(() => loadContactInfo());
  const [showEditModal, setShowEditModal] = useState(false);
  const [draftHours, setDraftHours] = useState(contactInfo.hours);
  const [draftLocation, setDraftLocation] = useState(contactInfo.location);
  const [draftPhone, setDraftPhone] = useState(contactInfo.phone);
  const [draftEmail, setDraftEmail] = useState(contactInfo.email);

  const openEditModal = () => {
    setDraftHours(contactInfo.hours);
    setDraftLocation(contactInfo.location);
    setDraftPhone(contactInfo.phone);
    setDraftEmail(contactInfo.email);
    setShowEditModal(true);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: ContactInfo = {
      hours: draftHours.trim() || DEFAULT_CONTACT_INFO.hours,
      location: draftLocation.trim() || DEFAULT_CONTACT_INFO.location,
      phone: draftPhone.trim() || DEFAULT_CONTACT_INFO.phone,
      email: draftEmail.trim() || DEFAULT_CONTACT_INFO.email,
    };
    setContactInfo(updated);
    try {
      localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
    setShowEditModal(false);
    showToast(isBn ? 'যোগাযোগের তথ্য সংরক্ষিত হয়েছে' : 'Visit & contact details saved');
  };

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="mg-about-eyebrow-anim text-[11px] font-semibold tracking-wider text-mg-accent uppercase mg-wrap-anywhere">
            {isBn ? 'আমিশ ঘর' : 'AmishGhar'}
          </p>
          <h1 className="mg-about-title-anim mt-1 text-[26px] font-bold leading-tight mg-wrap-anywhere">
            {isBn ? 'পরিচিতি' : 'About'}
          </h1>
        </div>
        <div className="flex shrink-0 items-center pt-0.5">
          <LanguageTogglePill isBn={isBn} onToggle={() => setLanguage(isBn ? 'EN' : 'BN')} />
        </div>
      </header>

      {/* Dark Shop Overview Card with subtle amber neon glow */}
      <div
        className="mg-neon-glow-subtle mg-stagger-in rounded-[20px] border border-[#E0A458]/50 p-5"
        style={{
          background: 'linear-gradient(135deg, #1A130E 0%, #332116 58%, #1A130E 100%)',
          ['--mg-stagger' as string]: 0,
        }}
      >
        <div className="flex items-center gap-3.5">
          <div className="mg-logo-anim h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#E0A458]/55 bg-white p-0.5">
            <img
              src="/company-logo-round.png"
              alt="AmishGhar logo"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <BrandWordmark
              text={BUSINESS_INFO.fullTitle}
              className="text-lg leading-snug text-[#F7F0E8]"
            />
            <p className="text-xs font-medium text-[#E0A458]">
              {isBn
                ? 'ফ্যাশন ও আমিশ ফুড · মোহাম্মদপুর, ঢাকা-১২০৭'
                : 'Fashion & Amish Food · Mohammadpur, Dhaka-1207'}
            </p>
          </div>
        </div>
        <p className="mt-3.5 text-[13px] leading-relaxed text-[#E6D9C9]">
          {isBn
            ? 'ছেলে ও মেয়েদের প্রতিদিনের মানসম্মত পোশাক মাত্র ৳১০০ থেকে এবং প্রতিদিন তাজা ঘরোয়া আমিশ ফুড।'
            : 'Refined everyday clothing for men and women at honest flat-rate pricing starting at ৳100, paired with freshly made homestyle Amish Food.'}
        </p>
      </div>

      {/* 3-Column Stats Row */}
      <div className="grid grid-cols-3 gap-2.5">
        <StatTile value={String(clothesList.length)} label={isBn ? 'লুকস' : 'Looks'} />
        <StatTile value={String(foodList.length)} label={isBn ? 'আমিশ ফুড' : 'Amish Food'} />
        <StatTile value="৳100" label={isBn ? 'ফ্ল্যাট ড্রপ' : 'Flat Drop'} />
      </div>

      {/* 2-Column Feature Cards */}
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3">
        <PillarCard
          icon={<Shirt className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'ক্লথ স্টুডিও' : 'Clothes Studio'}
          body={isBn ? '৳১০০-এ ছেলে ও মেয়েদের পোশাক।' : 'Men & Women seasonal edits at ৳100.'}
        />
        <PillarCard
          icon={<UtensilsCrossed className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'আমিশ ফুড' : 'Amish Food'}
          body={isBn ? 'খিচুড়ি, সিঙ্গারা, দই ও লাচ্ছি।' : 'Fresh khichuri, singara, doi & lassi.'}
        />
      </div>

      {/* Visit & Contact with Edit Button + Empty ShopSoftware Row */}
      <section className="space-y-2.5 mg-stagger-in" style={{ ['--mg-stagger' as string]: 1 }}>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {isBn ? 'ভিজিট ও যোগাযোগ' : 'Visit & Contact'}
          </p>
          <button
            type="button"
            onClick={openEditModal}
            className="mg-press inline-flex shrink-0 items-center gap-1 rounded-full border border-mg bg-mg-surface px-3 py-1 text-[11px] font-semibold text-mg-primary cursor-pointer"
          >
            <Pencil className="h-3 w-3 text-mg-accent" strokeWidth={1.8} />
            <span>{isBn ? 'সম্পাদনা' : 'Edit'}</span>
          </button>
        </div>
        <div className="mg-neon-card divide-y divide-[var(--mg-border)] overflow-hidden radius-card border border-mg bg-mg-surface">
          <InfoRow
            icon={<MapPin className="h-4 w-4" strokeWidth={1.75} />}
            title={isBn ? 'ঠিকানা' : 'Address'}
            subtitle={contactInfo.location}
          />
          <div className="flex items-start gap-3 px-4 py-3.5">
            <span className="mt-0.5 shrink-0 text-mg-accent">
              <Phone className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-mg-primary mg-wrap-anywhere">
                {isBn ? 'ফোন' : 'Phone'}
              </p>
              {contactInfo.phone === DEFAULT_CONTACT_INFO.phone ? (
                <div className="mt-1 flex flex-wrap gap-2">
                  <a
                    href={BUSINESS_INFO.primaryPhoneHref}
                    className="mg-press inline-flex items-center rounded-full border border-[#E0A458]/40 bg-mg-surface-alt px-2.5 py-1 text-xs font-medium text-mg-primary tabular-nums hover:border-[#E0A458]"
                  >
                    {BUSINESS_INFO.primaryPhone}
                  </a>
                  <a
                    href={BUSINESS_INFO.secondaryPhoneHref}
                    className="mg-press inline-flex items-center rounded-full border border-[#E0A458]/40 bg-mg-surface-alt px-2.5 py-1 text-xs font-medium text-mg-primary tabular-nums hover:border-[#E0A458]"
                  >
                    {BUSINESS_INFO.secondaryPhone}
                  </a>
                </div>
              ) : (
                <p className="mt-0.5 text-xs leading-snug text-mg-secondary mg-wrap-anywhere tabular-nums">
                  {contactInfo.phone}
                </p>
              )}
            </div>
          </div>
          <InfoRow
            icon={<Clock className="h-4 w-4" strokeWidth={1.75} />}
            title={isBn ? 'খোলার সময়' : 'Hours'}
            subtitle={contactInfo.hours}
          />
          <InfoRow
            icon={<Mail className="h-4 w-4" strokeWidth={1.75} />}
            title={isBn ? 'ইমেইল' : 'Email'}
            subtitle={contactInfo.email}
          />
          <InfoRow
            icon={<Layers className="h-4 w-4" strokeWidth={1.75} />}
            title="ShopSoftware"
            subtitle=""
          />
        </div>
      </section>

      {/* Social Media (FB & IG) */}
      <section className="space-y-2.5 mg-stagger-in" style={{ ['--mg-stagger' as string]: 2 }}>
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {isBn ? 'সোশ্যাল মিডিয়া (FB & IG)' : 'Social Media (FB & IG)'}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <a
            href="https://facebook.com/amishghar"
            target="_blank"
            rel="noopener noreferrer"
            className="mg-press mg-neon-card flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3.5 hover:border-[#E0A458]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mg-surface-alt text-mg-accent">
              <svg className="h-4 w-4 shrink-0 text-[#E0A458]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-mg-primary">Facebook</p>
              <p className="text-[11px] text-mg-secondary truncate">amishghar</p>
            </div>
          </a>

          <a
            href="https://instagram.com/amishghar"
            target="_blank"
            rel="noopener noreferrer"
            className="mg-press mg-neon-card flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3.5 hover:border-[#E0A458]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mg-surface-alt text-mg-accent">
              <svg className="h-4 w-4 shrink-0 text-[#E0A458]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-mg-primary">Instagram</p>
              <p className="text-[11px] text-mg-secondary truncate">amishghar</p>
            </div>
          </a>
        </div>
      </section>

      {/* Signed-in Account */}
      <section className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {isBn ? 'অ্যাকাউন্ট' : 'Account'}
        </p>
        <div className="divide-y divide-[var(--mg-border)] overflow-hidden radius-card border border-mg bg-mg-surface">
          <div className="flex items-center gap-3 px-4 py-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              style={{ backgroundColor: 'var(--mg-primary)', color: 'var(--mg-on-primary)' }}
            >
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-mg-primary">{user.name}</p>
              <p className="text-xs text-mg-secondary mg-wrap-anywhere">
                {user.email || 'Local guest session'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Appearance Switcher */}
      <section className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {isBn ? 'থিম মোড' : 'Appearance'}
        </p>
        <div className="grid grid-cols-3 gap-1 rounded-full border border-mg bg-mg-surface-alt p-1">
          {(['SYSTEM', 'LIGHT', 'DARK'] as AppearanceMode[]).map((mode) => {
            const active = appearanceMode === mode;
            const label = mode === 'SYSTEM' ? 'System' : mode === 'LIGHT' ? 'Light' : 'Dark';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setAppearance(mode)}
                className={`mg-press rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'bg-mg-surface text-mg-primary shadow-sm' : 'text-mg-secondary'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Your Things */}
      <section className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {isBn ? 'আপনার তালিকা' : 'Your Things'}
        </p>
        <div className="divide-y divide-[var(--mg-border)] overflow-hidden radius-card border border-mg bg-mg-surface">
          <SettingsRow
            title={isBn ? 'সেভ করা আইটেম' : 'Saved items'}
            trailing={`${savedTotalCount}`}
            onClick={() => navigate({ name: 'saved' })}
          />
          <SettingsRow
            title={isBn ? 'অর্ডার' : 'Orders'}
            trailing={`${orders.length}`}
            onClick={() => navigate({ name: 'orders' })}
          />
          <SettingsRow
            title={isBn ? 'শপিং ব্যাগ' : 'Shopping bag'}
            trailing={cartItemCount > 0 ? `${cartItemCount} pcs` : 'Empty'}
            onClick={() => navigate({ name: 'bag' })}
          />
          <SettingsRow
            title={isBn ? 'নোটিফিকেশন' : 'Notifications'}
            trailing={unreadNotificationsCount > 0 ? `${unreadNotificationsCount} new` : 'All read'}
            onClick={() => navigate({ name: 'notifications' })}
          />
        </div>
      </section>

      {/* Shop Settings */}
      <section className="space-y-2">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          {isBn ? 'সেটিংস' : 'Shop Settings'}
        </p>
        <div className="divide-y divide-[var(--mg-border)] overflow-hidden radius-card border border-mg bg-mg-surface">
          <SettingsRow
            title={isBn ? 'ব্র্যান্ড কাস্টমাইজার' : 'Brand customizer'}
            trailing={brandConfig.presetName}
            onClick={() => navigate({ name: 'brand' })}
          />
          <SettingsRow
            title={isBn ? 'নোটিফিকেশন সেটিংস' : 'Notification settings'}
            onClick={() => navigate({ name: 'notification_settings' })}
          />
          <SettingsRow
            title={isBn ? 'মুদ্রা ও অঞ্চল' : 'Currency & region'}
            trailing={currency}
            onClick={() => navigate({ name: 'currency' })}
          />
          <SettingsRow
            title={isBn ? 'আমাদের সাথে কাজ করুন' : 'Work with us'}
            onClick={() => navigate({ name: 'work_with_me' })}
          />
          <SettingsRow
            title={isBn ? 'গোপনীয়তা ও শর্তাবলী' : 'Privacy & Terms'}
            onClick={() => navigate({ name: 'static_info', kind: 'privacy' })}
          />
          <button
            type="button"
            onClick={resetDemoData}
            className="mg-press flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium text-mg-secondary hover:bg-mg-surface-alt/60 cursor-pointer"
          >
            {isBn ? 'ডেটা রিসেট করুন' : 'Reset preferences & added items'}
          </button>
        </div>
      </section>

      {/* Sign Out Pill Button */}
      <button
        type="button"
        onClick={() => void signOut()}
        className="mg-press flex h-[46px] w-full items-center justify-center rounded-full border border-mg-alert/35 bg-mg-surface text-sm font-semibold text-mg-alert hover:bg-mg-alert/10 cursor-pointer"
      >
        {isBn ? 'সাইন আউট' : 'Sign out'}
      </button>

      <p className="pt-2 pb-1 text-center text-xs font-semibold tracking-wider text-mg-secondary uppercase">
        GemRus Production
      </p>

      {/* Edit Visit & Contact Dialog Modal */}
      {showEditModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            onClick={() => setShowEditModal(false)}
          >
            <form
              onSubmit={handleSaveContact}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[380px] max-h-[85dvh] overflow-y-auto rounded-[20px] border border-mg bg-mg-surface p-5 shadow-2xl space-y-4"
            >
              <h2 className="text-lg font-bold text-mg-primary">
                {isBn ? 'যোগাযোগের তথ্য সম্পাদনা' : 'Edit Visit & Contact'}
              </h2>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-mg-secondary">
                  {isBn ? 'খোলার সময়' : 'Hours'}
                </span>
                <input
                  type="text"
                  value={draftHours}
                  onChange={(e) => setDraftHours(e.target.value)}
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-mg-secondary">
                  {isBn ? 'ঠিকানা' : 'Address'}
                </span>
                <textarea
                  rows={2}
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  className="w-full rounded-xl border border-mg bg-mg-canvas px-3.5 py-2.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-mg-secondary">
                  {isBn ? 'ফোন' : 'Phone'}
                </span>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-mg-secondary">
                  {isBn ? 'ইমেইল' : 'Email'}
                </span>
                <input
                  type="email"
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                />
              </label>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="mg-press h-[44px] rounded-full px-4 text-xs font-semibold text-mg-secondary hover:text-mg-primary cursor-pointer"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <PrimaryButton type="submit" className="h-[44px] px-5 text-xs">
                  {isBn ? 'সংরক্ষণ' : 'Save'}
                </PrimaryButton>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};

const StatTile: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="mg-neon-card min-w-0 radius-card border border-mg bg-mg-surface px-2.5 py-3.5 text-center">
    <p className="text-xl font-bold text-mg-primary tabular-nums">{value}</p>
    <p className="mt-0.5 truncate text-[11px] text-mg-secondary">{label}</p>
  </div>
);

const PillarCard: React.FC<{ icon: React.ReactNode; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => (
  <div className="mg-neon-card min-w-0 radius-card border border-mg bg-mg-surface p-3.5">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary">
      {icon}
    </div>
    <h3 className="mt-2.5 truncate text-[13px] font-semibold text-mg-primary">{title}</h3>
    <p className="mt-0.5 text-[11px] leading-snug text-mg-secondary mg-wrap-anywhere">{body}</p>
  </div>
);

const InfoRow: React.FC<{ icon: React.ReactNode; title: string; subtitle: string }> = ({
  icon,
  title,
  subtitle,
}) => (
  <div className="flex items-start gap-3 px-4 py-3.5">
    <span className="mt-0.5 shrink-0 text-mg-accent">{icon}</span>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold text-mg-primary mg-wrap-anywhere">{title}</p>
      {subtitle && (
        <p className="mt-0.5 text-xs leading-snug text-mg-secondary mg-wrap-anywhere">
          {subtitle}
        </p>
      )}
    </div>
  </div>
);

const SettingsRow: React.FC<{
  title: string;
  trailing?: string;
  onClick: () => void;
}> = ({ title, trailing, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="mg-press flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-mg-surface-alt/60 cursor-pointer"
  >
    <span className="min-w-0 flex-1 truncate text-sm font-medium text-mg-primary">{title}</span>
    <span className="flex shrink-0 items-center gap-1.5 text-xs text-mg-secondary tabular-nums">
      {trailing && <span>{trailing}</span>}
      <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
    </span>
  </button>
);
