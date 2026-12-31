import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Edit3, Heart, Plus, Share2, X } from 'lucide-react';
import { getProductById } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, GlassIconButton, PrimaryButton } from '../components/CommonUI';

export const LookDetailScreen: React.FC<{ lookId: string }> = ({ lookId }) => {
  const {
    clothesList,
    updateClothItem,
    savedLookIds,
    toggleSaveLook,
    formatPrice,
    addToCart,
    goBack,
    navigate,
    showToast,
  } = useStore();

  const look = clothesList.find((l) => l.id === lookId) ?? clothesList[0];

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(look?.title ?? '');
  const [editPrice, setEditPrice] = useState(String(look?.priceTaka ?? 100));
  const [editCategory, setEditCategory] = useState(look?.category ?? 'Women');
  const [editNote, setEditNote] = useState(look?.stylingNote ?? '');

  if (!look) return null;

  const isSaved = savedLookIds.includes(look.id);
  const pieces = look.productIds.map((id) => getProductById(id)).filter((p) => p != null);

  const openEditModal = () => {
    setEditTitle(look.title);
    setEditPrice(String(look.priceTaka));
    setEditCategory(look.category);
    setEditNote(look.stylingNote);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(editPrice, 10);
    const priceNum = Number.isNaN(parsed) ? look.priceTaka : Math.max(0, parsed);
    updateClothItem(look.id, {
      title: editTitle,
      priceTaka: priceNum,
      category: editCategory,
      stylingNote: editNote,
    });
    setIsEditing(false);
  };

  const handleShare = async () => {
    const shareText = `Check out ${look.title} on AmishGhar!`;
    if (navigator.share) {
      try {
        await navigator.share({ title: look.title, text: shareText });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Link note copied to clipboard');
    } catch {
      showToast(shareText);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-mg-canvas pb-12">
      {/* Hero Image */}
      <div className="relative h-[360px] w-full overflow-hidden">
        <EditorialArtwork
          palette={look.palette}
          imageUri={look.imageUri}
          alt={look.title}
          darkBottomScrim
          className="h-full w-full"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <GlassIconButton onClick={goBack} ariaLabel="Go back">
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </GlassIconButton>
          <div className="flex items-center gap-2">
            <GlassIconButton onClick={openEditModal} ariaLabel="Edit item">
              <Edit3 className="h-4 w-4" strokeWidth={1.75} />
            </GlassIconButton>
            <GlassIconButton onClick={handleShare} ariaLabel="Share look">
              <Share2 className="h-4 w-4" strokeWidth={1.75} />
            </GlassIconButton>
            <GlassIconButton onClick={() => toggleSaveLook(look.id)} ariaLabel="Save look">
              <Heart
                strokeWidth={1.75}
                className="h-4 w-4"
                style={{
                  color: isSaved ? 'var(--mg-badge-alert)' : 'currentColor',
                  fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
                }}
              />
            </GlassIconButton>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 text-xs font-semibold tracking-wider text-[#F7F0E8] uppercase">
          ৳{look.priceTaka} · {look.category} · {look.season}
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
                <h2 className="text-lg font-bold text-mg-primary">Edit Clothing Item</h2>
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
                  <span className="text-xs font-medium text-mg-secondary">Title</span>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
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
                      {['Men', 'Women', 'Everyday', 'Travel', 'Evening', 'Work'].map((cat) => (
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
                  <span className="text-xs font-medium text-mg-secondary">Styling Note / Description</span>
                  <textarea
                    rows={3}
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    className="w-full rounded-xl border border-mg bg-mg-canvas px-3.5 py-3 text-sm text-mg-primary focus:border-[#E0A458] focus:outline-none"
                  />
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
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

      {/* Content */}
      <div className="space-y-5 px-4 pt-5 sm:px-5">
        <div>
          <h1 className="text-2xl font-bold text-mg-primary mg-wrap-anywhere">{look.title}</h1>
          <p className="mt-1 text-xs text-mg-secondary">
            {look.date} · {look.likes}
          </p>
        </div>

        <div className="radius-card border border-mg bg-mg-surface p-5">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Styling Note
          </p>
          <p className="mt-2 text-base italic leading-relaxed text-mg-primary">
            “{look.stylingNote}”
          </p>
          <BrandWordmark text="AmishGhar" className="mt-3 block text-lg text-mg-accent" />
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold text-mg-primary">Shop this look</h2>
            <span className="text-xs text-mg-secondary tabular-nums">
              {pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>

          <div className="space-y-3">
            {pieces.map((product) => (
              <div
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate({ name: 'product_detail', productId: product.id })}
                onKeyDown={(e) =>
                  e.key === 'Enter' &&
                  navigate({ name: 'product_detail', productId: product.id })
                }
                className="flex items-center gap-3.5 radius-card border border-mg bg-mg-surface p-3 transition hover:shadow-sm cursor-pointer"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  <EditorialArtwork palette={product.palette} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold tracking-wider text-mg-accent uppercase">
                    {product.brand}
                  </p>
                  <p className="truncate text-sm font-semibold text-mg-primary">{product.name}</p>
                  <p className="text-xs text-mg-secondary tabular-nums">
                    {formatPrice(product.priceUsd)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Add ${product.name} to bag`}
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(product.id);
                  }}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition hover:opacity-90 active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--mg-primary)',
                    color: 'var(--mg-on-primary)',
                  }}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
