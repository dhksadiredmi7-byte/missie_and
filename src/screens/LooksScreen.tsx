import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  Heart,
  LayoutGrid,
  Maximize2,
  Newspaper,
  Palette,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, SaveHeartButton, ScreenHeader } from '../components/CommonUI';
import { LookItem } from '../types/models';
import { getProductById } from '../data/repository';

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
    addToCart,
    navigate,
    showToast,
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
    const productId = item.productIds[0] || 'riviera-sunglasses';
    addToCart(productId, 'Standard');
    showToast(
      isBn
        ? `"${item.title}" ব্যাগে যোগ হয়েছে (৳১০০)!`
        : `Added "${item.title}" to bag at ৳100!`
    );
  };

  const openQuickStyle = (item: LookItem, e: React.MouseEvent) => {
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
            : `${filtered.length} outfits · every piece flat-rate ৳100`
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
      />

      {/* Curated Drop Flat-Rate Banner with Live Flash Drop badge */}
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
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E0A458]/20 px-1.5 py-0.2 text-[9px] font-bold text-[#FFCA7A]">
              <Sparkles className="h-2.5 w-2.5 text-[#E0A458]" />
              <span>{isBn ? 'ড্রপ #১২' : 'Drop #12'}</span>
            </span>
          </div>
          <p className="mt-0.5 text-[15px] font-bold text-[#F7F0E8]">
            {isBn ? 'সব পোশাক ফ্ল্যাট রেট' : 'Every look. Flat rate.'}
          </p>
          <p className="text-[11px] text-[#D6C7B2]">
            {isBn ? 'ছেলে ও মেয়েদের নতুন স্টাইল।' : 'Men & Women modern essentials.'}
          </p>
        </div>
        <span className="mg-drop-price relative z-10 shrink-0 text-2xl font-bold text-[#E0A458] tabular-nums">
          ৳100
        </span>
      </div>

      {/* Filters & View Mode Switcher Row */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold tracking-wider text-[#FFCA7A] uppercase">
            {isBn ? 'ক্যাটাগরি ফিল্টার' : 'Category'}
          </p>

          {/* View Mode Switcher: Grid vs Editorial Lookbook */}
          <div className="flex items-center rounded-full border border-[#E0A458]/35 bg-[#1B140F] p-0.5 shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#E0A458] text-[#24170D] shadow-sm'
                  : 'text-[#D6C7B2] hover:text-[#F7F0E8]'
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
                  ? 'bg-[#E0A458] text-[#24170D] shadow-sm'
                  : 'text-[#D6C7B2] hover:text-[#F7F0E8]'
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
                className="mg-press mg-stagger-in group min-w-0 overflow-hidden radius-card border border-mg bg-mg-surface cursor-pointer shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] transition-all hover:border-[#E0A458]/70"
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
                    ৳{look.priceTaka}
                  </span>

                  {/* Actions overlay: Quick View Eye + Heart Save */}
                  <div className="absolute right-2 top-2 flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Quick Style"
                      onClick={(e) => openQuickStyle(look, e)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1B130E]/80 text-[#D6C7B2] backdrop-blur-sm transition-all hover:bg-[#E0A458] hover:text-[#24170D] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <SaveHeartButton
                      isSaved={isSaved}
                      onToggle={() => toggleSaveLook(look.id)}
                    />
                  </div>

                  {/* Quick Claim Button on Card Hover / Bottom */}
                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(look, e)}
                    className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#FFE6A8]/50 bg-[#E0A458] text-[#24170D] shadow-md transition-transform hover:scale-110 active:scale-95 cursor-pointer"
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
                      ৳{look.priceTaka}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= EDITORIAL MAGAZINE LOOKBOOK VIEW ================= */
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
                className="mg-press mg-stagger-in group overflow-hidden rounded-[20px] border border-[#E0A458]/40 bg-[#1A130E] text-left cursor-pointer shadow-[0_12px_28px_-8px_rgba(0,0,0,0.65)] transition-all hover:border-[#E0A458]"
                style={{ ['--mg-stagger' as string]: Math.min(idx + 1, 8) }}
              >
                {/* Full-width visual */}
                <div className="relative aspect-[16/11] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={look.palette}
                    imageUri={look.imageUri}
                    alt={look.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A130E] via-transparent to-black/35" />

                  {/* Top tags */}
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-full border border-[#FFE6A8]/50 bg-[#E0A458] px-2.5 py-0.5 text-[11px] font-black text-[#26170A] tabular-nums shadow-md">
                      ৳{look.priceTaka}
                    </span>
                    <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] backdrop-blur-sm">
                      {look.category}
                    </span>
                  </div>

                  <div className="absolute right-3 top-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Quick Style"
                      onClick={(e) => openQuickStyle(look, e)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-[#F7F0E8] backdrop-blur-sm transition-all hover:bg-[#E0A458] hover:text-[#24170D] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <SaveHeartButton
                      isSaved={isSaved}
                      onToggle={() => toggleSaveLook(look.id)}
                    />
                  </div>

                  {/* Bottom title & season */}
                  <div className="absolute inset-x-3 bottom-2">
                    <h2 className="text-lg font-bold text-[#F7F0E8] font-display">
                      {look.title}
                    </h2>
                    <p className="text-xs text-[#FFCA7A] font-medium">
                      {look.season} Edition · {look.likes}
                    </p>
                  </div>
                </div>

                {/* Editorial Details & Styling Note */}
                <div className="p-4 pt-2 space-y-3">
                  <p className="text-xs leading-relaxed text-[#D6C7B2] italic">
                    "{look.stylingNote}"
                  </p>

                  {/* Palette Swatches & Action Bar */}
                  <div className="flex items-center justify-between gap-3 border-t border-[#E0A458]/20 pt-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-[#B5A596] font-semibold">
                        {isBn ? 'প্যালেট:' : 'Tones:'}
                      </span>
                      <div className="flex items-center -space-x-1">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: look.palette.startHex }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: look.palette.midHex }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: look.palette.endHex }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/40 shadow-sm"
                          style={{ backgroundColor: look.palette.accentHex }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(look, e)}
                        className="mg-press inline-flex items-center gap-1.5 rounded-full border border-[#E0A458]/60 bg-[#E0A458]/15 px-3 py-1.5 text-xs font-bold text-[#FFCA7A] hover:bg-[#E0A458] hover:text-[#24170D] cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{isBn ? 'ব্যাগে নিন' : 'Add to Bag'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'look_detail', lookId: look.id })}
                        className="mg-press inline-flex items-center gap-1 rounded-full bg-[#E0A458] px-3 py-1.5 text-xs font-bold text-[#24170D] hover:bg-[#FFCA7A] cursor-pointer"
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

      {/* ================= INTERACTIVE QUICK-STYLE DRAWER (BOTTOM SHEET MODAL) ================= */}
      {quickLookItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={quickLookItem.title}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setQuickLookItem(null)}
        >
          <div
            className="w-full max-w-[430px] overflow-hidden rounded-t-[24px] sm:rounded-[24px] border border-[#E0A458]/50 bg-[#1C140E] text-[#F7F0E8] shadow-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with Close */}
            <div className="flex items-center justify-between border-b border-[#E0A458]/20 px-4 py-3">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#E0A458]" />
                <span className="text-xs font-bold tracking-wider text-[#FFCA7A] uppercase">
                  {isBn ? 'কুইক স্টাইল ভিউ' : 'Quick Style View'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setQuickLookItem(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2A1E16] text-[#D6C7B2] hover:text-[#F7F0E8] cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto p-4 space-y-4">
              {/* Image & Price Tag */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] border border-[#E0A458]/30">
                <EditorialArtwork
                  palette={quickLookItem.palette}
                  imageUri={quickLookItem.imageUri}
                  alt={quickLookItem.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full border border-[#FFE6A8]/60 bg-[#E0A458] px-2.5 py-0.5 text-xs font-black text-[#26170A] tabular-nums shadow-md">
                  ৳{quickLookItem.priceTaka}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A]">
                  {quickLookItem.category} · {quickLookItem.season}
                </span>
              </div>

              {/* Title & Likes */}
              <div>
                <h3 className="text-lg font-bold text-[#F7F0E8] font-display">
                  {quickLookItem.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#B5A596]">
                  {quickLookItem.date} · {quickLookItem.likes}
                </p>
              </div>

              {/* Color Palette Chips */}
              <div className="rounded-[14px] border border-[#E0A458]/25 bg-[#140E0A] p-3">
                <p className="text-[10px] font-bold tracking-wider text-[#FFCA7A] uppercase">
                  {isBn ? 'রং ও শেড প্যালেট' : 'Garment Color Tones'}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  {[
                    { label: 'Deep', hex: quickLookItem.palette.startHex },
                    { label: 'Mid', hex: quickLookItem.palette.midHex },
                    { label: 'Soft', hex: quickLookItem.palette.endHex },
                    { label: 'Accent', hex: quickLookItem.palette.accentHex },
                  ].map((color, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <span
                        className="h-6 w-6 rounded-full border border-white/20 shadow-sm"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-[9px] text-[#D6C7B2] font-mono">{color.hex}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Styling Advice Note */}
              <div className="rounded-[14px] border border-[#E0A458]/20 bg-[#241A13] p-3">
                <p className="text-[10px] font-bold tracking-wider text-[#FFCA7A] uppercase">
                  {isBn ? 'স্টাইলিং পরামর্শ' : 'Styling Note'}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#D6C7B2]">
                  {quickLookItem.stylingNote}
                </p>
              </div>

              {/* Paired items */}
              {quickLookItem.productIds.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-[#FFCA7A] uppercase mb-2">
                    {isBn ? 'ম্যাচিং এক্সেসরিজ' : 'Paired With This Outfit'}
                  </p>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {quickLookItem.productIds.map((pid) => {
                      const prod = getProductById(pid);
                      if (!prod) return null;
                      return (
                        <div
                          key={pid}
                          className="flex items-center gap-2 rounded-xl border border-[#E0A458]/25 bg-[#16100C] p-2 min-w-[150px]"
                        >
                          <div
                            className="h-7 w-7 shrink-0 rounded-lg border border-white/10"
                            style={{ backgroundColor: prod.palette.midHex }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-semibold text-[#F7F0E8]">{prod.name}</p>
                            <p className="text-[10px] text-[#FFCA7A]">${prod.priceUsd}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-[#E0A458]/20 bg-[#16100C] p-4 flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  handleQuickAdd(quickLookItem, e);
                  setQuickLookItem(null);
                }}
                className="mg-press flex-1 flex items-center justify-center gap-2 rounded-full border border-[#FFE6A8]/60 bg-[#E0A458] py-2.5 px-4 text-xs font-bold text-[#26170A] hover:bg-[#FFCA7A] shadow-md cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{isBn ? '৳১০০-তে ব্যাগে নিন' : 'Add to Bag (৳100)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const id = quickLookItem.id;
                  setQuickLookItem(null);
                  navigate({ name: 'look_detail', lookId: id });
                }}
                className="mg-press flex items-center justify-center gap-1 rounded-full border border-[#E0A458]/40 bg-[#261B12] px-3.5 py-2.5 text-xs font-bold text-[#FFCA7A] hover:bg-[#382619] cursor-pointer"
              >
                <span>{isBn ? 'সম্পূর্ণ ভিউ' : 'Full Page'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
