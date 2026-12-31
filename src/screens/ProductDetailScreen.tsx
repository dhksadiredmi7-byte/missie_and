import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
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
    <div className="min-h-screen bg-mg-canvas pb-32">
      <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-12 lg:gap-10 lg:px-6 lg:pt-8">
        {/* Product Artwork */}
        <div className="relative h-[360px] lg:col-span-6 lg:h-[520px] lg:overflow-hidden lg:radius-modal">
          <EditorialArtwork palette={product.palette} className="h-full w-full" />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
            <GlassIconButton onClick={goBack} ariaLabel="Go back">
              <ArrowLeft className="h-5 w-5" />
            </GlassIconButton>
            <div className="flex items-center gap-2.5">
              <GlassIconButton onClick={() => toggleSaveProduct(product.id)} ariaLabel="Save product">
                <Heart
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
                <ShoppingBag className="h-4 w-4" />
              </GlassIconButton>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6 px-5 pt-6 lg:col-span-6 lg:px-0 lg:pt-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              {product.brand}
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-mg-primary sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-2.5 flex items-center gap-4">
              <span className="text-xl font-bold text-mg-primary tabular-nums">
                {formatPrice(product.priceUsd)}
              </span>
              <RatingDisplay rating={product.rating} reviewCount={product.reviewCount} />
            </div>
          </div>

          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold tracking-wider text-mg-secondary uppercase">
                Shade / Option
              </p>
              <div className="flex flex-wrap gap-2.5">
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
                      className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--mg-primary)' : 'var(--mg-surface)',
                        borderColor: active ? 'var(--mg-primary)' : 'var(--mg-border)',
                        color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-primary)',
                      }}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/60"
                        style={{ backgroundColor: c.hex }}
                      />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Purchase Controls (Desktop Inline) */}
          <div className="hidden items-center gap-3 pt-2 lg:flex">
            <div className="flex items-center rounded-full border border-mg bg-mg-surface p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => {
                  if (qty > 1) {
                    setQty((q) => q - 1);
                    setJustAdded(false);
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary hover:bg-mg-surface-alt cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => {
                  setQty((q) => q + 1);
                  setJustAdded(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full text-mg-primary hover:bg-mg-surface-alt cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <PrimaryButton
              onClick={() => {
                addToCart(product.id, selectedColor, qty);
                setJustAdded(true);
              }}
              className="flex-1 tabular-nums"
            >
              {justAdded ? 'Added to bag ✓' : `Add · ${formatPrice(product.priceUsd * qty)}`}
            </PrimaryButton>
          </div>

          <div className="radius-card border border-mg bg-mg-surface p-5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Why I love it
            </p>
            <p className="mt-2 text-sm italic leading-relaxed text-mg-primary sm:text-base">
              “{product.quote}”
            </p>
            <BrandWordmark text="AmishGhar" className="mt-3 block text-lg text-mg-accent" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-wider text-mg-secondary uppercase">
              Details
            </p>
            <ul className="space-y-1.5 text-sm text-mg-primary">
              {product.details.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="text-mg-accent">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Floating Added-to-Bag Banner */}
      {justAdded && cartItemCount > 0 && (
        <div className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-8">
          <button
            type="button"
            onClick={() => navigate({ name: 'bag' })}
            className="flex w-full items-center justify-between radius-card bg-[#2E6B47] px-4 py-3.5 text-white shadow-xl cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold">
              <CheckCircle2 className="h-5 w-5 text-[#E4F1E9]" />
              {cartItemCount} {cartItemCount === 1 ? 'piece' : 'pieces'} in your bag
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E4F1E9]">
              View bag <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-mg bg-mg-surface p-4 lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-full border border-mg bg-mg-canvas p-1">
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
              <Minus className="h-4 w-4" />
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
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <PrimaryButton
            onClick={() => {
              addToCart(product.id, selectedColor, qty);
              setJustAdded(true);
            }}
            className="flex-1 tabular-nums"
          >
            {justAdded ? 'Added to bag ✓' : `Add · ${formatPrice(product.priceUsd * qty)}`}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
