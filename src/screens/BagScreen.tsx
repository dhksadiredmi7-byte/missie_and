import React from 'react';
import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import { getProductById } from '../data/repository';
import { useStore } from '../context/StoreContext';
import { EditorialArtwork } from '../components/EditorialArtwork';
import { PrimaryButton, SimpleHeader } from '../components/CommonUI';

export const BagScreen: React.FC = () => {
  const {
    cart,
    cartItemCount,
    cartSubtotalUsd,
    freeShippingThresholdUsd,
    qualifiesForFreeShipping,
    remainingForFreeShippingUsd,
    shippingUsd,
    formatPrice,
    updateCartQuantity,
    removeCartLine,
    goBack,
    navigate,
  } = useStore();

  const stdShipping = shippingUsd('STANDARD');
  const progressPct = Math.min(100, (cartSubtotalUsd / freeShippingThresholdUsd) * 100);

  return (
    <div className="min-h-screen bg-mg-canvas">
      <div className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
        <SimpleHeader
          title={cartItemCount > 0 ? `Bag (${cartItemCount})` : 'Bag'}
          onBack={goBack}
        />

        {cart.length === 0 ? (
          <div className="radius-modal border border-mg bg-mg-surface px-6 py-16 text-center">
            <h2 className="font-display text-2xl font-bold text-mg-primary">Your bag is empty</h2>
            <p className="mt-2 text-sm text-mg-secondary">
              Explore AmishGhar looks and tap any piece to add it here.
            </p>
            <PrimaryButton onClick={() => navigate({ name: 'looks' })} className="mt-6">
              <span>Browse looks</span>
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Free Shipping Progress */}
            <div className="radius-card border border-mg bg-mg-surface p-4">
              <p className="text-sm text-mg-primary">
                {qualifiesForFreeShipping
                  ? 'You unlocked free standard shipping!'
                  : `Add ${formatPrice(remainingForFreeShippingUsd)} more for free shipping`}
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
                const product = getProductById(line.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${line.productId}_${line.colorName}`}
                    className="flex gap-3.5 radius-card border border-mg bg-mg-surface p-3"
                  >
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'product_detail', productId: product.id })}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl cursor-pointer"
                    >
                      <EditorialArtwork palette={product.palette} className="h-full w-full" />
                    </button>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold tracking-wider text-mg-accent uppercase">
                            {product.brand}
                          </p>
                          <p className="truncate text-sm font-semibold text-mg-primary">
                            {product.name}
                          </p>
                          <p className="text-xs text-mg-secondary">{line.colorName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCartLine(line.productId, line.colorName)}
                          aria-label={`Remove ${product.name}`}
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
                            onClick={() => updateCartQuantity(line.productId, line.colorName, -1)}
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
                            onClick={() => updateCartQuantity(line.productId, line.colorName, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-mg-primary cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-mg-primary tabular-nums">
                          {formatPrice(product.priceUsd * line.quantity)}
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
                <span className="text-mg-secondary">Subtotal</span>
                <span className="text-mg-primary tabular-nums">{formatPrice(cartSubtotalUsd)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-mg-secondary">Standard shipping</span>
                <span className="text-mg-primary tabular-nums">
                  {stdShipping === 0 ? 'Free' : formatPrice(stdShipping)}
                </span>
              </div>
              <hr className="border-[var(--mg-border)]" />
              <div className="flex justify-between text-base font-bold text-mg-primary">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(cartSubtotalUsd + stdShipping)}</span>
              </div>
              <PrimaryButton onClick={() => navigate({ name: 'checkout' })} className="mt-3 w-full">
                <span>Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
