import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Eye,
  LayoutGrid,
  Newspaper,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, PrimaryButton, SaveHeartButton, ScreenHeader } from '../components/CommonUI';
import { LookItem } from '../types/models';

const FILTERS = ['All', 'Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'];
type ViewMode = 'grid' | 'editorial';

export const LooksScreen: React.FC = () => {
  const {
    language,
    setLanguage,
    clothesList,
    lookFilter,
    setLookFilter,
    savedLookIds,
    toggleSaveLook,
    addLookToCart,
    formatTaka,
    navigate,
  } = useStore();
  const isBn = language === 'BN';

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [quickLookItem, setQuickLookItem] = useState<LookItem | null>(null);

  const filtered =
    lookFilter === 'All'
      ? clothesList
      : clothesList.filter((item) => item.category.toLowerCase() === lookFilter.toLowerCase());

  const handleQuickAdd = (item: LookItem, e: React.MouseEvent) => {
    e.stopPropagation();
    addLookToCart(item.id, item.sizes?.[0] || 'Free Size', 1);
  };

  const openQuickView = (item: LookItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuickLookItem(item);
  };

  return (
    <div className="space-y-5 pb-14 sm:pb-16">
      <ScreenHeader
        eyebrow={isBn ? 'আমিশ ঘর পোশাক' : 'AmishGhar Clothes'}
        title={isBn ? 'লুকস' : 'Looks'}
        subtitle={
          isBn
            ? `${filtered.length}টি পোশাক · প্রতিটি ৳১০০`
            : `${filtered.length} outfits · flat-rate ৳100 styles`
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
      />

      {/* Curated Drop Flat-Rate Banner */}
      <div
        className="mg-drop-banner mg-stagger-in flex items-center justify-between gap-4 rounded-[18px] border border-[#E0A458]/50 px-4 py-3.5 shadow-md"
        style={{
          background: 'linear-gradient(90deg, #1A130E 0%, #3B2415 55%, #1A130E 100%)',
          ['--mg-stagger' as string]: 0,
        }}
      >
        <span aria-hidden="true" className="mg-drop-sheen" />
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold tracking-wider text-[#FFCA7A] uppercase">
              {isBn ? 'কিউরেটেড ড্রপ' : 'Curated Lookbook'}
            </span>
            <span className="text-[10px] text-[#E0A458]" aria-hidden="true">
              ·
            </span>
            <span className="text-[10px] font-semibold text-[#FFCA7A]">
              {isBn ? 'দৈনিক ড্রপ' : 'Daily Drop'}
            </span>
          </div>
          <p className="mt-0.5 text-[15px] font-bold text-[#F7F0E8]">
            {isBn ? 'সব পোশাক ফ্ল্যাট রেট' : 'Every look. Flat rate.'}
          </p>
          <p className="text-[11px] text-[#D6C7B2]">
            {isBn ? 'ছেলে ও মেয়েদের নতুন স্টাইল।' : 'Men & Women everyday essentials.'}
          </p>
        </div>
        <span className="mg-drop-price relative z-10 shrink-0 text-2xl font-bold text-[#E0A458] tabular-nums">
          ৳100
        </span>
      </div>

      {/* Filters & View Mode Switcher Row */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold tracking-wider text-mg-accent uppercase">
            {isBn ? 'ক্যাটাগরি ফিল্টার' : 'Category'}
          </p>

          <div className="flex items-center rounded-full border border-mg bg-mg-surface-alt p-0.5 shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-mg-surface text-mg-primary shadow-sm'
                  : 'text-mg-secondary hover:text-mg-primary'
              }`}
            >
              <LayoutGrid className="h-3 w-3" />
              <span>{isBn ? 'গ্রিড' : 'Grid'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('editorial')}
              aria-label="Editorial magazine view"
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'editorial'
                  ? 'bg-mg-surface text-mg-primary shadow-sm'
                  : 'text-mg-secondary hover:text-mg-primary'
              }`}
            >
              <Newspaper className="h-3 w-3" />
              <span>{isBn ? 'লুকবুক' : 'Lookbook'}</span>
            </button>
          </div>
        </div>

        <FilterButtonRow items={FILTERS} selected={lookFilter} onSelect={setLookFilter} />
      </div>

      {filtered.length === 0 ? (
        <div className="radius-card border border-mg bg-mg-surface p-8 text-center">
          <p className="text-base font-bold text-mg-primary">
            {isBn ? `${lookFilter}-এ কোনো পোশাক নেই` : `No looks in ${lookFilter} yet`}
          </p>
          <p className="mt-1 text-xs text-mg-secondary">
            {isBn
              ? 'অন্য ক্যাটাগরি দেখুন অথবা Add ট্যাব থেকে যোগ করুন।'
              : 'Try switching filters or add a new clothing piece from the Add tab.'}
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'add' })}
            className="mg-press mt-4 rounded-full border border-mg bg-mg-surface-alt px-4 py-2 text-xs font-semibold text-mg-primary cursor-pointer"
          >
            {isBn ? 'পোশাক যোগ করুন' : 'Add Clothes'}
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* ================= 2-COLUMN GRID VIEW ================= */
        <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3">
          {filtered.map((look, idx) => {
            const isSaved = savedLookIds.includes(look.id);
            return (
              <div
                key={look.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'look_detail', lookId: look.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' && navigate({ name: 'look_detail', lookId: look.id })
                }
                className="mg-press mg-stagger-in group min-w-0 overflow-hidden radius-card border border-mg bg-mg-surface cursor-pointer transition-all hover:border-[#E0A458]/70"
                style={{ ['--mg-stagger' as string]: Math.min(idx + 1, 12) }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={look.palette}
                    imageUri={look.imageUri}
                    alt={look.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-[#1B130E]/85 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
                    {formatTaka(look.priceTaka)}
                  </span>

                  <div className="absolute right-2 top-2 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Quick view"
                      onClick={(e) => openQuickView(look, e)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#FBF7F1]/90 text-[#241A14] backdrop-blur-sm dark:border-white/10 dark:bg-[#1B1612]/85 dark:text-[#F7F0E8] transition-colors hover:bg-[#E0A458] hover:text-[#24170D] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <SaveHeartButton
                      isSaved={isSaved}
                      onToggle={() => toggleSaveLook(look.id)}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(look, e)}
                    className="mg-press absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#FFE6A8]/50 bg-[#E0A458] text-[#24170D] shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                    aria-label="Add to bag"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="p-3">
                  <h2 className="truncate text-[13px] font-semibold text-mg-primary">
                    {look.title}
                  </h2>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-[11px] text-mg-secondary">
                      {look.category} · {look.season}
                    </p>
                    <span className="shrink-0 text-xs font-bold text-mg-accent tabular-nums">
                      {formatTaka(look.priceTaka)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= EDITORIAL LOOKBOOK VIEW ================= */
        <div className="space-y-4">
          {filtered.map((look, idx) => {
            const isSaved = savedLookIds.includes(look.id);
            return (
              <div
                key={look.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'look_detail', lookId: look.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' && navigate({ name: 'look_detail', lookId: look.id })
                }
                className="mg-press mg-stagger-in group overflow-hidden radius-card border border-mg bg-mg-surface text-left cursor-pointer transition-all hover:border-[#E0A458]"
                style={{ ['--mg-stagger' as string]: Math.min(idx + 1, 8) }}
              >
                <div className="relative aspect-[16/11] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={look.palette}
                    imageUri={look.imageUri}
                    alt={look.title}
                    darkBottomScrim
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  <span className="absolute left-3 top-3 rounded-full bg-[#1B130E]/85 px-2.5 py-0.5 text-[11px] font-bold text-[#FFCA7A] tabular-nums">
                    {formatTaka(look.priceTaka)}
                  </span>

                  <div className="absolute right-3 top-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Quick view"
                      onClick={(e) => openQuickView(look, e)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#FBF7F1]/90 text-[#241A14] backdrop-blur-sm dark:border-white/10 dark:bg-[#1B1612]/85 dark:text-[#F7F0E8] hover:bg-[#E0A458] hover:text-[#24170D] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <SaveHeartButton
                      isSaved={isSaved}
                      onToggle={() => toggleSaveLook(look.id)}
                    />
                  </div>

                  <div className="absolute inset-x-3 bottom-3">
                    <h2 className="text-lg font-bold text-[#F7F0E8] font-display">
                      {look.title}
                    </h2>
                    <p className="text-xs text-[#E8D5BF] font-medium">
                      {look.category} · {look.season} · {look.likes}
                    </p>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs leading-relaxed text-mg-secondary italic">
                    “{look.stylingNote}”
                  </p>

                  <div className="flex items-center justify-between gap-3 border-t border-[var(--mg-border)] pt-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-mg-secondary font-semibold">
                        {isBn ? 'রং:' : 'Tones:'}
                      </span>
                      <div className="flex items-center -space-x-1">
                        {[
                          look.palette.startHex,
                          look.palette.midHex,
                          look.palette.endHex,
                          look.palette.accentHex,
                        ].map((hex, i) => (
                          <span
                            key={i}
                            className="h-3.5 w-3.5 rounded-full border border-black/20 dark:border-white/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(look, e)}
                        className="mg-press inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-mg bg-mg-surface-alt px-3.5 py-1.5 text-xs font-semibold text-mg-primary hover:border-[#E0A458] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 text-mg-accent" />
                        <span>{isBn ? 'ব্যাগে নিন' : 'Add to Bag'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'look_detail', lookId: look.id })}
                        className="mg-press inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--mg-primary)',
                          color: 'var(--mg-on-primary)',
                        }}
                      >
                        <span>{isBn ? 'বিস্তারিত' : 'View'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= QUICK VIEW MODAL ================= */}
      {quickLookItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={quickLookItem.title}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setQuickLookItem(null)}
          >
            <div
              className="w-full max-w-[430px] overflow-hidden rounded-t-[24px] sm:rounded-[24px] border border-mg bg-mg-surface text-mg-primary shadow-2xl max-h-[85dvh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--mg-border)] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-mg-accent" />
                  <span className="text-xs font-bold tracking-wider text-mg-accent uppercase">
                    {isBn ? 'কুইক ভিউ' : 'Quick Style View'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickLookItem(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-4 space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-mg">
                  <EditorialArtwork
                    palette={quickLookItem.palette}
                    imageUri={quickLookItem.imageUri}
                    alt={quickLookItem.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#1B130E]/85 px-2.5 py-0.5 text-xs font-bold text-[#FFCA7A] tabular-nums">
                    {formatTaka(quickLookItem.priceTaka)}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-mg-primary font-display">
                    {quickLookItem.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-mg-secondary">
                    {quickLookItem.category} · {quickLookItem.season} · {quickLookItem.likes}
                  </p>
                </div>

                <div className="radius-card border border-mg bg-mg-surface-alt p-3">
                  <p className="text-[10px] font-bold tracking-wider text-mg-accent uppercase">
                    {isBn ? 'রং ও শেড' : 'Garment Color Tones'}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    {[
                      quickLookItem.palette.startHex,
                      quickLookItem.palette.midHex,
                      quickLookItem.palette.endHex,
                      quickLookItem.palette.accentHex,
                    ].map((hex, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <span
                          className="h-6 w-6 rounded-full border border-black/15 dark:border-white/20"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="text-[9px] text-mg-secondary font-mono">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="radius-card border border-mg bg-mg-surface-alt p-3">
                  <p className="text-[10px] font-bold tracking-wider text-mg-accent uppercase">
                    {isBn ? 'স্টাইলিং বিবরণ' : 'Outfit Note'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-mg-primary">
                    {quickLookItem.stylingNote}
                  </p>
                </div>
              </div>

              <div className="border-t border-[var(--mg-border)] bg-mg-canvas p-4 flex items-center gap-2">
                <PrimaryButton
                  onClick={() => {
                    addLookToCart(quickLookItem.id, quickLookItem.sizes?.[0] || 'Free Size', 1);
                    setQuickLookItem(null);
                  }}
                  className="flex-1"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {isBn
                      ? `${formatTaka(quickLookItem.priceTaka)}-এ ব্যাগে নিন`
                      : `Add to Bag (${formatTaka(quickLookItem.priceTaka)})`}
                  </span>
                </PrimaryButton>

                <button
                  type="button"
                  onClick={() => {
                    const id = quickLookItem.id;
                    setQuickLookItem(null);
                    navigate({ name: 'look_detail', lookId: id });
                  }}
                  className="mg-press inline-flex h-[46px] items-center justify-center gap-1 rounded-full border border-mg bg-mg-surface px-4 text-xs font-semibold text-mg-primary cursor-pointer"
                >
                  <span>{isBn ? 'বিস্তারিত' : 'Full Page'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
