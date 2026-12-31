import React from 'react';
import {
  Home,
  PlusCircle,
  Shirt,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppRoute, MainTab } from '../types/models';
import { BrandWordmark } from './CommonUI';

const NAV_TABS: Array<{ id: MainTab; label: string; route: AppRoute; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: 'Home', route: { name: 'home' }, icon: Home },
  { id: 'looks', label: 'Looks', route: { name: 'looks' }, icon: Shirt },
  { id: 'food', label: 'Amish Food', route: { name: 'food' }, icon: UtensilsCrossed },
  { id: 'add', label: 'Add', route: { name: 'add' }, icon: PlusCircle },
  { id: 'about', label: 'About', route: { name: 'about' }, icon: Store },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate, language, cartItemCount } = useStore();
  const showChrome = ['home', 'looks', 'food', 'add', 'about'].includes(route.name);

  if (!showChrome) {
    return <div className="min-h-screen bg-mg-canvas text-mg-primary">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-mg-canvas text-mg-primary">
      {/* Desktop Top Navigation Bar (3-zone contract: Wordmark | 5 Nav Links | 1 Primary Action) */}
      <header className="sticky top-0 z-30 hidden border-b border-mg bg-mg-canvas/90 backdrop-blur-md md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="shrink-0 cursor-pointer text-left"
          >
            <BrandWordmark
              text={language === 'BN' ? 'আমিশঘর' : 'AmishGhar'}
              className="text-xl text-mg-primary"
            />
          </button>

          <nav className="flex items-center gap-7" aria-label="Primary navigation">
            {NAV_TABS.map((tab) => {
              const active = route.name === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.route)}
                  className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition cursor-pointer ${
                    active
                      ? 'border-[var(--mg-secondary)] text-mg-primary font-semibold'
                      : 'border-transparent text-mg-secondary hover:text-mg-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => navigate({ name: 'bag' })}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition hover:opacity-90 cursor-pointer tabular-nums"
            style={{
              backgroundColor: 'var(--mg-primary)',
              color: 'var(--mg-on-primary)',
            }}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag{cartItemCount > 0 ? ` (${cartItemCount})` : ''}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-4 sm:px-6 md:pb-16 md:pt-8 lg:px-8">
        {children}
      </main>

      {/* Mobile Floating 5-Tab Icon Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 md:hidden"
      >
        <div
          className="flex items-center gap-1.5 rounded-full border border-mg px-2.5 py-2 backdrop-blur-lg"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--mg-surface) 92%, transparent)',
            boxShadow: '0 14px 36px -12px rgba(20, 14, 10, 0.35)',
          }}
        >
          {NAV_TABS.map((tab) => {
            const active = route.name === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.route)}
                aria-label={tab.label}
                aria-current={active ? 'page' : undefined}
                className="flex h-12 w-12 items-center justify-center rounded-full transition active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--mg-primary)' : 'transparent',
                  color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-secondary)',
                }}
              >
                <Icon className="h-5 w-5" />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
