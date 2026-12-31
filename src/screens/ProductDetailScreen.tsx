import React, { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, ChevronRight, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { getProductById, INITIAL_PRODUCTS } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { BrandWordmark, GlassIconButton, PrimaryButton, RatingDisplay } from '../components/CommonUI';

export const ProductDetailScreen: React.FC<{ productId: string }> = ({ productId }) => {
  const {
    savedProductIds,
    toggleSaveProduct,
    cartItemCount,
    formatPrice,
    addToCart,
    goBack,
    navigate,
  } = useStore();

  const product = getProductById(productId) ?? INITIAL_PRODUCTS[0];
  const isSaved = savedProductIds.includes(product.id);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? 'Default');
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-mg-canvas pb-32">
      {/* Product Artwork */}
      <div className="relative h-[320px] w-full overflow-hidden">
        <EditorialArtwork palette={product.palette} className="h-full w-full" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <GlassIconButton onClick={goBack} ariaLabel="Go back">
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </GlassIconButton>
          <div className="flex items-center gap-2">
            <GlassIconButton onClick={() => toggleSaveProduct(product.id)} ariaLabel="Save product">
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
      </div>

      {/* Product Info */}
      <div className="space-y-5 px-4 pt-5 sm:px-5">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {product.brand}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-mg-primary mg-wrap-anywhere">
            {product.name}
          </h1>
          <div className="mt-2 flex items-center gap-4">
            <span className="text-lg font-bold text-mg-primary tabular-nums">
              {formatPrice(product.priceUsd)}
            </span>
            <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} />
          </div>
        </div>

        {product.colors.length > 0 && (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-wider text-mg-secondary uppercase">
              Shade / Option
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => {
                const active = c.name === selectedColor;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(c.name);
                      setJustAdded(false);
                    }}
                    className="mg-press inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface)',
                      borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
                      color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
                    }}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/60"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="radius-card border border-mg bg-mg-surface p-4">
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            Why I love it
          </p>
          <p className="mt-1.5 text-sm italic leading-relaxed text-mg-primary">
            “{product.quote}”
          </p>
          <BrandWordmark text="AmishGhar" className="mt-2.5 block text-base text-mg-accent" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold tracking-wider text-mg-secondary uppercase">
            Details
          </p>
          <ul className="space-y-1.5 text-sm text-mg-primary">
            {product.details.map((d) => (
              <li key={d} className="flex items-start gap-2">
                <span className="mt-0.5 text-mg-accent">•</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Floating Added-to-Bag Banner clamped inside 430px shell */}
      {justAdded && cartItemCount > 0 && (
        <div className="fixed bottom-24 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4">
          <button
            type="button"
            onClick={() => navigate({ name: 'bag' })}
            className="mg-press flex w-full items-center justify-between radius-card bg-[#2E6B47] px-4 py-3 text-white shadow-xl cursor-pointer"
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4 text-[#E4F1E9]" strokeWidth={1.8} />
              {cartItemCount} {cartItemCount === 1 ? 'piece' : 'pieces'} in your bag
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E4F1E9]">
              View bag <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
            </span>
          </button>
        </div>
      )}

      {/* Sticky Bottom Buy Bar clamped inside 430px shell */}
      <div className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-mg bg-mg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-[46px] items-center rounded-full border border-mg bg-mg-canvas px-1">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => {
                if (qty > 1) {
                  setQty((q) => q - 1);
                  setJustAdded(false);
                }
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary cursor-pointer"
            >
              <Minus className="h-4 w-4" strokeWidth={1.8} />
            </button>
            <span className="w-7 text-center text-sm font-semibold tabular-nums">{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => {
                setQty((q) => q + 1);
                setJustAdded(false);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary cursor-pointer"
            >
              <Plus className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
          <PrimaryButton
            onClick={() => {
              addToCart(product.id, selectedColor, qty);
              setJustAdded(true);
            }}
            className="flex-1 tabular-nums"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} />
                <span>Added to bag</span>
              </>
            ) : (
              <span>Add · {formatPrice(product.priceUsd * qty)}</span>
            )}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
