import React from 'react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, SaveHeartButton } from '../components/CommonUI';

const FILTERS = ['All', 'Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'];

export const LooksScreen: React.FC = () => {
  const { clothesList, lookFilter, setLookFilter, savedLookIds, toggleSaveLook, navigate } =
    useStore();

  const filtered =
    lookFilter === 'All'
      ? clothesList
      : clothesList.filter((item) => item.category.toLowerCase() === lookFilter.toLowerCase());

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            AmishGhar Clothes
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-mg-primary sm:text-4xl">
            Looks
          </h1>
          <p className="mt-1 text-sm text-mg-secondary">
            {filtered.length} outfits · every piece to shop
          </p>
        </div>

        {/* Curated Drop Flat-Rate Banner */}
        <div
          className="flex items-center justify-between gap-6 radius-modal border border-[#E0A458]/45 px-6 py-4 lg:min-w-[360px]"
          style={{
            background: 'linear-gradient(90deg, #1A130E 0%, #3B2415 55%, #1A130E 100%)',
          }}
        >
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-[#E0A458] uppercase">
              Curated Drop
            </p>
            <p className="font-display text-lg font-semibold text-[#FBF7F1]">
              Every look. Flat rate.
            </p>
            <p className="text-xs text-[#D6C7B2]">Men &amp; Women essentials.</p>
          </div>
          <span className="font-display text-3xl font-bold text-[#E0A458] tabular-nums">৳100</span>
        </div>
      </div>

      <FilterButtonRow items={FILTERS} selected={lookFilter} onSelect={setLookFilter} />

      {filtered.length === 0 ? (
        <div className="radius-card border border-mg bg-mg-surface p-10 text-center">
          <p className="font-display text-xl font-semibold text-mg-primary">No looks in {lookFilter} yet</p>
          <p className="mt-1 text-sm text-mg-secondary">
            Try switching filters or add a new clothing piece from the Add tab.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'add' })}
            className="mt-4 rounded-full border border-mg bg-mg-surface-alt px-5 py-2 text-xs font-semibold text-mg-primary cursor-pointer"
          >
            Add Clothes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-6">
          {filtered.map((look) => {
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
                className="group overflow-hidden radius-card border border-mg bg-mg-surface transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={look.palette}
                    imageUri={look.imageUri}
                    alt={look.title}
                    className="h-full w-full transition duration-500 group-hover:scale-105"
                  />
                  <SaveHeartButton
                    isSaved={isSaved}
                    onToggle={() => toggleSaveLook(look.id)}
                    className="absolute right-3 top-3"
                  />
                </div>
                <div className="p-3.5 sm:p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="truncate text-sm font-semibold text-mg-primary sm:text-base">
                      {look.title}
                    </h2>
                    <span className="shrink-0 text-sm font-bold text-mg-accent tabular-nums">
                      ৳{look.priceTaka}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-mg-secondary">
                    {look.category} · {look.season}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
