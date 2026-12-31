import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ImagePlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { FilterButtonRow, PrimaryButton } from '../components/CommonUI';

const CLOTH_CATS = ['Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'];
const FOOD_CATS = ['Traditional', 'Snacks', 'Sweets', 'Drinks'];

export const AddScreen: React.FC = () => {
  const { addClothItem, addFoodItem, navigate } = useStore();
  const [mode, setMode] = useState<'clothes' | 'food'>('clothes');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clothes form state
  const [clothName, setClothName] = useState('');
  const [clothCategory, setClothCategory] = useState('Women');
  const [clothSeason, setClothSeason] = useState('Summer');
  const [clothPrice, setClothPrice] = useState('100');
  const [clothNote, setClothNote] = useState('');
  const [clothImageUri, setClothImageUri] = useState('');

  // Food form state
  const [foodName, setFoodName] = useState('');
  const [foodCategory, setFoodCategory] = useState('Traditional');
  const [foodPrice, setFoodPrice] = useState('100');
  const [foodPrep, setFoodPrep] = useState('Served hot · 1 plate');
  const [foodDesc, setFoodDesc] = useState('');
  const [foodImageUri, setFoodImageUri] = useState('');

  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (mode === 'clothes') setClothImageUri(reader.result);
        else setFoodImageUri(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const activeImage = mode === 'clothes' ? clothImageUri : foodImageUri;
  const activePalette =
    mode === 'clothes'
      ? { startHex: '#4E6570', midHex: '#9EB0B5', endHex: '#E9DFD1', accentHex: '#24343B', motif: 'coast' }
      : { startHex: '#7B4A1E', midHex: '#C4863A', endHex: '#F2DCB8', accentHex: '#3E220C', motif: 'sun' };

  const handleAddCloth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clothName.trim()) return;
    const price = parseInt(clothPrice, 10) || 100;
    addClothItem({
      title: clothName,
      category: clothCategory,
      season: clothSeason.trim() || 'All Season',
      priceTaka: price,
      note: clothNote,
      imageUri: clothImageUri || undefined,
    });
    setSavedBanner(`Added "${clothName.trim()}" to Looks (৳${price})`);
    setClothName('');
    setClothNote('');
    setClothPrice('100');
    setClothImageUri('');
  };

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    const price = parseInt(foodPrice, 10) || 100;
    addFoodItem({
      name: foodName,
      category: foodCategory,
      priceTaka: price,
      prepInfo: foodPrep,
      description: foodDesc,
      imageUri: foodImageUri || undefined,
    });
    setSavedBanner(`Added "${foodName.trim()}" to Amish Food (৳${price})`);
    setFoodName('');
    setFoodDesc('');
    setFoodPrice('100');
    setFoodImageUri('');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
          Data Entry
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-mg-primary sm:text-4xl">
          Add to AmishGhar
        </h1>
        <p className="mt-1 text-sm text-mg-secondary">
          Add new clothes or Amish Food items with images
        </p>
      </div>

      {/* Segmented Toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-full bg-mg-surface-alt p-1">
        {(['clothes', 'food'] as const).map((tab) => {
          const active = mode === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setSavedBanner(null);
              }}
              className={`rounded-full py-2.5 text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'bg-mg-surface text-mg-primary shadow-sm'
                  : 'text-mg-secondary hover:text-mg-primary'
              }`}
            >
              {tab === 'clothes' ? 'Clothes' : 'Amish Food'}
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <button
          type="button"
          onClick={() => navigate({ name: mode === 'clothes' ? 'looks' : 'food' })}
          className="flex w-full items-center justify-between gap-3 radius-card bg-[#2E6B47] px-4 py-3.5 text-left text-white transition hover:opacity-95 cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="h-5 w-5 text-[#E4F1E9] shrink-0" />
            {savedBanner}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#E4F1E9]">
            View <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      )}

      {/* Image Upload Preview */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="relative h-48 w-full overflow-hidden radius-card text-center cursor-pointer"
      >
        <EditorialArtwork
          palette={activePalette}
          imageUri={activeImage || undefined}
          alt="Selected item preview"
          darkBottomScrim
          kenBurns
          className="h-full w-full"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#FBF7F1]">
          <ImagePlus className="h-8 w-8" />
          <span className="text-sm font-medium">
            {activeImage
              ? 'Photo selected · Click to change'
              : mode === 'clothes'
              ? 'Click to pick clothing photo'
              : 'Click to pick Amish Food photo'}
          </span>
        </div>
      </button>

      {mode === 'clothes' ? (
        <form onSubmit={handleAddCloth} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Clothing name</span>
            <input
              type="text"
              required
              value={clothName}
              onChange={(e) => setClothName(e.target.value)}
              placeholder="e.g., Linen Kurta"
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Type / Category
            </span>
            <FilterButtonRow
              items={CLOTH_CATS}
              selected={clothCategory}
              onSelect={setClothCategory}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-mg-secondary">Price (৳ Taka)</span>
              <input
                type="number"
                min="0"
                value={clothPrice}
                onChange={(e) => setClothPrice(e.target.value)}
                className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary tabular-nums focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-mg-secondary">Season</span>
              <input
                type="text"
                value={clothSeason}
                onChange={(e) => setClothSeason(e.target.value)}
                className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Image URL (optional)</span>
            <input
              type="url"
              value={clothImageUri.startsWith('data:') ? '' : clothImageUri}
              onChange={(e) => setClothImageUri(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              Description / styling note
            </span>
            <textarea
              rows={3}
              value={clothNote}
              onChange={(e) => setClothNote(e.target.value)}
              placeholder="How you like to style it..."
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <PrimaryButton type="submit" disabled={!clothName.trim()} className="w-full">
            Add Clothes
          </PrimaryButton>
        </form>
      ) : (
        <form onSubmit={handleAddFood} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Food name</span>
            <input
              type="text"
              required
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g., Special Mishti Doi"
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <div className="space-y-2">
            <span className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Category
            </span>
            <FilterButtonRow
              items={FOOD_CATS}
              selected={foodCategory}
              onSelect={setFoodCategory}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-mg-secondary">Price (৳ Taka)</span>
              <input
                type="number"
                min="0"
                value={foodPrice}
                onChange={(e) => setFoodPrice(e.target.value)}
                className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary tabular-nums focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-mg-secondary">Serving info</span>
              <input
                type="text"
                value={foodPrep}
                onChange={(e) => setFoodPrep(e.target.value)}
                className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Image URL (optional)</span>
            <input
              type="url"
              value={foodImageUri.startsWith('data:') ? '' : foodImageUri}
              onChange={(e) => setFoodImageUri(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">Description</span>
            <textarea
              rows={3}
              value={foodDesc}
              onChange={(e) => setFoodDesc(e.target.value)}
              placeholder="Ingredients, texture, serving tip..."
              className="w-full rounded-xl border border-mg bg-mg-surface px-4 py-3 text-sm text-mg-primary focus:outline-none"
            />
          </label>

          <PrimaryButton type="submit" disabled={!foodName.trim()} className="w-full">
            Add Amish Food
          </PrimaryButton>
        </form>
      )}
    </div>
  );
};
