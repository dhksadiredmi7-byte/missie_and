import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  PlusCircle,
  Shirt,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { HOME_HERO_SLIDES } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, GlassIconButton, PrimaryButton, SectionHeading } from '../components/CommonUI';

export const HomeScreen: React.FC = () => {
  const {
    language,
    setLanguage,
    unreadNotificationsCount,
    clothesList,
    foodList,
    newsletterSubscribed,
    toggleNewsletter,
    navigate,
  } = useStore();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HOME_HERO_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, []);

  const currentHero = HOME_HERO_SLIDES[activeSlide];
  const isBn = language === 'BN';

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Clothes · Men · Women · Amish Food
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-mg-primary sm:text-4xl">
            {isBn ? 'আমিশঘর' : 'AmishGhar'}
          </h1>
          <p className="mt-1 text-sm text-mg-secondary sm:text-base">
            {isBn
              ? 'পোশাক ও ঘরোয়া আমিশ ফুডের বিশ্বস্ত দোকান'
              : 'Curated clothing & homestyle Amish Food shop'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(isBn ? 'EN' : 'BN')}
            className="min-h-[44px] rounded-full border border-[#E0A458]/55 bg-mg-surface px-4 text-xs font-semibold text-mg-primary transition hover:bg-mg-surface-alt cursor-pointer"
          >
            {isBn ? 'EN' : 'বাংলা'}
          </button>
          <GlassIconButton
            onClick={() => navigate({ name: 'notifications' })}
            ariaLabel="Notifications"
            badgeCount={unreadNotificationsCount}
          >
            <Bell className="h-5 w-5" />
          </GlassIconButton>
        </div>
      </div>

      {/* Hero Split on Desktop / Stacked on Mobile */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
        {/* Flat-Rate ৳100 Featured Card */}
        <button
          type="button"
          onClick={() => navigate({ name: 'looks' })}
          className="group relative flex flex-col justify-between overflow-hidden radius-modal border border-[#E0A458]/45 p-6 text-left transition hover:border-[#E0A458]/80 lg:col-span-5 cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #1D1510 0%, #3A2416 55%, #1D1510 100%)',
            boxShadow: '0 18px 36px -18px rgba(224,164,88,0.38)',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#E0A458] uppercase">
                Limited Drop · Flat Rate
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#FBF7F1] sm:text-3xl">
                {isBn ? '১০০ টাকায় স্টাইল' : 'Style for ৳100'}
              </h2>
              <p className="mt-1.5 text-sm text-[#D9CBB8]">
                {isBn ? 'ছেলে ও মেয়েদের বাছাইকৃত পোশাক।' : 'Hand-picked Men & Women pieces.'}
              </p>
            </div>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#E0A458]/55 bg-[#E0A458]/15 text-base font-bold text-[#FBF7F1] tabular-nums">
              ৳100
            </div>
          </div>
          <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0A458] transition group-hover:translate-x-0.5">
            <span>{isBn ? 'সব পোশাক দেখুন' : 'Explore looks'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* Animated Ken Burns Hero Slideshow */}
        <div
          onClick={() => navigate({ name: currentHero.target })}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && navigate({ name: currentHero.target })}
          className="relative h-[260px] overflow-hidden radius-modal sm:h-[300px] lg:col-span-7 lg:h-full lg:min-h-[260px] cursor-pointer"
        >
          <EditorialArtwork
            palette={currentHero.palette}
            imageUri={currentHero.imageUri}
            alt={currentHero.title}
            darkBottomScrim
            kenBurns
            className="h-full w-full"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-[#EBD2B7] uppercase">
                {currentHero.badge}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#FBF7F1] sm:text-3xl">
                {currentHero.title}
              </h2>
              <p className="mt-1 text-xs text-[#FBF7F1]/85 sm:text-sm">{currentHero.subtitle}</p>
            </div>
            <div
              className="flex shrink-0 items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              {HOME_HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.badge}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show ${s.title}`}
                  className="h-1.5 rounded-full transition-all cursor-pointer"
                  style={{
                    width: idx === activeSlide ? '20px' : '7px',
                    backgroundColor: idx === activeSlide ? '#E0A458' : 'rgba(251,247,241,0.45)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2x2 / 4-col Quick Links */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <QuickLinkCard
          icon={<Shirt className="h-5 w-5" />}
          title="Clothes · ৳100"
          subtitle={`${clothesList.length} outfits`}
          onClick={() => navigate({ name: 'looks' })}
        />
        <QuickLinkCard
          icon={<UtensilsCrossed className="h-5 w-5" />}
          title="Amish Food"
          subtitle={`${foodList.length} fresh dishes`}
          onClick={() => navigate({ name: 'food' })}
        />
        <QuickLinkCard
          icon={<PlusCircle className="h-5 w-5" />}
          title="Add Items"
          subtitle="Clothes & food"
          onClick={() => navigate({ name: 'add' })}
        />
        <QuickLinkCard
          icon={<Store className="h-5 w-5" />}
          title="About Shop"
          subtitle="AmishGhar info"
          onClick={() => navigate({ name: 'about' })}
        />
      </div>

      {/* Fresh Daily Clothes */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="New In · ৳100"
          title="Fresh Daily Clothes"
          actionLabel="See all"
          onAction={() => navigate({ name: 'looks' })}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {clothesList.slice(0, 5).map((cloth) => (
            <button
              key={cloth.id}
              type="button"
              onClick={() => navigate({ name: 'look_detail', lookId: cloth.id })}
              className="group overflow-hidden radius-card border border-mg bg-mg-surface text-left transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <EditorialArtwork
                  palette={cloth.palette}
                  imageUri={cloth.imageUri}
                  alt={cloth.title}
                  className="h-full w-full transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <p className="text-[11px] font-medium text-mg-secondary">
                  {cloth.category} · <span className="font-semibold text-mg-accent tabular-nums">৳{cloth.priceTaka}</span>
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-mg-primary">{cloth.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Amish Food Picks */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="Fresh Daily"
          title="Amish Food Picks"
          actionLabel="See all"
          onAction={() => navigate({ name: 'food' })}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {foodList.slice(0, 5).map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => navigate({ name: 'food' })}
              className="group overflow-hidden radius-card border border-mg bg-mg-surface text-left transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <EditorialArtwork
                  palette={food.palette}
                  imageUri={food.imageUri}
                  alt={food.name}
                  className="h-full w-full transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-3">
                <p className="text-[11px] font-medium text-mg-secondary">
                  {food.category} · <span className="font-semibold text-mg-accent tabular-nums">৳{food.priceTaka}</span>
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-mg-primary">{food.name}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Newsletter Card */}
      <section className="flex flex-col gap-4 radius-modal border border-mg bg-mg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Shop Updates
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-mg-primary">
            Join AmishGhar updates
          </h2>
          <p className="mt-1 text-sm text-mg-secondary">
            Alerts on ৳100 clothing drops and daily Amish Food specials.
          </p>
        </div>
        <PrimaryButton onClick={toggleNewsletter}>
          <span>{newsletterSubscribed ? 'Subscribed ✓' : 'Subscribe'}</span>
          {!newsletterSubscribed && <ArrowRight className="h-4 w-4" />}
        </PrimaryButton>
      </section>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-3 border-t border-mg pt-8 pb-4 text-center">
        <BrandWordmark text={isBn ? 'আমিশঘর' : 'AmishGhar'} className="text-2xl text-mg-primary" />
        <div className="flex items-center gap-6 text-xs text-mg-secondary">
          <button
            type="button"
            onClick={() => navigate({ name: 'static_info', kind: 'privacy' })}
            className="hover:text-mg-primary cursor-pointer"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'static_info', kind: 'terms' })}
            className="hover:text-mg-primary cursor-pointer"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => navigate({ name: 'static_info', kind: 'contact' })}
            className="hover:text-mg-primary cursor-pointer"
          >
            Contact
          </button>
        </div>
        <p className="text-[11px] text-mg-secondary/75">© 2026 AmishGhar. All rights reserved.</p>
      </footer>
    </div>
  );
};

const QuickLinkCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}> = ({ icon, title, subtitle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-start radius-card border border-mg bg-mg-surface p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm cursor-pointer"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary">
      {icon}
    </div>
    <p className="mt-3 text-sm font-semibold text-mg-primary">{title}</p>
    <p className="text-xs text-mg-secondary">{subtitle}</p>
  </button>
);
