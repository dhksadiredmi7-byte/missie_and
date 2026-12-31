import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Edit3, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, GlassIconButton, PrimaryButton, SaveHeartButton, ScreenHeader } from '../components/CommonUI';
import { FoodItem } from '../types/models';

const CATEGORIES = ['All', 'Traditional', 'Snacks', 'Sweets', 'Drinks'];

export const FoodScreen: React.FC = () => {
  const {
    language,
    setLanguage,
    foodList,
    updateFoodItem,
    foodFilter,
    setFoodFilter,
    savedFoodIds,
    toggleSaveFood,
    navigate,
  } = useStore();
  const isBn = language === 'BN';

  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Traditional');
  const [editPrice, setEditPrice] = useState('100');
  const [editPrep, setEditPrep] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const openEdit = (food: FoodItem) => {
    setEditingFood(food);
    setEditName(food.name);
    setEditCategory(food.category);
    setEditPrice(String(food.priceTaka));
    setEditPrep(food.prepInfo);
    setEditDesc(food.description);
  };

  const handleSaveFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFood) return;
    const parsed = parseInt(editPrice, 10);
    const priceNum = Number.isNaN(parsed) ? editingFood.priceTaka : Math.max(0, parsed);
    updateFoodItem(editingFood.id, {
      name: editName,
      category: editCategory,
      priceTaka: priceNum,
      prepInfo: editPrep,
      description: editDesc,
    });
    setEditingFood(null);
  };

  const filtered =
    foodFilter === 'All'
      ? foodList
      : foodList.filter((item) => item.category.toLowerCase() === foodFilter.toLowerCase());

  return (
    <div className="space-y-5">
      <ScreenHeader
        eyebrow={isBn ? 'আমিশ ঘর কিচেন' : 'AmishGhar Kitchen'}
        title={isBn ? 'আমিশ ফুড' : 'Amish Food'}
        subtitle={
          isBn
            ? `${filtered.length}টি ঘরোয়া খাবার ও মিষ্টান্ন`
            : `${filtered.length} homemade dishes & fresh treats`
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
      />

      <FilterButtonRow items={CATEGORIES} selected={foodFilter} onSelect={setFoodFilter} />

      {/* Centered Edit Modal rendered in document.body portal */}
      {editingFood &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setEditingFood(null)}
          >
            <div
              className="w-full max-w-[400px] radius-modal bg-mg-surface border border-mg p-5 shadow-2xl max-h-[85dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-mg-primary">Edit Amish Food Item</h2>
                <button
                  type="button"
                  onClick={() => setEditingFood(null)}
                  aria-label="Close edit modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSaveFood} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-mg-secondary">Dish Name</span>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                  />
                </label>

                <div className="flex gap-3">
                  <label className="min-w-0 flex-1 space-y-1.5">
                    <span className="block text-xs font-medium text-mg-secondary">Category</span>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                    >
                      {['Traditional', 'Snacks', 'Sweets', 'Drinks'].map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="min-w-0 flex-1 space-y-1.5">
                    <span className="block text-xs font-medium text-mg-secondary">Price (৳)</span>
                    <input
                      type="number"
                      min="0"
                      required
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary tabular-nums focus:border-[#E0A458] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-mg-secondary">Prep Info</span>
                  <input
                    type="text"
                    value={editPrep}
                    onChange={(e) => setEditPrep(e.target.value)}
                    className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-mg-secondary">Description</span>
                  <textarea
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full rounded-xl border border-mg bg-mg-canvas px-3.5 py-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                  />
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingFood(null)}
                    className="flex-1 h-11 rounded-full border border-mg bg-mg-surface-alt text-xs font-semibold text-mg-primary cursor-pointer"
                  >
                    Cancel
                  </button>
                  <PrimaryButton type="submit" className="flex-1">
                    Save Changes
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {filtered.length === 0 ? (
        <div className="radius-card border border-mg bg-mg-surface p-8 text-center">
          <p className="text-base font-bold text-mg-primary">
            {isBn ? 'কোনো খাবার পাওয়া যায়নি' : 'No dishes found'}
          </p>
          <p className="mt-1 text-xs text-mg-secondary">
            {isBn
              ? 'অন্য ক্যাটাগরি দেখুন অথবা Add ট্যাব থেকে যোগ করুন।'
              : 'Switch categories or add a new Amish Food item from the Add tab.'}
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'add' })}
            className="mg-press mt-4 rounded-full border border-mg bg-mg-surface-alt px-4 py-2 text-xs font-semibold text-mg-primary cursor-pointer"
          >
            {isBn ? 'আমিশ ফুড যোগ করুন' : 'Add Amish Food'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((food, idx) => {
            const isSaved = savedFoodIds.includes(food.id);
            return (
              <article
                key={food.id}
                className="mg-press mg-stagger-in w-full overflow-hidden radius-card border border-mg bg-mg-surface"
                style={{ ['--mg-stagger' as string]: Math.min(idx, 10) }}
              >
                <div className="relative h-[190px] w-full overflow-hidden">
                  <EditorialArtwork
                    palette={food.palette}
                    imageUri={food.imageUri}
                    alt={food.name}
                    className="h-full w-full"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#1B130E]/82 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#F7F0E8] uppercase">
                    {food.category}
                  </span>
                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    <GlassIconButton onClick={() => openEdit(food)} ariaLabel="Edit dish">
                      <Edit3 className="h-4 w-4" strokeWidth={1.75} />
                    </GlassIconButton>
                    <SaveHeartButton
                      isSaved={isSaved}
                      onToggle={() => toggleSaveFood(food.id)}
                    />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 flex-1 text-base font-bold text-mg-primary mg-wrap-anywhere">
                      {food.name}
                    </h2>
                    <span className="shrink-0 text-[15px] font-bold text-mg-accent tabular-nums">
                      ৳{food.priceTaka}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-mg-secondary mg-wrap-anywhere">
                    {food.prepInfo}
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-mg-secondary mg-wrap-anywhere">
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
