import React from 'react';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { PrimaryButton, SimpleHeader } from '../components/CommonUI';

export const BagScreen: React.FC = () => {
  const {
    language,
    clothesList,
    foodList,
    cart,
    cartItemCount,
    cartSubtotalTaka,
    freeShippingThresholdTaka,
    qualifiesForFreeShipping,
    remainingForFreeShippingTaka,
    shippingTaka,
    formatTaka,
    updateCartQuantity,
    removeCartLine,
    goBack,
    navigate,
  } = useStore();

  const isBn = language === 'BN';
  const stdShipping = shippingTaka('STANDARD');
  const progressPct = Math.min(100, (cartSubtotalTaka / freeShippingThresholdTaka) * 100);

  return (
    <div className="min-h-screen bg-mg-canvas">
      <div className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
        <SimpleHeader
          title={cartItemCount > 0 ? `${isBn ? 'ব্যাগ' : 'Bag'} (${cartItemCount})` : isBn ? 'ব্যাগ' : 'Bag'}
          onBack={goBack}
        />

        {cart.length === 0 ? (
          <div className="radius-modal border border-mg bg-mg-surface px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-bold text-mg-primary">
              {isBn ? 'আপনার ব্যাগ খালি' : 'Your bag is empty'}
            </h2>
            <p className="mt-2 text-sm text-mg-secondary">
              {isBn
                ? 'পছন্দের পোশাক বা আমিশ ফুড ব্যাগে যোগ করতে ব্রাউজ করুন।'
                : 'Explore AmishGhar Looks and Amish Food, then tap any item to add it here.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <PrimaryButton onClick={() => navigate({ name: 'looks' })}>
                <span>{isBn ? 'পোশাক দেখুন' : 'Browse Looks'}</span>
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <button
                type="button"
                onClick={() => navigate({ name: 'food' })}
                className="mg-press inline-flex items-center gap-1.5 rounded-full border border-mg bg-mg-surface-alt px-5 py-3 text-sm font-semibold text-mg-primary cursor-pointer"
              >
                <span>{isBn ? 'আমিশ ফুড' : 'Browse Food'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Free Shipping Progress */}
            <div className="radius-card border border-mg bg-mg-surface p-4">
              <p className="text-sm text-mg-primary">
                {qualifiesForFreeShipping
                  ? isBn
                    ? 'আপনি ফ্রি ঢাকা স্ট্যান্ডার্ড ডেলিভারি আনলক করেছেন!'
                    : 'You unlocked free Dhaka standard shipping!'
                  : isBn
                  ? `ফ্রি ডেলিভারির জন্য আরও ${formatTaka(remainingForFreeShippingTaka)} যোগ করুন`
                  : `Add ${formatTaka(remainingForFreeShippingTaka)} more for free shipping`}
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-mg-surface-alt">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%`, backgroundColor: 'var(--mg-secondary)' }}
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              {cart.map((line) => {
                const isLook = line.itemType === 'look';
                const look = isLook ? clothesList.find((l) => l.id === line.itemId) : undefined;
                const food = !isLook ? foodList.find((f) => f.id === line.itemId) : undefined;
                const title = isLook ? look?.title : food?.name;
                const category = isLook ? look?.category : food?.category;
                const palette = isLook ? look?.palette : food?.palette;
                const imageUri = isLook ? look?.imageUri : food?.imageUri;
                const unitPrice = (isLook ? look?.priceTaka : food?.priceTaka) ?? 0;

                if (!title || !palette) return null;

                return (
                  <div
                    key={`${line.itemType}_${line.itemId}_${line.optionLabel}`}
                    className="flex gap-3.5 radius-card border border-mg bg-mg-surface p-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        isLook
                          ? navigate({ name: 'look_detail', lookId: line.itemId })
                          : navigate({ name: 'food_detail', foodId: line.itemId })
                      }
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl cursor-pointer"
                    >
                      <EditorialArtwork
                        palette={palette}
                        imageUri={imageUri}
                        alt={title}
                        className="h-full w-full"
                      />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold tracking-wider text-mg-accent uppercase">
                            AmishGhar · {isLook ? 'Clothes' : 'Amish Food'} · {category}
                          </p>
                          <p className="truncate text-sm font-semibold text-mg-primary">{title}</p>
                          <p className="text-xs text-mg-secondary">
                            {isLook ? `Size: ${line.optionLabel}` : `Portion: ${line.optionLabel}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeCartLine(line.itemType, line.itemId, line.optionLabel)
                          }
                          aria-label={`Remove ${title}`}
                          className="rounded-full p-1.5 text-mg-secondary hover:bg-mg-surface-alt hover:text-mg-alert cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-mg bg-mg-canvas p-0.5">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateCartQuantity(line.itemType, line.itemId, line.optionLabel, -1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full text-mg-primary cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateCartQuantity(line.itemType, line.itemId, line.optionLabel, 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full text-mg-primary cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-mg-primary tabular-nums">
                          {formatTaka(unitPrice * line.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="radius-card border border-mg bg-mg-surface p-5 space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-mg-secondary">{isBn ? 'সাবটোটাল' : 'Subtotal'}</span>
                <span className="text-mg-primary tabular-nums">
                  {formatTaka(cartSubtotalTaka)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-mg-secondary">
                  {isBn ? 'ঢাকা স্ট্যান্ডার্ড ডেলিভারি' : 'Standard delivery'}
                </span>
                <span className="text-mg-primary tabular-nums">
                  {stdShipping === 0 ? (isBn ? 'ফ্রি' : 'Free') : formatTaka(stdShipping)}
                </span>
              </div>
              <hr className="border-[var(--mg-border)]" />
              <div className="flex justify-between text-base font-bold text-mg-primary">
                <span>{isBn ? 'সর্বমোট' : 'Total'}</span>
                <span className="tabular-nums">{formatTaka(cartSubtotalTaka + stdShipping)}</span>
              </div>
              <PrimaryButton onClick={() => navigate({ name: 'checkout' })} className="mt-3 w-full">
                <span>{isBn ? 'চেকআউট' : 'Checkout'}</span>
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
