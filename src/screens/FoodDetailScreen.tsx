import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Check,
  Edit3,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, GlassIconButton, PrimaryButton } from '../components/CommonUI';

const DEFAULT_PORTIONS = ['Regular', 'Family Pack'];

export const FoodDetailScreen: React.FC<{ foodId: string }> = ({ foodId }) => {
  const {
    language,
    foodList,
    updateFoodItem,
    savedFoodIds,
    toggleSaveFood,
    cartItemCount,
    formatTaka,
    addFoodToCart,
    goBack,
    navigate,
    showToast,
  } = useStore();
  const isBn = language === 'BN';

  const food = foodList.find((f) => f.id === foodId) ?? foodList[0];

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(food?.name ?? '');
  const [editCategory, setEditCategory] = useState(food?.category ?? 'Traditional');
  const [editPrice, setEditPrice] = useState(String(food?.priceTaka ?? 100));
  const [editPrep, setEditPrep] = useState(food?.prepInfo ?? '');
  const [editDesc, setEditDesc] = useState(food?.description ?? '');

  const portionOptions = food?.portions && food.portions.length > 0 ? food.portions : DEFAULT_PORTIONS;
  const [selectedPortion, setSelectedPortion] = useState(portionOptions[0]);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  if (!food) return null;

  const isSaved = savedFoodIds.includes(food.id);

  const openEditModal = () => {
    setEditName(food.name);
    setEditCategory(food.category);
    setEditPrice(String(food.priceTaka));
    setEditPrep(food.prepInfo);
    setEditDesc(food.description);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(editPrice, 10);
    const priceNum = Number.isNaN(parsed) ? food.priceTaka : Math.max(0, parsed);
    updateFoodItem(food.id, {
      name: editName,
      category: editCategory,
      priceTaka: priceNum,
      prepInfo: editPrep,
      description: editDesc,
    });
    setIsEditing(false);
  };

  const handleShare = async () => {
    const shareText = `Try ${food.name} (${formatTaka(food.priceTaka)}) from AmishGhar Kitchen!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: food.name, text: shareText });
        return;
      } catch {
        // user cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast(isBn ? 'তথ্য কপি করা হয়েছে' : 'Dish details copied to clipboard');
    } catch {
      showToast(shareText);
    }
  };

  const handleAddToBag = () => {
    addFoodToCart(food.id, selectedPortion, qty);
    setJustAdded(true);
  };

  return (
    <div className="min-h-[100dvh] bg-mg-canvas pb-28">
      {/* Hero Image */}
      <div className="relative h-[360px] w-full overflow-hidden">
        <EditorialArtwork
          palette={food.palette}
          imageUri={food.imageUri}
          alt={food.name}
          darkBottomScrim
          className="h-full w-full"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <GlassIconButton onClick={goBack} ariaLabel="Go back">
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </GlassIconButton>
          <div className="flex items-center gap-2">
            <GlassIconButton onClick={openEditModal} ariaLabel="Edit dish">
              <Edit3 className="h-4 w-4" strokeWidth={1.75} />
            </GlassIconButton>
            <GlassIconButton onClick={handleShare} ariaLabel="Share dish">
              <Share2 className="h-4 w-4" strokeWidth={1.75} />
            </GlassIconButton>
            <GlassIconButton onClick={() => toggleSaveFood(food.id)} ariaLabel="Save dish">
              <Heart
                strokeWidth={1.75}
                className="h-4 w-4"
                style={{
                  color: isSaved ? 'var(--mg-badge-alert)' : 'currentColor',
                  fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
                }}
              />
            </GlassIconButton>
            <GlassIconButton
              onClick={() => navigate({ name: 'bag' })}
              ariaLabel="Open shopping bag"
              badgeCount={cartItemCount}
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            </GlassIconButton>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 text-xs font-semibold tracking-wider text-[#F7F0E8] uppercase">
          {formatTaka(food.priceTaka)} · {food.category}
        </div>
      </div>

      {/* Centered Edit Modal rendered in document.body portal */}
      {isEditing &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setIsEditing(false)}
          >
            <div
              className="w-full max-w-[400px] radius-modal bg-mg-surface border border-mg p-5 shadow-2xl max-h-[85dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-mg-primary">
                  {isBn ? 'খাবার সম্পাদনা করুন' : 'Edit Amish Food Item'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  aria-label="Close edit modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-mg-surface-alt text-mg-primary cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-mg-secondary">
                    {isBn ? 'খাবারের নাম' : 'Dish Name'}
                  </span>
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
                    <span className="block text-xs font-medium text-mg-secondary">
                      {isBn ? 'ক্যাটাগরি' : 'Category'}
                    </span>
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
                    <span className="block text-xs font-medium text-mg-secondary">
                      {isBn ? 'মূল্য (৳)' : 'Price (৳)'}
                    </span>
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
                  <span className="text-xs font-medium text-mg-secondary">
                    {isBn ? 'পরিবেশন তথ্য' : 'Serving Info'}
                  </span>
                  <input
                    type="text"
                    value={editPrep}
                    onChange={(e) => setEditPrep(e.target.value)}
                    className="h-[44px] w-full rounded-xl border border-mg bg-mg-canvas px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-mg-secondary">
                    {isBn ? 'বিবরণ' : 'Description'}
                  </span>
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
                    onClick={() => setIsEditing(false)}
                    className="flex-1 h-11 rounded-full border border-mg bg-mg-surface-alt text-xs font-semibold text-mg-primary cursor-pointer"
                  >
                    {isBn ? 'বাতিল' : 'Cancel'}
                  </button>
                  <PrimaryButton type="submit" className="flex-1">
                    {isBn ? 'সংরক্ষণ করুন' : 'Save Changes'}
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* Content */}
      <div className="space-y-5 px-4 pt-5 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-mg-primary mg-wrap-anywhere">{food.name}</h1>
            <p className="mt-1 text-xs text-mg-secondary">
              {food.category} · {food.prepInfo}
            </p>
          </div>
          <span className="shrink-0 text-xl font-bold text-mg-accent tabular-nums">
            {formatTaka(food.priceTaka)}
          </span>
        </div>

        {/* Portion / Preparation Selector */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold tracking-wider text-mg-secondary uppercase">
            {isBn ? 'পরিবেশন অপশন' : 'Select Portion'}
          </p>
          <div className="flex flex-wrap gap-2">
            {portionOptions.map((portion) => {
              const active = portion === selectedPortion;
              return (
                <button
                  key={portion}
                  type="button"
                  onClick={() => {
                    setSelectedPortion(portion);
                    setJustAdded(false);
                  }}
                  className="mg-press inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface)',
                    borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
                    color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
                  }}
                >
                  {portion}
                </button>
              );
            })}
          </div>
        </div>

        {/* Kitchen Notes & Ingredients */}
        <div className="radius-card border border-mg bg-mg-surface p-5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {isBn ? 'কিচেন বিবরণ' : 'Kitchen Notes'}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-mg-primary sm:text-base">
            “{food.description}”
          </p>
          <BrandWordmark text="AmishGhar Kitchen" className="mt-3 block text-base text-mg-accent" />
        </div>

        {/* Quantity + Add to Bag */}
        <div className="radius-card border border-mg bg-mg-surface p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-mg-secondary uppercase tracking-wider">
              {isBn ? 'পরিমাণ' : 'Quantity'}
            </span>
            <div className="flex items-center rounded-full border border-mg bg-mg-canvas p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => {
                  setQty((q) => Math.max(1, q - 1));
                  setJustAdded(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold text-mg-primary tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setQty((q) => Math.min(20, q + 1));
                  setJustAdded(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <PrimaryButton onClick={handleAddToBag} className="w-full">
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                <span>
                  {isBn ? 'ব্যাগে যোগ হয়েছে' : 'Added to Bag'} · {formatTaka(food.priceTaka * qty)}
                </span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'} · {formatTaka(food.priceTaka * qty)}
                </span>
              </>
            )}
          </PrimaryButton>

          {cartItemCount > 0 && (
            <button
              type="button"
              onClick={() => navigate({ name: 'bag' })}
              className="mg-press w-full h-11 rounded-full border border-mg bg-mg-surface-alt text-xs font-semibold text-mg-primary cursor-pointer"
            >
              {isBn ? `শপিং ব্যাগ দেখুন (${cartItemCount})` : `View Bag (${cartItemCount} items)`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
