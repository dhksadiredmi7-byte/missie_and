import React from 'react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, SaveHeartButton, ScreenHeader } from '../components/CommonUI';

const FILTERS = ['All', 'Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'];

export const LooksScreen: React.FC = () => {
  const {
    language,
    setLanguage,
    clothesList,
    lookFilter,
    setLookFilter,
    savedLookIds,
    toggleSaveLook,
    navigate,
  } = useStore();
  const isBn = language === 'BN';

  const filtered =
    lookFilter === 'All'
      ? clothesList
      : clothesList.filter((item) => item.category.toLowerCase() === lookFilter.toLowerCase());

  return (
    <div className="space-y-5 pb-12 sm:pb-16">
      <ScreenHeader
        eyebrow={isBn ? 'আমিশ ঘর পোশাক' : 'AmishGhar Clothes'}
        title={isBn ? 'লুকস' : 'Looks'}
        subtitle={
          isBn
            ? `${filtered.length}টি পোশাক · প্রতিটি ৳১০০`
            : `${filtered.length} outfits · every piece to shop`
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
      />

      {/* Curated Drop Flat-Rate Banner */}
      <div
        className="mg-drop-banner mg-stagger-in flex items-center justify-between gap-4 rounded-[18px] border border-[#E0A458]/50 px-4 py-3.5"
        style={{
          background: 'linear-gradient(90deg, #1A130E 0%, #3B2415 55%, #1A130E 100%)',
          ['--mg-stagger' as string]: 0,
        }}
      >
        <span aria-hidden="true" className="mg-drop-sheen" />
        <div className="relative z-10 min-w-0 flex-1">
          <p className="text-[10px] font-semibold tracking-wider text-[#FFCA7A] uppercase">
            {isBn ? 'কিউরেটেড ড্রপ' : 'Curated Drop'}
          </p>
          <p className="mt-0.5 text-[15px] font-bold text-[#F7F0E8]">
            {isBn ? 'সব পোশাক ফ্ল্যাট রেট' : 'Every look. Flat rate.'}
          </p>
          <p className="text-[11px] text-[#D6C7B2]">
            {isBn ? 'ছেলে ও মেয়েদের কালেকশন।' : 'Men & Women essentials.'}
          </p>
        </div>
        <span className="mg-drop-price relative z-10 shrink-0 text-2xl font-bold text-[#E0A458] tabular-nums">
          ৳100
        </span>
      </div>

      <FilterButtonRow items={FILTERS} selected={lookFilter} onSelect={setLookFilter} />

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
      ) : (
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
                className="mg-press mg-stagger-in min-w-0 overflow-hidden radius-card border border-mg bg-mg-surface cursor-pointer"
                style={{ ['--mg-stagger' as string]: Math.min(idx + 1, 12) }}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={look.palette}
                    imageUri={look.imageUri}
                    alt={look.title}
                    className="h-full w-full"
                  />
                  <span className="absolute left-2 top-2 rounded-full bg-[#1B130E]/80 px-2 py-0.5 text-[10px] font-bold text-[#FFCA7A] tabular-nums">
                    ৳{look.priceTaka}
                  </span>
                  <SaveHeartButton
                    isSaved={isSaved}
                    onToggle={() => toggleSaveLook(look.id)}
                    className="absolute right-2 top-2"
                  />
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
      )}
    </div>
  );
};
