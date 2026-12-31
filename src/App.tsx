import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AppShell } from './components/AppShell';
import { UpdatePrompt } from './components/UpdatePrompt';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { SignInScreen } from './screens/SignInScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LooksScreen } from './screens/LooksScreen';
import { LookDetailScreen } from './screens/LookDetailScreen';
import { FoodScreen } from './screens/FoodScreen';
import { JournalDetailScreen } from './screens/JournalDetailScreen';
import { VlogPlayerScreen } from './screens/VlogPlayerScreen';
import { AddScreen } from './screens/AddScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { BagScreen } from './screens/BagScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { AboutScreen } from './screens/AboutScreen';
import { BrandSettingsScreen } from './screens/BrandSettingsScreen';
import {
  CurrencyScreen,
  NotificationsScreen,
  NotificationSettingsScreen,
  OrdersScreen,
  SavedScreen,
  StaticInfoScreen,
  WorkWithMeScreen,
} from './screens/SecondaryScreens';

const RouterView: React.FC = () => {
  const { authReady, route, toastMessage, clearToast } = useStore();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mg-canvas text-mg-primary">
        <div className="text-center space-y-2.5">
          <img
            src="/company-logo-round.png"
            alt="AmishGhar logo"
            referrerPolicy="no-referrer"
            className="mg-logo-anim mx-auto h-16 w-16 rounded-full border border-[#E0A458]/50 bg-white object-contain p-0.5"
          />
          <p className="font-display text-2xl font-bold">AmishGhar</p>
          <p className="text-xs text-mg-secondary">Loading your account…</p>
          <div className="mx-auto mt-2 h-1.5 w-32 rounded-full mg-shimmer" aria-hidden="true" />
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (route.name) {
      case 'onboarding':
        return <OnboardingScreen />;
      case 'sign_in':
        return <SignInScreen />;
      case 'home':
        return <HomeScreen />;
      case 'looks':
        return <LooksScreen />;
      case 'look_detail':
        return <LookDetailScreen lookId={route.lookId} />;
      case 'food':
        return <FoodScreen />;
      case 'post_detail':
        return <JournalDetailScreen postId={route.postId} />;
      case 'vlog_player':
        return <VlogPlayerScreen vlogId={route.vlogId} />;
      case 'add':
        return <AddScreen />;
      case 'product_detail':
        return <ProductDetailScreen productId={route.productId} />;
      case 'bag':
        return <BagScreen />;
      case 'checkout':
        return <CheckoutScreen />;
      case 'about':
        return <AboutScreen />;
      case 'brand':
        return <BrandSettingsScreen />;
      case 'saved':
        return <SavedScreen />;
      case 'orders':
        return <OrdersScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'notification_settings':
        return <NotificationSettingsScreen />;
      case 'currency':
        return <CurrencyScreen />;
      case 'work_with_me':
        return <WorkWithMeScreen />;
      case 'static_info':
        return <StaticInfoScreen kind={route.kind} />;
      default:
        return <HomeScreen />;
    }
  };

  const getTransitionClass = () => {
    switch (route.name) {
      case 'onboarding':
      case 'sign_in':
        return 'mg-tr-bloom';
      case 'home':
        return 'mg-tr-lift';
      case 'looks':
        return 'mg-tr-slide-left';
      case 'food':
        return 'mg-tr-slide-right';
      case 'add':
        return 'mg-tr-sheet-up';
      case 'about':
        return 'mg-tr-flip-in';
      case 'look_detail':
      case 'product_detail':
      case 'post_detail':
      case 'vlog_player':
        return 'mg-tr-detail-zoom';
      case 'bag':
      case 'checkout':
        return 'mg-tr-checkout-push';
      case 'brand':
      case 'saved':
      case 'orders':
      case 'notifications':
      case 'notification_settings':
      case 'currency':
      case 'work_with_me':
      case 'static_info':
        return 'mg-tr-settings-slide';
      default:
        return 'mg-screen-enter';
    }
  };

  const routeKey = JSON.stringify(route);

  return (
    <AppShell>
      <div key={routeKey} className={getTransitionClass()}>
        {renderScreen()}
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          onClick={clearToast}
          className="fixed bottom-24 left-1/2 z-50 w-max max-w-[380px] -translate-x-1/2 rounded-full px-5 py-2.5 text-center text-xs font-semibold shadow-xl cursor-pointer mg-wrap-anywhere"
          style={{
            backgroundColor: 'var(--mg-primary)',
            color: 'var(--mg-on-primary)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </AppShell>
  );
};

export function App() {
  return (
    <StoreProvider>
      <RouterView />
      <UpdatePrompt />
    </StoreProvider>
  );
}

export default App;
