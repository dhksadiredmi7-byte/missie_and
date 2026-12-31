import React from 'react';
import {
  Home,
  PlusCircle,
  Shirt,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppRoute, MainTab } from '../types/models';

const NAV_TABS: Array<{
  id: MainTab;
  label: string;
  route: AppRoute;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', route: { name: 'home' }, icon: Home },
  { id: 'looks', label: 'Looks', route: { name: 'looks' }, icon: Shirt },
  { id: 'food', label: 'Amish Food', route: { name: 'food' }, icon: UtensilsCrossed },
  { id: 'add', label: 'Add', route: { name: 'add' }, icon: PlusCircle },
  { id: 'about', label: 'About', route: { name: 'about' }, icon: Store },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate } = useStore();
  const showChrome = ['home', 'looks', 'food', 'add', 'about'].includes(route.name);

  const activeIndex = Math.max(
    0,
    NAV_TABS.findIndex((t) => t.id === route.name)
  );

  return (
    <div className="min-h-[100dvh] w-full bg-mg-canvas text-mg-primary sm:flex sm:justify-center">
      {/* Crisp 430px centered mobile-first Android app shell on desktop, full width on mobile */}
      <div className="relative flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-x-hidden bg-mg-canvas sm:border-x sm:border-mg sm:shadow-[0_0_40px_-16px_rgba(20,14,10,0.35)]">
        <main
          className={
            showChrome
              ? 'w-full flex-1 px-4 pt-5 pb-[104px] sm:px-5'
              : 'w-full flex-1'
          }
        >
          {children}
        </main>

        {/* Floating Rounded Pill Bottom Navigation Bar (hidden on SignInScreen & detail routes) */}
        {showChrome && (
          <nav
            aria-label="Primary navigation"
            className="pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4 flex justify-center"
          >
            <div
              className="pointer-events-auto relative flex items-center gap-1.5 rounded-full border border-mg px-2.5 py-2 backdrop-blur-md"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--mg-surface) 94%, transparent)',
                boxShadow: '0 14px 32px -10px rgba(20, 14, 10, 0.32)',
              }}
            >
              {/* Smooth sliding active circle indicator with subtle amber glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-2 h-11 w-11 rounded-full"
                style={{
                  backgroundColor: 'var(--mg-primary)',
                  boxShadow: '0 0 14px -2px rgba(224, 164, 88, 0.5)',
                  transform: `translateX(${activeIndex * 50}px)`,
                  transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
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
                    className="relative z-10 mg-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full cursor-pointer"
                    style={{
                      color: active ? 'var(--mg-on-primary)' : 'var(--mg-text-secondary)',
                    }}
                  >
                    <Icon className="h-[19px] w-[19px]" strokeWidth={1.75} />
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
};
