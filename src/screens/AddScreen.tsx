import React, { useRef, useState } from 'react';
import { ArrowRight, Camera } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { AnimatedCheckmark, PrimaryButton, ScreenHeader } from '../components/CommonUI';

const CLOTH_CATS = ['Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'];
const FOOD_CATS = ['Traditional', 'Snacks', 'Sweets', 'Drinks'];

export const AddScreen: React.FC = () => {
  const { language, setLanguage, addClothItem, addFoodItem, navigate } = useStore();
  const isBn = language === 'BN';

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
    const parsed = parseInt(clothPrice, 10);
    const price = Number.isNaN(parsed) ? 100 : Math.max(0, parsed);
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
    const parsed = parseInt(foodPrice, 10);
    const price = Number.isNaN(parsed) ? 100 : Math.max(0, parsed);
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
    <div className="space-y-5">
      <ScreenHeader
        eyebrow={isBn ? 'ডেটা এন্ট্রি' : 'Data Entry'}
        title={isBn ? 'আমিশ ঘরে যোগ করুন' : 'Add to AmishGhar'}
        subtitle={
          isBn ? 'নতুন পোশাক বা আমিশ ফুড যোগ করুন' : 'Add new clothes or Amish Food items with images'
        }
        isBn={isBn}
        onToggleLanguage={() => setLanguage(isBn ? 'EN' : 'BN')}
      />

      {/* Pill Segmented Switch (Looks | Amish Food) */}
      <div className="grid grid-cols-2 gap-1 rounded-full border border-mg bg-mg-surface-alt p-1">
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
              className={`mg-press h-11 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                active ? 'bg-mg-surface text-mg-primary shadow-sm' : 'text-mg-secondary'
              }`}
            >
              {tab === 'clothes' ? (isBn ? 'লুকস' : 'Looks') : isBn ? 'আমিশ ফুড' : 'Amish Food'}
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <button
          type="button"
          onClick={() => navigate({ name: mode === 'clothes' ? 'looks' : 'food' })}
          className="mg-press flex w-full items-center justify-between gap-3 radius-card bg-[#2E6B47] px-4 py-3 text-left text-white cursor-pointer"
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium mg-wrap-anywhere">
            <AnimatedCheckmark className="h-4 w-4 shrink-0 text-[#E4F1E9]" />
            <span>{savedBanner}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#E4F1E9]">
            {isBn ? 'দেখুন' : 'View'} <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
        </button>
      )}

      {/* Dashed Photo Upload Preview Card */}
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
        className="mg-press relative flex h-[176px] w-full flex-col items-center justify-center overflow-hidden rounded-[18px] border-2 border-dashed border-mg bg-mg-surface text-center cursor-pointer"
      >
        {activeImage ? (
          <>
            <EditorialArtwork
              palette={activePalette}
              imageUri={activeImage}
              alt="Selected item preview"
              darkBottomScrim
              className="absolute inset-0 h-full w-full"
            />
            <div className="relative z-10 flex flex-col items-center gap-1.5 text-[#F7F0E8]">
              <Camera className="h-6 w-6" strokeWidth={1.75} />
              <span className="text-xs font-semibold">
                {isBn ? 'ছবি পরিবর্তন করতে ট্যাপ করুন' : 'Photo selected · Tap to change'}
              </span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-mg-secondary">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-mg-surface-alt text-mg-accent">
              <Camera className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <p className="text-[13px] font-semibold text-mg-primary">
              {mode === 'clothes'
                ? isBn
                  ? 'পোশাকের ছবি নির্বাচন করুন'
                  : 'Tap to pick clothing photo'
                : isBn
                ? 'খাবারের ছবি নির্বাচন করুন'
                : 'Tap to pick Amish Food photo'}
            </p>
            <p className="text-[11px] text-mg-secondary">
              {isBn ? 'অথবা নিচে HTTPS লিংক দিন' : 'Or paste an HTTPS image link below'}
            </p>
          </div>
        )}
      </button>

      {mode === 'clothes' ? (
        <form onSubmit={handleAddCloth} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'নাম' : 'Name'}
            </span>
            <input
              type="text"
              required
              value={clothName}
              onChange={(e) => setClothName(e.target.value)}
              placeholder={isBn ? 'যেমন: লিনেন কুর্তা' : 'e.g., Linen Kurta'}
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          {/* Equal-height Category + Price (৳) Row */}
          <div className="flex gap-3">
            <label className="min-w-0 flex-1 space-y-1.5">
              <span className="block text-xs font-medium text-mg-secondary">
                {isBn ? 'ক্যাটাগরি' : 'Category'}
              </span>
              <select
                value={clothCategory}
                onChange={(e) => setClothCategory(e.target.value)}
                className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
              >
                {CLOTH_CATS.map((cat) => (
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
                value={clothPrice}
                onChange={(e) => setClothPrice(e.target.value)}
                className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary tabular-nums focus:border-[#E0A458] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'সিজন' : 'Season'}
            </span>
            <input
              type="text"
              value={clothSeason}
              onChange={(e) => setClothSeason(e.target.value)}
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'ইমেজ URL (ঐচ্ছিক)' : 'Image URL (optional)'}
            </span>
            <input
              type="url"
              value={clothImageUri.startsWith('data:') ? '' : clothImageUri}
              onChange={(e) => setClothImageUri(e.target.value)}
              placeholder="https://..."
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'বিবরণ' : 'Description'}
            </span>
            <textarea
              rows={3}
              value={clothNote}
              onChange={(e) => setClothNote(e.target.value)}
              placeholder={isBn ? 'স্টাইলিং নোট লিখুন...' : 'How you like to style it...'}
              className="w-full rounded-xl border border-mg bg-mg-surface px-3.5 py-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <div className="pt-1">
            <PrimaryButton type="submit" disabled={!clothName.trim()} className="w-full">
              {isBn ? 'পোশাক যোগ করুন' : 'Add Clothes'}
            </PrimaryButton>
          </div>
        </form>
      ) : (
        <form onSubmit={handleAddFood} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'নাম' : 'Name'}
            </span>
            <input
              type="text"
              required
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder={isBn ? 'যেমন: স্পেশাল মিষ্টি দই' : 'e.g., Special Mishti Doi'}
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          {/* Equal-height Category + Price (৳) Row */}
          <div className="flex gap-3">
            <label className="min-w-0 flex-1 space-y-1.5">
              <span className="block text-xs font-medium text-mg-secondary">
                {isBn ? 'ক্যাটাগরি' : 'Category'}
              </span>
              <select
                value={foodCategory}
                onChange={(e) => setFoodCategory(e.target.value)}
                className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
              >
                {FOOD_CATS.map((cat) => (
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
                value={foodPrice}
                onChange={(e) => setFoodPrice(e.target.value)}
                className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary tabular-nums focus:border-[#E0A458] focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'পরিবেশন তথ্য' : 'Serving info'}
            </span>
            <input
              type="text"
              value={foodPrep}
              onChange={(e) => setFoodPrep(e.target.value)}
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'ইমেজ URL (ঐচ্ছিক)' : 'Image URL (optional)'}
            </span>
            <input
              type="url"
              value={foodImageUri.startsWith('data:') ? '' : foodImageUri}
              onChange={(e) => setFoodImageUri(e.target.value)}
              placeholder="https://..."
              className="h-[44px] w-full rounded-xl border border-mg bg-mg-surface px-3.5 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-mg-secondary">
              {isBn ? 'বিবরণ' : 'Description'}
            </span>
            <textarea
              rows={3}
              value={foodDesc}
              onChange={(e) => setFoodDesc(e.target.value)}
              placeholder={isBn ? 'উপাদান ও স্বাদ লিখুন...' : 'Ingredients, texture, serving tip...'}
              className="w-full rounded-xl border border-mg bg-mg-surface px-3.5 py-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
            />
          </label>

          <div className="pt-1">
            <PrimaryButton type="submit" disabled={!foodName.trim()} className="w-full">
              {isBn ? 'আমিশ ফুড যোগ করুন' : 'Add Amish Food'}
            </PrimaryButton>
          </div>
        </form>
      )}
    </div>
  );
};
