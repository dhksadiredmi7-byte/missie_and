import React from 'react';
import { ArrowLeft, Heart, Plus, Share2 } from 'lucide-react';
import { getProductById } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, GlassIconButton } from '../components/CommonUI';

export const LookDetailScreen: React.FC<{ lookId: string }> = ({ lookId }) => {
  const {
    clothesList,
    savedLookIds,
    toggleSaveLook,
    formatPrice,
    addToCart,
    goBack,
    navigate,
    showToast,
  } = useStore();

  const look = clothesList.find((l) => l.id === lookId) ?? clothesList[0];
  if (!look) return null;
  const isSaved = savedLookIds.includes(look.id);
  const pieces = look.productIds.map((id) => getProductById(id)).filter((p) => p != null);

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
    <div className="min-h-screen bg-mg-canvas pb-16">
      <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-12 lg:gap-10 lg:px-6 lg:pt-8">
        {/* Hero Image Column */}
        <div className="relative h-[420px] lg:col-span-6 lg:h-[620px] lg:overflow-hidden lg:radius-modal">
          <EditorialArtwork
            palette={look.palette}
            imageUri={look.imageUri}
            alt={look.title}
            darkBottomScrim
            className="h-full w-full"
          />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
            <GlassIconButton onClick={goBack} ariaLabel="Go back">
              <ArrowLeft className="h-5 w-5" />
            </GlassIconButton>
            <div className="flex items-center gap-2.5">
              <GlassIconButton onClick={handleShare} ariaLabel="Share look">
                <Share2 className="h-4 w-4" />
              </GlassIconButton>
              <GlassIconButton onClick={() => toggleSaveLook(look.id)} ariaLabel="Save look">
                <Heart
                  className="h-4 w-4"
                  style={{
                    color: isSaved ? 'var(--mg-badge-alert)' : 'currentColor',
                    fill: isSaved ? 'var(--mg-badge-alert)' : 'transparent',
                  }}
                />
              </GlassIconButton>
            </div>
          </div>
          <div className="absolute bottom-5 left-5 text-xs font-semibold tracking-wider text-[#FBF7F1] uppercase">
            ৳{look.priceTaka} · {look.category} · {look.season}
          </div>
        </div>

        {/* Content Column */}
        <div className="space-y-6 px-5 pt-6 lg:col-span-6 lg:px-0 lg:pt-2">
          <div>
            <h1 className="font-display text-3xl font-bold text-mg-primary sm:text-4xl">
              {look.title}
            </h1>
            <p className="mt-1.5 text-sm text-mg-secondary">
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
    </div>
  );
};
