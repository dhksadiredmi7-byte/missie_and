import React from 'react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, SaveHeartButton } from '../components/CommonUI';

const CATEGORIES = ['All', 'Traditional', 'Snacks', 'Sweets', 'Drinks'];

export const FoodScreen: React.FC = () => {
  const { foodList, foodFilter, setFoodFilter, savedFoodIds, toggleSaveFood, navigate } =
    useStore();

  const filtered =
    foodFilter === 'All'
      ? foodList
      : foodList.filter((item) => item.category.toLowerCase() === foodFilter.toLowerCase());

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          AmishGhar Kitchen
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-mg-primary sm:text-4xl">
          Amish Food
        </h1>
        <p className="mt-1 text-sm text-mg-secondary">
          {filtered.length} homemade dishes &amp; fresh treats
        </p>
      </div>

      <FilterButtonRow items={CATEGORIES} selected={foodFilter} onSelect={setFoodFilter} />

      {filtered.length === 0 ? (
        <div className="radius-card border border-mg bg-mg-surface p-10 text-center">
          <p className="font-display text-xl font-semibold text-mg-primary">No dishes found</p>
          <p className="mt-1 text-sm text-mg-secondary">
            Switch categories or add a new Amish Food item from the Add tab.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'add' })}
            className="mt-4 rounded-full border border-mg bg-mg-surface-alt px-5 py-2 text-xs font-semibold text-mg-primary cursor-pointer"
          >
            Add Amish Food
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((food) => {
            const isSaved = savedFoodIds.includes(food.id);
            return (
              <article
                key={food.id}
                className="overflow-hidden radius-card border border-mg bg-mg-surface transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={food.palette}
                    imageUri={food.imageUri}
                    alt={food.name}
                    kenBurns
                    className="h-full w-full"
                  />
                  <SaveHeartButton
                    isSaved={isSaved}
                    onToggle={() => toggleSaveFood(food.id)}
                    className="absolute right-3 top-3"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <p className="text-[11px] font-medium text-mg-secondary">
                    {food.category} · {food.prepInfo}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-mg-primary">{food.name}</h2>
                    <span className="shrink-0 text-base font-bold text-mg-accent tabular-nums">
                      ৳{food.priceTaka}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-mg-secondary">
                    {food.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
