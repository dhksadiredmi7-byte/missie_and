import React, { useMemo } from 'react';
import {
  Home,
  PlusCircle,
  Shirt,
  Store,
  UtensilsCrossed,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppRoute, MainTab } from '../types/models';
import { CrestLiquidTabBar, CrestTabItem } from './CrestLiquidTabBar';

const NAV_TABS: Array<{
  id: MainTab;
  label: string;
  route: AppRoute;
  icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', route: { name: 'home' }, icon: Home },
  { id: 'looks', label: 'Looks', route: { name: 'looks' }, icon: Shirt },
  { id: 'food', label: 'Food', route: { name: 'food' }, icon: UtensilsCrossed },
  { id: 'add', label: 'Add', route: { name: 'add' }, icon: PlusCircle },
  { id: 'about', label: 'About', route: { name: 'about' }, icon: Store },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { route, navigate } = useStore();
  const showChrome = ['home', 'looks', 'food', 'add', 'about'].includes(route.name);

  const tabItems: CrestTabItem[] = useMemo(
    () =>
      NAV_TABS.map((t) => ({
        id: t.id,
        label: t.label,
        icon: t.icon,
      })),
    []
  );

  if (route.name === 'sign_in') {
    return (
      <div className="min-h-[100dvh] w-full bg-[#120E0B] text-[#F7F0E8]">
        <main className="w-full min-h-[100dvh]">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-mg-canvas text-mg-primary sm:flex sm:justify-center">
      {/* Crisp 430px centered mobile-first Android app shell on desktop, full width on mobile */}
      <div className="relative flex min-h-[100dvh] w-full max-w-[430px] flex-col overflow-x-hidden bg-mg-canvas sm:border-x sm:border-mg sm:shadow-[0_0_40px_-16px_rgba(20,14,10,0.35)]">
        <main
          className={
            showChrome
              ? 'w-full flex-1 px-4 pt-5 pb-[116px] sm:px-5 sm:pb-[124px]'
              : 'w-full flex-1'
          }
        >
          {children}
        </main>

        {/* Crest Liquid Bottom Navigation Bar (hidden on SignInScreen & detail routes) */}
        {showChrome && (
          <div className="pointer-events-none fixed bottom-3.5 left-1/2 z-40 w-full max-w-[330px] -translate-x-1/2 px-3">
            <CrestLiquidTabBar
              items={tabItems}
              activeId={route.name}
              onChange={(id) => {
                const target = NAV_TABS.find((t) => t.id === id);
                if (target) navigate(target.route);
              }}
              className="pointer-events-auto"
            />
          </div>
        )}
      </div>
    </div>
  );
};
