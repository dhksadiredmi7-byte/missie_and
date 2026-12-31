import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AppShell } from './components/AppShell';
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
  const { route, toastMessage, clearToast } = useStore();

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

  return (
    <AppShell>
      {renderScreen()}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          onClick={clearToast}
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-xl md:bottom-8 cursor-pointer"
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
    </StoreProvider>
  );
}

export default App;
