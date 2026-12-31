import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { CURRENCY_OPTIONS } from '../types/models';
import { INITIAL_PRODUCTS, TRAVEL_POSTS } from '../data/repository';
import { BUSINESS_INFO } from '../data/businessInfo';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { AnimatedCheckmark, PrimaryButton, SaveHeartButton, SimpleHeader } from '../components/CommonUI';

export const SavedScreen: React.FC = () => {
  const {
    clothesList,
    foodList,
    savedLookIds,
    savedPostIds,
    savedProductIds,
    savedFoodIds,
    savedTotalCount,
    formatPrice,
    toggleSaveLook,
    toggleSavePost,
    toggleSaveProduct,
    toggleSaveFood,
    goBack,
    navigate,
  } = useStore();

  const looks = clothesList.filter((l) => savedLookIds.includes(l.id));
  const foods = foodList.filter((f) => savedFoodIds.includes(f.id));
  const posts = TRAVEL_POSTS.filter((p) => savedPostIds.includes(p.id));
  const products = INITIAL_PRODUCTS.filter((p) => savedProductIds.includes(p.id));

  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-5">
        <SimpleHeader title={`Saved (${savedTotalCount})`} onBack={goBack} />

        {savedTotalCount === 0 && (
          <div className="radius-card border border-mg bg-mg-surface p-10 text-center">
            <p className="font-display text-xl font-bold text-mg-primary">Nothing saved yet</p>
            <p className="mt-1 text-sm text-mg-secondary">
              Tap the heart on any look, dish, product, or travel note to keep it here.
            </p>
          </div>
        )}

        {products.length > 0 && (
          <section className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Products
            </p>
            {products.map((p) => (
              <div
                key={p.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'product_detail', productId: p.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' && navigate({ name: 'product_detail', productId: p.id })
                }
                className="flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3 cursor-pointer"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <EditorialArtwork palette={p.palette} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mg-primary">{p.name}</p>
                  <p className="text-xs text-mg-secondary tabular-nums">
                    {formatPrice(p.priceUsd)}
                  </p>
                </div>
                <SaveHeartButton isSaved onToggle={() => toggleSaveProduct(p.id)} />
              </div>
            ))}
          </section>
        )}

        {looks.length > 0 && (
          <section className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Looks
            </p>
            {looks.map((l) => (
              <div
                key={l.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'look_detail', lookId: l.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' && navigate({ name: 'look_detail', lookId: l.id })
                }
                className="flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3 cursor-pointer"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <EditorialArtwork
                    palette={l.palette}
                    imageUri={l.imageUri}
                    alt={l.title}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mg-primary">{l.title}</p>
                  <p className="text-xs text-mg-secondary">
                    ৳{l.priceTaka} · {l.category} · {l.season}
                  </p>
                </div>
                <SaveHeartButton isSaved onToggle={() => toggleSaveLook(l.id)} />
              </div>
            ))}
          </section>
        )}

        {foods.length > 0 && (
          <section className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Amish Food
            </p>
            {foods.map((food) => (
              <div
                key={food.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'food' })}
                onKeyDown={(e) => e.key === 'Enter' && navigate({ name: 'food' })}
                className="flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3 cursor-pointer"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <EditorialArtwork
                    palette={food.palette}
                    imageUri={food.imageUri}
                    alt={food.name}
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mg-primary">{food.name}</p>
                  <p className="text-xs text-mg-secondary tabular-nums">
                    ৳{food.priceTaka} · {food.category}
                  </p>
                </div>
                <SaveHeartButton isSaved onToggle={() => toggleSaveFood(food.id)} />
              </div>
            ))}
          </section>
        )}

        {posts.length > 0 && (
          <section className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Journal
            </p>
            {posts.map((post) => (
              <div
                key={post.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'post_detail', postId: post.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' && navigate({ name: 'post_detail', postId: post.id })
                }
                className="flex items-center gap-3 radius-card border border-mg bg-mg-surface p-3 cursor-pointer"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                  <EditorialArtwork palette={post.palette} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-mg-primary">{post.title}</p>
                  <p className="text-xs text-mg-secondary">{post.location}</p>
                </div>
                <SaveHeartButton isSaved onToggle={() => toggleSavePost(post.id)} />
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};

export const OrdersScreen: React.FC = () => {
  const { orders, formatPrice, goBack } = useStore();
  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-4">
        <SimpleHeader title="Orders" onBack={goBack} />
        {orders.length === 0 && (
          <div className="radius-card border border-mg bg-mg-surface p-10 text-center">
            <p className="font-display text-xl font-bold text-mg-primary">No orders yet</p>
            <p className="mt-1 text-sm text-mg-secondary">
              Your placed demo orders will appear here and sync with your account.
            </p>
          </div>
        )}
        {orders.map((order, idx) => (
          <div
            key={order.id}
            className="radius-card border border-mg bg-mg-surface p-5 space-y-2 mg-stagger-in"
            style={{ ['--mg-stagger' as string]: Math.min(idx, 10) }}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-mg-primary tabular-nums">{order.id}</span>
              <span className="text-xs font-semibold text-mg-accent">{order.status}</span>
            </div>
            <p className="text-xs text-mg-secondary">{order.date}</p>
            <p className="text-sm text-mg-primary">{order.itemsSummary}</p>
            <hr className="border-[var(--mg-border)] my-2" />
            <div className="flex justify-between text-xs">
              <span className="text-mg-secondary tabular-nums">{order.itemCount} items</span>
              <span className="font-semibold text-mg-primary tabular-nums">
                {formatPrice(order.totalUsd)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NotificationsScreen: React.FC = () => {
  const { notifications, unreadNotificationsCount, markAllNotificationsRead, goBack, navigate } =
    useStore();

  const openHint = (hint: string) => {
    if (hint.startsWith('vlog:')) {
      navigate({ name: 'vlog_player', vlogId: hint.slice(5) });
    } else if (hint.startsWith('product:')) {
      navigate({ name: 'product_detail', productId: hint.slice(8) });
    } else if (hint === 'orders') {
      navigate({ name: 'orders' });
    }
  };

  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-3">
        <SimpleHeader
          title="Notifications"
          onBack={goBack}
          rightSlot={
            unreadNotificationsCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-mg-accent hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            ) : undefined
          }
        />

        {notifications.length === 0 && (
          <div className="radius-card border border-mg bg-mg-surface p-10 text-center">
            <p className="font-display text-xl font-bold text-mg-primary">All caught up</p>
            <p className="mt-1 text-sm text-mg-secondary">
              Order updates and store alerts will appear here.
            </p>
          </div>
        )}

        {notifications.map((n, idx) => (
          <button
            key={n.id}
            type="button"
            onClick={() => openHint(n.routeHint)}
            className="mg-press mg-stagger-in flex w-full items-start gap-3 radius-card border bg-mg-surface p-4 text-left hover:bg-mg-surface-alt/50 cursor-pointer"
            style={{
              borderColor: n.isUnread ? 'var(--mg-secondary)' : 'var(--mg-border)',
              ['--mg-stagger' as string]: Math.min(idx, 10),
            }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-mg-primary">
                  {n.title}
                  {n.isUnread && <span className="ml-2 text-[11px] font-medium text-mg-accent">New</span>}
                </p>
                <span className="shrink-0 text-[11px] text-mg-secondary">{n.timeAgo}</span>
              </div>
              <p className="mt-1 text-sm text-mg-secondary">{n.body}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const NotificationSettingsScreen: React.FC = () => {
  const { pushVlogs, pushRestocks, pushOrders, setPushSetting, goBack } = useStore();
  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-4">
        <SimpleHeader title="Notification settings" onBack={goBack} />
        <div className="divide-y divide-[var(--mg-border)] radius-card border border-mg bg-mg-surface">
          <ToggleRow
            title="New vlogs & posts"
            subtitle="Get notified when a new film drops"
            checked={pushVlogs}
            onChange={(val) => setPushSetting({ pushVlogs: val })}
          />
          <ToggleRow
            title="Restocks & launches"
            subtitle="Back-in-stock alerts for saved items"
            checked={pushRestocks}
            onChange={(val) => setPushSetting({ pushRestocks: val })}
          />
          <ToggleRow
            title="Order updates"
            subtitle="Shipping and delivery confirmations"
            checked={pushOrders}
            onChange={(val) => setPushSetting({ pushOrders: val })}
          />
        </div>
      </div>
    </div>
  );
};

const ToggleRow: React.FC<{
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ title, subtitle, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-4">
    <div>
      <p className="text-sm font-semibold text-mg-primary">{title}</p>
      <p className="text-xs text-mg-secondary">{subtitle}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative h-7 w-12 shrink-0 rounded-full transition-colors cursor-pointer"
      style={{
        backgroundColor: checked ? 'var(--mg-primary)' : 'var(--mg-surface-alt)',
      }}
    >
      <span
        className="absolute top-1 left-1 h-5 w-5 rounded-full bg-[#FBF7F1] shadow transition-transform"
        style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  </div>
);

export const CurrencyScreen: React.FC = () => {
  const { currency, setCurrency, goBack } = useStore();
  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-4">
        <SimpleHeader title="Currency & region" onBack={goBack} />
        <div className="divide-y divide-[var(--mg-border)] radius-card border border-mg bg-mg-surface">
          {CURRENCY_OPTIONS.map((cur) => {
            const selected = currency === cur.code;
            return (
              <button
                key={cur.code}
                type="button"
                onClick={() => setCurrency(cur.code)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-mg-surface-alt/60 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-mg-primary">
                    {cur.code} ({cur.symbol})
                  </p>
                  <p className="text-xs text-mg-secondary">{cur.label}</p>
                </div>
                {selected && <Check className="h-4 w-4 text-mg-accent" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const WorkWithMeScreen: React.FC = () => {
  const { goBack } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-xl px-4 sm:px-6 space-y-5">
        <SimpleHeader title="Work with us" onBack={goBack} />

        {submitted ? (
          <div className="radius-card border border-mg bg-mg-surface p-8 text-center space-y-3 mg-stagger-in">
            <AnimatedCheckmark className="mx-auto h-10 w-10 text-[#2E6B47]" />
            <h2 className="font-display text-2xl font-bold text-mg-primary">Note received!</h2>
            <p className="text-sm text-mg-secondary">
              Thanks for reaching out. AmishGhar will reply within 2–3 business days (demo mode).
            </p>
            <div className="pt-2">
              <PrimaryButton onClick={goBack}>Done</PrimaryButton>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim() && email.includes('@')) setSubmitted(true);
            }}
            className="space-y-4"
          >
            <p className="text-sm text-mg-secondary">
              Brand partnerships, editorial shoots, and slow-travel collaborations.
            </p>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name / Brand"
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your project"
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
            <PrimaryButton
              type="submit"
              disabled={!name.trim() || !email.includes('@')}
              className="w-full"
            >
              Send inquiry
            </PrimaryButton>
          </form>
        )}
      </div>
    </div>
  );
};

export const StaticInfoScreen: React.FC<{ kind: 'privacy' | 'terms' | 'contact' }> = ({ kind }) => {
  const { goBack } = useStore();
  let address: string = BUSINESS_INFO.fullAddress;
  let phoneText: string = BUSINESS_INFO.phonesDisplay;
  let email: string = BUSINESS_INFO.email;
  let hours: string = BUSINESS_INFO.hours;

  if (kind === 'contact') {
    try {
      const raw = localStorage.getItem('amishghar_contact_info_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as {
          hours?: string;
          location?: string;
          phone?: string;
          email?: string;
        };
        if (parsed.location?.trim() && parsed.location.trim() !== 'Dhaka, Bangladesh') {
          address = parsed.location.trim();
        }
        if (parsed.phone?.trim()) phoneText = parsed.phone.trim();
        if (parsed.email?.trim()) email = parsed.email.trim();
        if (parsed.hours?.trim()) hours = parsed.hours.trim();
      }
    } catch {
      // Use defaults
    }
  }

  const content =
    kind === 'terms'
      ? {
          title: 'Terms of Use',
          body: `This web edition showcases the ${BUSINESS_INFO.fullTitle} fashion, lifestyle, and Amish Food experience. All orders, newsletter subscriptions, and payments run locally in demo mode with no real charges.`,
        }
      : kind === 'contact'
      ? {
          title: 'Location & Contact',
          body: '',
        }
      : {
          title: 'Privacy Policy',
          body: 'Your account sign-in is handled with Firebase Authentication (Google Sign-In). Your preferences, saved items, orders, and added catalog items are stored privately under your user ID in Cloud Firestore and are only accessible to you.',
        };

  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-4">
        <SimpleHeader title={content.title} onBack={goBack} />
        {kind === 'contact' ? (
          <div className="mg-neon-card mg-neon-glow-subtle mg-stagger-in divide-y divide-[var(--mg-border)] overflow-hidden radius-card border border-[#E0A458]/40 bg-mg-surface">
            <div className="p-5">
              <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
                {BUSINESS_INFO.banglaName}
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-mg-primary">
                {BUSINESS_INFO.fullTitle}
              </h2>
            </div>
            <div className="flex items-start gap-3 px-5 py-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mg-accent" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-mg-primary">Address</p>
                <p className="mt-0.5 text-sm leading-relaxed text-mg-secondary mg-wrap-anywhere">
                  {address}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-5 py-4">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-mg-accent" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-mg-primary">Phone</p>
                {phoneText === BUSINESS_INFO.phonesDisplay ? (
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <a
                      href={BUSINESS_INFO.primaryPhoneHref}
                      className="mg-press inline-flex items-center rounded-full border border-[#E0A458]/45 bg-mg-surface-alt px-3 py-1.5 text-xs font-semibold text-mg-primary tabular-nums hover:border-[#E0A458]"
                    >
                      {BUSINESS_INFO.primaryPhone}
                    </a>
                    <a
                      href={BUSINESS_INFO.secondaryPhoneHref}
                      className="mg-press inline-flex items-center rounded-full border border-[#E0A458]/45 bg-mg-surface-alt px-3 py-1.5 text-xs font-semibold text-mg-primary tabular-nums hover:border-[#E0A458]"
                    >
                      {BUSINESS_INFO.secondaryPhone}
                    </a>
                  </div>
                ) : (
                  <p className="mt-0.5 text-sm text-mg-secondary mg-wrap-anywhere tabular-nums">
                    {phoneText}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3 px-5 py-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-mg-accent" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-mg-primary">Hours</p>
                <p className="mt-0.5 text-sm text-mg-secondary mg-wrap-anywhere">{hours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 px-5 py-4">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-mg-accent" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-mg-primary">Email</p>
                <p className="mt-0.5 text-sm text-mg-secondary mg-wrap-anywhere">{email}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mg-neon-card mg-stagger-in radius-card border border-mg bg-mg-surface p-6">
            <p className="whitespace-pre-line text-sm leading-relaxed text-mg-primary sm:text-base">
              {content.body}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
