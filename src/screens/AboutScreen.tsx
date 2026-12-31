import React from 'react';
import {
  ChevronRight,
  Clock,
  Layers,
  Mail,
  MapPin,
  Shirt,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { AppearanceMode } from '../types/models';
import { useStore } from '../context/StoreContext';
import { BrandWordmark } from '../components/CommonUI';

export const AboutScreen: React.FC = () => {
  const {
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
    signOut,
  } = useStore();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          AmishGhar
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-mg-primary sm:text-4xl">About</h1>
      </div>

      {/* Dark Editorial Hero Brand Card */}
      <div
        className="radius-modal border border-[#E0A458]/45 p-6 sm:p-8"
        style={{
          background: 'linear-gradient(135deg, #1A130E 0%, #332116 55%, #1A130E 100%)',
        }}
      >
        <div className="flex items-center gap-4">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-[#E0A458]/55 bg-[#E0A458]/15 text-[#FBF7F1]">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <BrandWordmark text="AmishGhar" className="text-3xl text-[#FBF7F1]" />
            <p className="text-xs font-medium text-[#E0A458]">Fashion &amp; Amish Food · Dhaka</p>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E6D9C9] sm:text-base">
          Built on one simple promise: refined everyday clothing for men and women at honest
          flat-rate pricing starting at ৳100, paired with freshly made homestyle Amish Food.
        </p>
      </div>

      {/* Live Stats Bar */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatTile value={String(clothesList.length)} label="Clothes" />
        <StatTile value={String(foodList.length)} label="Amish Food" />
        <StatTile value="৳100" label="Flat Drop" />
      </div>

      {/* Two Pillars */}
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <PillarCard
          icon={<Shirt className="h-5 w-5" />}
          title="Clothes Studio"
          body="Men & Women seasonal edits at ৳100."
        />
        <PillarCard
          icon={<UtensilsCrossed className="h-5 w-5" />}
          title="Amish Food"
          body="Fresh khichuri, singara, doi & lassi."
        />
      </div>

      {/* Visit & Contact */}
      <section className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          Visit &amp; Contact
        </p>
        <div className="divide-y divide-[var(--mg-border)] radius-card border border-mg bg-mg-surface">
          <InfoRow icon={<Clock className="h-4 w-4" />} title="Hours" subtitle="Open daily · 9:00 AM – 10:00 PM" />
          <InfoRow icon={<MapPin className="h-4 w-4" />} title="Location" subtitle="Dhaka, Bangladesh" />
          <InfoRow icon={<Mail className="h-4 w-4" />} title="Email" subtitle="hello@amishghar.app" />
          <InfoRow icon={<Layers className="h-4 w-4" />} title="ShopSoftware" subtitle="Web edition" />
        </div>
      </section>

      {/* Appearance Switcher */}
      <section className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          Appearance
        </p>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-mg-surface-alt p-1">
          {(['SYSTEM', 'LIGHT', 'DARK'] as AppearanceMode[]).map((mode) => {
            const active = appearanceMode === mode;
            const label = mode === 'SYSTEM' ? 'System' : mode === 'LIGHT' ? 'Light' : 'Dark';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setAppearance(mode)}
                className={`rounded-full py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-mg-surface text-mg-primary shadow-sm'
                    : 'text-mg-secondary hover:text-mg-primary'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Your Things */}
      <section className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          Your Things
        </p>
        <div className="divide-y divide-[var(--mg-border)] radius-card border border-mg bg-mg-surface">
          <SettingsRow
            title="Saved items"
            trailing={`${savedTotalCount}`}
            onClick={() => navigate({ name: 'saved' })}
          />
          <SettingsRow
            title="Orders"
            trailing={`${orders.length}`}
            onClick={() => navigate({ name: 'orders' })}
          />
          <SettingsRow
            title="Shopping bag"
            trailing={cartItemCount > 0 ? `${cartItemCount} pieces` : 'Empty'}
            onClick={() => navigate({ name: 'bag' })}
          />
          <SettingsRow
            title="Notifications"
            trailing={unreadNotificationsCount > 0 ? `${unreadNotificationsCount} new` : 'All read'}
            onClick={() => navigate({ name: 'notifications' })}
          />
        </div>
      </section>

      {/* Shop Settings */}
      <section className="space-y-2.5">
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          Shop Settings
        </p>
        <div className="divide-y divide-[var(--mg-border)] radius-card border border-mg bg-mg-surface">
          <SettingsRow
            title="Brand customizer"
            trailing={brandConfig.presetName}
            onClick={() => navigate({ name: 'brand' })}
          />
          <SettingsRow
            title="Notification settings"
            onClick={() => navigate({ name: 'notification_settings' })}
          />
          <SettingsRow
            title="Currency & region"
            trailing={currency}
            onClick={() => navigate({ name: 'currency' })}
          />
          <SettingsRow
            title="Work with us"
            onClick={() => navigate({ name: 'work_with_me' })}
          />
          <SettingsRow
            title="Privacy & Terms"
            onClick={() => navigate({ name: 'static_info', kind: 'privacy' })}
          />
          <button
            type="button"
            onClick={resetDemoData}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium text-mg-secondary hover:bg-mg-surface-alt/60 cursor-pointer"
          >
            Reset demo data
          </button>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-mg-alert hover:bg-mg-surface-alt/60 cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
};

const StatTile: React.FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="radius-card border border-mg bg-mg-surface px-3 py-4 text-center">
    <p className="font-display text-2xl font-bold text-mg-primary tabular-nums">{value}</p>
    <p className="mt-0.5 text-xs text-mg-secondary">{label}</p>
  </div>
);

const PillarCard: React.FC<{ icon: React.ReactNode; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => (
  <div className="radius-card border border-mg bg-mg-surface p-4 sm:p-5">
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary">
      {icon}
    </div>
    <h3 className="mt-3 text-sm font-semibold text-mg-primary">{title}</h3>
    <p className="mt-0.5 text-xs text-mg-secondary">{body}</p>
  </div>
);

const InfoRow: React.FC<{ icon: React.ReactNode; title: string; subtitle: string }> = ({
  icon,
  title,
  subtitle,
}) => (
  <div className="flex items-center gap-3 px-4 py-3.5">
    <span className="text-mg-accent shrink-0">{icon}</span>
    <div>
      <p className="text-sm font-semibold text-mg-primary">{title}</p>
      {subtitle && <p className="text-xs text-mg-secondary">{subtitle}</p>}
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
    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-mg-surface-alt/60 cursor-pointer"
  >
    <span className="text-sm font-medium text-mg-primary">{title}</span>
    <span className="flex items-center gap-1.5 text-xs text-mg-secondary tabular-nums">
      {trailing && <span>{trailing}</span>}
      <ChevronRight className="h-4 w-4" />
    </span>
  </button>
);
