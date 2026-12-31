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
import { BUSINESS_INFO } from '../data/businessInfo';
import { EditorialArtwork } from '../components/EditorialArtwork';
import {
  BrandWordmark,
  GlassIconButton,
  PrimaryButton,
  ScreenHeader,
  SectionHeading,
} from '../components/CommonUI';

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
    <div className="space-y-6">
      {/* Header Row with overflow-safe text + shrink-0 EN | বাংলা pill */}
      <ScreenHeader
        eyebrow={isBn ? 'পোশাক · ছেলে · মেয়ে · আমিশ ফুড' : 'Clothes · Men · Women · Amish Food'}
        title={isBn ? 'আমিশ ঘর' : 'AmishGhar'}
        subtitle={
          isBn
            ? 'পোশাক ও ঘরোয়া আমিশ ফুডের বিশ্বস্ত দোকান'
            : 'Curated clothing & homestyle Amish Food shop'
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
        rightExtra={
          <GlassIconButton
            onClick={() => navigate({ name: 'notifications' })}
            ariaLabel="Notifications"
            badgeCount={unreadNotificationsCount}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </GlassIconButton>
        }
      />

      {/* ৳100 Flat Rate Featured Promo Card (subtle amber glow reserved here) */}
      <button
        type="button"
        onClick={() => navigate({ name: 'looks' })}
        className="mg-press mg-drop-banner mg-stagger-in group relative w-full overflow-hidden rounded-[20px] border border-[#E0A458]/50 p-5 text-left cursor-pointer"
        style={{
          background: 'linear-gradient(135deg, #1B130E 0%, #382315 58%, #1A120D 100%)',
          ['--mg-stagger' as string]: 0,
        }}
      >
        <span aria-hidden="true" className="mg-drop-sheen" />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-wider text-[#FFCA7A] uppercase">
              {isBn ? 'সীমিত সময়ের অফার' : 'Limited Drop · Flat Rate'}
            </p>
            <h2 className="mt-1.5 text-[22px] font-bold leading-tight text-[#F7F0E8] mg-wrap-anywhere">
              {isBn ? '১০০ টাকায় স্টাইল' : 'Style for ৳100'}
            </h2>
            <p className="mt-1 text-xs leading-snug text-[#D9CBB8]">
              {isBn ? 'ছেলে ও মেয়েদের বাছাইকৃত পোশাক।' : 'Hand-picked Men & Women pieces.'}
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E0A458]/60 bg-[#E0A458]/15 text-sm font-bold text-[#F7F0E8] tabular-nums">
            ৳100
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0A458]">
          <span>{isBn ? 'সব পোশাক দেখুন' : 'Explore looks'}</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </div>
      </button>

      {/* Auto-cycling Hero Card */}
      <div
        onClick={() => navigate({ name: currentHero.target })}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && navigate({ name: currentHero.target })}
        className="mg-press relative h-[210px] w-full overflow-hidden rounded-[20px] border border-mg cursor-pointer"
      >
        <EditorialArtwork
          palette={currentHero.palette}
          imageUri={currentHero.imageUri}
          alt={currentHero.title}
          darkBottomScrim
          kenBurns
          className="h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold tracking-wider text-[#FFCA7A] uppercase">
              {currentHero.badge}
            </p>
            <h2 className="mt-0.5 truncate text-lg font-bold text-[#F7F0E8]">
              {currentHero.title}
            </h2>
            <p className="mt-0.5 truncate text-xs text-[#F7F0E8]/85">{currentHero.subtitle}</p>
          </div>
          <div
            className="flex shrink-0 items-center gap-1.5 pb-0.5"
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
                  width: idx === activeSlide ? '18px' : '6px',
                  backgroundColor: idx === activeSlide ? '#E0A458' : 'rgba(247,240,232,0.45)',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2x2 Quick Action Grid (strict repeat(2, minmax(0, 1fr)), gap 12px) */}
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3">
        <QuickLinkCard
          icon={<Shirt className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'পোশাক · ৳১০০' : 'Clothes · ৳100'}
          subtitle={isBn ? `${clothesList.length}টি ডিজাইন` : `${clothesList.length} outfits`}
          onClick={() => navigate({ name: 'looks' })}
        />
        <QuickLinkCard
          icon={<UtensilsCrossed className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'আমিশ ফুড' : 'Amish Food'}
          subtitle={isBn ? `${foodList.length}টি খাবার` : `${foodList.length} fresh dishes`}
          onClick={() => navigate({ name: 'food' })}
        />
        <QuickLinkCard
          icon={<PlusCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'নতুন যোগ করুন' : 'Add Items'}
          subtitle={isBn ? 'পোশাক ও খাবার' : 'Clothes & food'}
          onClick={() => navigate({ name: 'add' })}
        />
        <QuickLinkCard
          icon={<Store className="h-[18px] w-[18px]" strokeWidth={1.75} />}
          title={isBn ? 'দোকান পরিচিতি' : 'About Shop'}
          subtitle={isBn ? 'আমিশ ঘর তথ্য' : 'AmishGhar info'}
          onClick={() => navigate({ name: 'about' })}
        />
      </div>

      {/* Fresh Daily Clothes Horizontal Carousel (148px fixed cards) */}
      <section className="space-y-3">
        <SectionHeading
          eyebrow={isBn ? 'নতুন · ৳১০০' : 'New In · ৳100'}
          title={isBn ? 'আজকের নতুন পোশাক' : 'Fresh Daily Clothes'}
          actionLabel={isBn ? 'সব দেখুন' : 'See all'}
          onAction={() => navigate({ name: 'looks' })}
        />
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:-mx-5 sm:px-5">
          {clothesList.slice(0, 8).map((cloth, idx) => (
            <button
              key={cloth.id}
              type="button"
              onClick={() => navigate({ name: 'look_detail', lookId: cloth.id })}
              className="mg-press mg-stagger-in w-[148px] shrink-0 overflow-hidden radius-card border border-mg bg-mg-surface text-left cursor-pointer"
              style={{ ['--mg-stagger' as string]: Math.min(idx, 8) }}
            >
              <div className="relative h-[132px] w-full overflow-hidden">
                <EditorialArtwork
                  palette={cloth.palette}
                  imageUri={cloth.imageUri}
                  alt={cloth.title}
                  className="h-full w-full"
                />
                <span className="absolute left-2 top-2 rounded-full bg-[#1B130E]/80 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
                  ৳{cloth.priceTaka}
                </span>
              </div>
              <div className="p-2.5">
                <p className="truncate text-[11px] font-medium text-mg-secondary">
                  {cloth.category}
                </p>
                <p className="mt-0.5 truncate text-[13px] font-semibold text-mg-primary">
                  {cloth.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Amish Food Picks Horizontal Carousel (148px fixed cards) */}
      <section className="space-y-3">
        <SectionHeading
          eyebrow={isBn ? 'প্রতিদিন তাজা' : 'Fresh Daily'}
          title={isBn ? 'আমিশ ফুড পছন্দ' : 'Amish Food Picks'}
          actionLabel={isBn ? 'সব দেখুন' : 'See all'}
          onAction={() => navigate({ name: 'food' })}
        />
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:-mx-5 sm:px-5">
          {foodList.slice(0, 8).map((food, idx) => (
            <button
              key={food.id}
              type="button"
              onClick={() => navigate({ name: 'food' })}
              className="mg-press mg-stagger-in w-[148px] shrink-0 overflow-hidden radius-card border border-mg bg-mg-surface text-left cursor-pointer"
              style={{ ['--mg-stagger' as string]: Math.min(idx, 8) }}
            >
              <div className="relative h-[132px] w-full overflow-hidden">
                <EditorialArtwork
                  palette={food.palette}
                  imageUri={food.imageUri}
                  alt={food.name}
                  className="h-full w-full"
                />
                <span className="absolute left-2 top-2 rounded-full bg-[#1B130E]/80 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
                  ৳{food.priceTaka}
                </span>
              </div>
              <div className="p-2.5">
                <p className="truncate text-[11px] font-medium text-mg-secondary">
                  {food.category}
                </p>
                <p className="mt-0.5 truncate text-[13px] font-semibold text-mg-primary">
                  {food.name}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Newsletter Card */}
      <section className="mg-neon-card radius-modal border border-mg bg-mg-surface p-5 space-y-3.5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {isBn ? 'আপডেট' : 'Shop Updates'}
          </p>
          <h2 className="mt-1 text-lg font-bold text-mg-primary">
            {isBn ? 'আমিশ ঘর আপডেটে যুক্ত হোন' : 'Join AmishGhar updates'}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-mg-secondary">
            {isBn
              ? '৳১০০ পোশাক ড্রপ এবং প্রতিদিনের আমিশ ফুড স্পেশালের খবর পান।'
              : 'Alerts on ৳100 clothing drops and daily Amish Food specials.'}
          </p>
        </div>
        <PrimaryButton onClick={toggleNewsletter} className="w-full">
          <span>
            {newsletterSubscribed
              ? isBn
                ? 'সাবস্ক্রাইব করা হয়েছে'
                : 'Subscribed'
              : isBn
              ? 'সাবস্ক্রাইব করুন'
              : 'Subscribe'}
          </span>
          {!newsletterSubscribed && <ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
        </PrimaryButton>
      </section>

      {/* Footer */}
      <footer className="flex flex-col items-center gap-2.5 pt-4 pb-2 text-center">
        <hr className="mg-neon-divider w-full mb-2" />
        <div className="mg-logo-anim h-11 w-11 overflow-hidden rounded-full border border-[#E0A458]/45 bg-white p-0.5">
          <img
            src="/company-logo-round.png"
            alt="AmishGhar logo"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-full object-contain"
          />
        </div>
        <BrandWordmark text={BUSINESS_INFO.fullTitle} className="text-base text-mg-primary" />
        <p className="max-w-[360px] text-[11px] leading-relaxed text-mg-secondary mg-wrap-anywhere">
          {BUSINESS_INFO.addressLine}
          <span className="block font-medium text-mg-accent">
            Plus Code: {BUSINESS_INFO.plusCode}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px]">
          <a
            href={BUSINESS_INFO.primaryPhoneHref}
            className="mg-press rounded-full border border-[#E0A458]/35 bg-mg-surface px-3 py-1 font-medium text-mg-primary tabular-nums hover:border-[#E0A458]"
          >
            {BUSINESS_INFO.primaryPhone}
          </a>
          <a
            href={BUSINESS_INFO.secondaryPhoneHref}
            className="mg-press rounded-full border border-[#E0A458]/35 bg-mg-surface px-3 py-1 font-medium text-mg-primary tabular-nums hover:border-[#E0A458]"
          >
            {BUSINESS_INFO.secondaryPhone}
          </a>
        </div>
        <div className="flex items-center gap-5 pt-1 text-xs text-mg-secondary">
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
        <p className="text-[11px] text-mg-secondary/80">© 2026 {BUSINESS_INFO.legalName}</p>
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
    className="mg-press mg-neon-card flex min-w-0 flex-col items-start overflow-hidden radius-card border border-mg bg-mg-surface p-3.5 text-left cursor-pointer"
  >
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary">
      {icon}
    </div>
    <p className="mt-2.5 w-full truncate text-[13px] font-semibold text-mg-primary">{title}</p>
    <p className="mt-0.5 w-full truncate text-[11px] text-mg-secondary">{subtitle}</p>
  </button>
);
