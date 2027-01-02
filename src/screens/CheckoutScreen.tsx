import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { DELIVERY_METHODS, OrderRecord, PAYMENT_METHODS } from '../types/models';
import { useStore } from '../context/StoreContext';
import { AnimatedCheckmark, PrimaryButton, SimpleHeader, SlideToPayBar } from '../components/CommonUI';

export const CheckoutScreen: React.FC = () => {
  const {
    user,
    deliveryMethod,
    setDeliveryMethod,
    paymentMethod,
    setPaymentMethod,
    cartSubtotalTaka,
    cartTotalTaka,
    shippingTaka,
    formatTaka,
    updateAddress,
    placeDemoOrder,
    goBack,
    navigate,
  } = useStore();

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [draftAddress, setDraftAddress] = useState(user.addressLine);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (confirmedOrder) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mg-canvas p-6">
        <div className="w-full max-w-md space-y-5 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E4F1E9] text-[#2E6B47] mg-stagger-in">
            <AnimatedCheckmark className="h-11 w-11" />
          </div>
          <h1 className="font-display text-3xl font-bold text-mg-primary">Order confirmed</h1>
          <p className="text-sm text-mg-secondary sm:text-base">
            Demo order {confirmedOrder.id} placed for {formatTaka(confirmedOrder.totalTaka)}.
            Nothing was charged.
          </p>

          <div className="radius-card border border-mg bg-mg-surface p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-mg-secondary">Order number</span>
              <span className="font-semibold text-mg-primary tabular-nums">{confirmedOrder.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-mg-secondary">Items</span>
              <span className="font-semibold text-mg-primary tabular-nums">
                {confirmedOrder.itemCount}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-mg-secondary">Status</span>
              <span className="font-semibold text-mg-accent">{confirmedOrder.status}</span>
            </div>
            <hr className="border-[var(--mg-border)] my-2" />
            <p className="text-xs text-mg-secondary">{confirmedOrder.itemsSummary}</p>
          </div>

          <div className="space-y-2.5 pt-2">
            <PrimaryButton
              onClick={() => navigate({ name: 'orders' }, { replace: true })}
              className="w-full"
            >
              View orders
            </PrimaryButton>
            <button
              type="button"
              onClick={() => navigate({ name: 'looks' }, { replace: true })}
              className="w-full rounded-full border border-mg py-3 text-sm font-semibold text-mg-primary hover:bg-mg-surface cursor-pointer"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ship = shippingTaka();

  return (
    <div className="min-h-screen bg-mg-canvas pb-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <SimpleHeader title="Checkout" onBack={goBack} />

        <div className="space-y-4">
          {/* Deliver To */}
          <section className="radius-card border border-mg bg-mg-surface p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
                Deliver To
              </p>
              <button
                type="button"
                onClick={() => {
                  setDraftAddress(user.addressLine);
                  setShowAddressModal(true);
                }}
                className="text-xs font-semibold text-mg-accent hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>
            <p className="mt-2 text-sm font-semibold text-mg-primary">{user.name}</p>
            <p className="text-sm text-mg-secondary">{user.addressLine}</p>
          </section>

          {/* Delivery Method */}
          <section className="radius-card border border-mg bg-mg-surface p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Delivery
            </p>
            <div className="mt-3 space-y-2">
              {DELIVERY_METHODS.map((method) => {
                const selected = deliveryMethod === method.id;
                const price = shippingTaka(method.id);
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setDeliveryMethod(method.id)}
                    className="flex w-full items-center gap-3 rounded-xl border p-3 text-left transition cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--mg-primary)' : 'var(--mg-border)',
                      backgroundColor: selected ? 'var(--mg-surface-alt)' : 'transparent',
                    }}
                  >
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                      style={{ borderColor: 'var(--mg-primary)' }}
                    >
                      {selected && (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--mg-primary)' }}
                        />
                      )}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-mg-primary">
                        {method.title}
                      </span>
                      <span className="block text-xs text-mg-secondary">{method.subtitle}</span>
                    </span>
                    <span className="text-sm font-semibold text-mg-primary tabular-nums">
                      {price === 0 ? 'Free' : formatTaka(price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Payment Method */}
          <section className="radius-card border border-mg bg-mg-surface p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
              Pay With
            </p>
            <div className="mt-3 space-y-2">
              {PAYMENT_METHODS.map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className="flex w-full items-center gap-3 rounded-xl border p-3 text-left transition cursor-pointer"
                    style={{
                      borderColor: selected ? 'var(--mg-primary)' : 'var(--mg-border)',
                      backgroundColor: selected ? 'var(--mg-surface-alt)' : 'transparent',
                    }}
                  >
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                      style={{ borderColor: 'var(--mg-primary)' }}
                    >
                      {selected && (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: 'var(--mg-primary)' }}
                        />
                      )}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-mg-primary">
                        {method.title}
                      </span>
                      <span className="block text-xs text-mg-secondary">{method.subtitle}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Totals */}
          <section className="radius-card border border-mg bg-mg-surface p-4 sm:p-5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-mg-secondary">Subtotal</span>
              <span className="text-mg-primary tabular-nums">{formatTaka(cartSubtotalTaka)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-mg-secondary">Delivery</span>
              <span className="text-mg-primary tabular-nums">
                {ship === 0 ? 'Free' : formatTaka(ship)}
              </span>
            </div>
            <hr className="border-[var(--mg-border)] my-1" />
            <div className="flex justify-between text-base font-bold text-mg-primary">
              <span>Total</span>
              <span className="tabular-nums">{formatTaka(cartTotalTaka)}</span>
            </div>
          </section>

          <p className="px-1 text-xs text-mg-secondary">
            Demo checkout: nothing is charged.
          </p>

          <SlideToPayBar
            label={`Slide to confirm ${formatTaka(cartTotalTaka)}`}
            onConfirmed={() => {
              const order = placeDemoOrder();
              if (order) setConfirmedOrder(order);
            }}
          />
        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setShowAddressModal(false)}
          >
            <div
              className="w-full max-w-md radius-modal border border-mg bg-mg-surface p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-2xl font-bold text-mg-primary">Delivery address</h2>
              <textarea
                rows={3}
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
                placeholder="House, Road, Mohammadpur, Dhaka"
                className="mt-4 w-full rounded-xl border border-mg bg-mg-canvas p-3 text-sm text-mg-primary focus:outline-none"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="rounded-full px-4 py-2 text-sm font-medium text-mg-secondary hover:text-mg-primary cursor-pointer"
                >
                  Cancel
                </button>
                <PrimaryButton
                  onClick={() => {
                    updateAddress(draftAddress);
                    setShowAddressModal(false);
                  }}
                >
                  Save
                </PrimaryButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
