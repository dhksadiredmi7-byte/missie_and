package com.maisie.app.ui.navigation

import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.maisie.app.data.AppLanguage
import com.maisie.app.ui.components.FloatingBottomNavBar
import com.maisie.app.ui.screens.BagScreen
import com.maisie.app.ui.screens.BrandSettingsScreen
import com.maisie.app.ui.screens.CheckoutScreen
import com.maisie.app.ui.screens.CurrencyScreen
import com.maisie.app.ui.screens.HomeScreen
import com.maisie.app.ui.screens.JournalDetailScreen
import com.maisie.app.ui.screens.JournalScreen
import com.maisie.app.ui.screens.LookDetailScreen
import com.maisie.app.ui.screens.LooksScreen
import com.maisie.app.ui.screens.MeScreen
import com.maisie.app.ui.screens.NotificationSettingsScreen
import com.maisie.app.ui.screens.NotificationsScreen
import com.maisie.app.ui.screens.OnboardingScreen
import com.maisie.app.ui.screens.OrdersScreen
import com.maisie.app.ui.screens.ProductDetailScreen
import com.maisie.app.ui.screens.SavedScreen
import com.maisie.app.ui.screens.ShopScreen
import com.maisie.app.ui.screens.SignInScreen
import com.maisie.app.ui.screens.StaticInfoScreen
import com.maisie.app.ui.screens.VlogPlayerScreen
import com.maisie.app.ui.screens.WorkWithMeScreen
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieViewModel

@Composable
fun MaisieNavHost(viewModel: MaisieViewModel) {
    val navController = rememberNavController()
    val state by viewModel.uiState.collectAsState()
    val tokens = MaisieThemeAccess.tokens
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(state.snackMessage) {
        val msg = state.snackMessage
        if (msg != null) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearSnackMessage()
        }
    }

    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route
    val currentMainTab = MainTab.entries.find { it.route == currentRoute }

    val startDest = when {
        !state.onboardingCompleted -> Routes.ONBOARDING
        !state.isSignedIn -> Routes.SIGN_IN
        else -> Routes.HOME
    }

    Scaffold(
        containerColor = tokens.background,
        snackbarHost = {
            SnackbarHost(
                hostState = snackbarHostState,
                modifier = Modifier.padding(bottom = if (currentMainTab != null) 84.dp else 16.dp)
            )
        }
    ) { _ ->
        Box(modifier = Modifier.fillMaxSize()) {
            NavHost(
                navController = navController,
                startDestination = startDest,
                enterTransition = { fadeIn(tween(260)) + slideInHorizontally(tween(260)) { it / 16 } },
                exitTransition = { fadeOut(tween(200)) + slideOutHorizontally(tween(200)) { -it / 16 } },
                popEnterTransition = { fadeIn(tween(260)) + slideInHorizontally(tween(260)) { -it / 16 } },
                popExitTransition = { fadeOut(tween(200)) + slideOutHorizontally(tween(200)) { it / 16 } },
                modifier = Modifier.fillMaxSize()
            ) {
                composable(Routes.ONBOARDING) {
                    OnboardingScreen(
                        onFinished = {
                            viewModel.completeOnboarding()
                            navController.navigate(Routes.SIGN_IN) {
                                popUpTo(Routes.ONBOARDING) { inclusive = true }
                            }
                        }
                    )
                }

                composable(Routes.SIGN_IN) {
                    SignInScreen(
                        onSignedIn = { email ->
                            viewModel.signIn(email)
                            navController.navigate(Routes.HOME) {
                                popUpTo(Routes.SIGN_IN) { inclusive = true }
                            }
                        }
                    )
                }

                composable(Routes.HOME) {
                    HomeScreen(
                        state = state,
                        onOpenNotifications = { navController.navigate(Routes.NOTIFICATIONS) },
                        onOpenLooks = { navController.navigate(Routes.LOOKS) },
                        onOpenJournalTravel = {
                            viewModel.setJournalTab(0)
                            navController.navigate(Routes.JOURNAL)
                        },
                        onOpenJournalVlogs = {
                            viewModel.setJournalTab(1)
                            navController.navigate(Routes.JOURNAL)
                        },
                        onOpenBeautyFavs = {
                            viewModel.setShopCategory("Beauty")
                            navController.navigate(Routes.SHOP)
                        },
                        onOpenWorkWithMe = { navController.navigate(Routes.ME) },
                        onOpenVlog = { id -> navController.navigate(Routes.vlogPlayer(id)) },
                        onOpenProduct = { id -> navController.navigate(Routes.productDetail(id)) },
                        onOpenShop = {
                            viewModel.setShopCategory("All")
                            navController.navigate(Routes.SHOP)
                        },
                        onAddToBag = { id -> viewModel.addToCart(id) },
                        onToggleNewsletter = { viewModel.toggleNewsletter() },
                        onOpenStaticInfo = { kind -> navController.navigate(Routes.staticInfo(kind)) },
                        onToggleLanguage = { viewModel.setLanguage(if (state.language == AppLanguage.EN) AppLanguage.BN else AppLanguage.EN) }
                    )
                }

                composable(Routes.LOOKS) {
                    LooksScreen(
                        state = state,
                        onSelectFilter = { viewModel.setLookFilter(it) },
                        onToggleSave = { viewModel.toggleSaveLook(it) },
                        onOpenLook = { id -> navController.navigate(Routes.lookDetail(id)) }
                    )
                }

                composable(
                    route = Routes.LOOK_DETAIL,
                    arguments = listOf(navArgument("lookId") { type = NavType.StringType })
                ) { entry ->
                    val lookId = entry.arguments?.getString("lookId").orEmpty()
                    LookDetailScreen(
                        lookId = lookId,
                        state = state,
                        onBack = { navController.popBackStack() },
                        onToggleSave = { viewModel.toggleSaveLook(lookId) },
                        onOpenProduct = { id -> navController.navigate(Routes.productDetail(id)) },
                        onAddToBag = { id -> viewModel.addToCart(id) },
                        onShare = { viewModel.addToCart(lookId) /* unused */ }
                    )
                }

                composable(Routes.JOURNAL) {
                    JournalScreen(
                        state = state,
                        onSelectFilter = { viewModel.setFoodFilter(it) },
                        onToggleSaveFood = { viewModel.toggleSaveFood(it) }
                    )
                }

                composable(
                    route = Routes.POST_DETAIL,
                    arguments = listOf(navArgument("postId") { type = NavType.StringType })
                ) { entry ->
                    val postId = entry.arguments?.getString("postId").orEmpty()
                    JournalDetailScreen(
                        postId = postId,
                        state = state,
                        onBack = { navController.popBackStack() },
                        onToggleSave = { viewModel.toggleSavePost(postId) }
                    )
                }

                composable(
                    route = Routes.VLOG_PLAYER,
                    arguments = listOf(navArgument("vlogId") { type = NavType.StringType })
                ) { entry ->
                    val vlogId = entry.arguments?.getString("vlogId").orEmpty()
                    VlogPlayerScreen(
                        vlogId = vlogId,
                        onBack = { navController.popBackStack() }
                    )
                }

                composable(Routes.SHOP) {
                    ShopScreen(
                        state = state,
                        onAddCloth = { title, cat, season, price, note, img ->
                            viewModel.addClothItem(title, cat, season, price, note, img)
                        },
                        onAddFood = { name, cat, price, prep, desc, img ->
                            viewModel.addFoodItem(name, cat, price, prep, desc, img)
                        },
                        onGoToLooks = { navController.navigate(Routes.LOOKS) },
                        onGoToFood = { navController.navigate(Routes.JOURNAL) }
                    )
                }

                composable(
                    route = Routes.PRODUCT_DETAIL,
                    arguments = listOf(navArgument("productId") { type = NavType.StringType })
                ) { entry ->
                    val productId = entry.arguments?.getString("productId").orEmpty()
                    ProductDetailScreen(
                        productId = productId,
                        state = state,
                        onBack = { navController.popBackStack() },
                        onToggleSave = { viewModel.toggleSaveProduct(productId) },
                        onAddToBag = { color, qty -> viewModel.addToCart(productId, color, qty) },
                        onOpenBag = { navController.navigate(Routes.BAG) }
                    )
                }

                composable(Routes.BAG) {
                    BagScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onUpdateQty = { pid, color, delta -> viewModel.updateCartQuantity(pid, color, delta) },
                        onRemove = { pid, color -> viewModel.removeCartLine(pid, color) },
                        onCheckout = { navController.navigate(Routes.CHECKOUT) },
                        onBrowseShop = {
                            navController.navigate(Routes.SHOP) {
                                popUpTo(Routes.HOME)
                            }
                        }
                    )
                }

                composable(Routes.CHECKOUT) {
                    CheckoutScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onSelectDelivery = { viewModel.setDeliveryMethod(it) },
                        onSelectPayment = { viewModel.setPaymentMethod(it) },
                        onUpdateAddress = { viewModel.updateAddress(it) },
                        onConfirmOrder = { viewModel.placeDemoOrder() },
                        onViewOrders = {
                            navController.navigate(Routes.ORDERS) {
                                popUpTo(Routes.HOME)
                            }
                        },
                        onContinueShopping = {
                            navController.navigate(Routes.SHOP) {
                                popUpTo(Routes.HOME)
                            }
                        }
                    )
                }

                composable(Routes.ME) {
                    MeScreen(
                        state = state,
                        onOpenSaved = { navController.navigate(Routes.SAVED) },
                        onOpenOrders = { navController.navigate(Routes.ORDERS) },
                        onOpenBag = { navController.navigate(Routes.BAG) },
                        onOpenNotifications = { navController.navigate(Routes.NOTIFICATIONS) },
                        onSetAppearance = { viewModel.setAppearance(it) },
                        onOpenBrandSettings = { navController.navigate(Routes.BRAND) },
                        onOpenNotificationSettings = { navController.navigate(Routes.NOTIFICATION_SETTINGS) },
                        onOpenCurrency = { navController.navigate(Routes.CURRENCY) },
                        onToggleBiometric = { viewModel.toggleBiometric() },
                        onToggleNewsletter = { viewModel.toggleNewsletter() },
                        onOpenWorkWithMe = { navController.navigate(Routes.WORK_WITH_ME) },
                        onOpenStaticInfo = { kind -> navController.navigate(Routes.staticInfo(kind)) },
                        onResetDemo = { viewModel.resetDemoData() },
                        onSignOut = {
                            viewModel.signOut()
                            navController.navigate(Routes.SIGN_IN) {
                                popUpTo(0) { inclusive = true }
                            }
                        }
                    )
                }

                composable(Routes.BRAND) {
                    BrandSettingsScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onApplyPreset = { viewModel.applyBrandPreset(it) },
                        onUpdateColors = { p, s, t -> viewModel.updateBrandColors(p, s, t) },
                        onUpdateGlow = { viewModel.updateBrandGlow(it) },
                        onUpdateRoundness = { viewModel.updateBrandRoundness(it) },
                        onUpdateFont = { viewModel.updateHeadingFont(it) },
                        onReset = { viewModel.resetBrandConfig() }
                    )
                }

                composable(Routes.SAVED) {
                    SavedScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onOpenLook = { navController.navigate(Routes.lookDetail(it)) },
                        onOpenPost = { navController.navigate(Routes.postDetail(it)) },
                        onOpenProduct = { navController.navigate(Routes.productDetail(it)) },
                        onToggleSaveLook = { viewModel.toggleSaveLook(it) },
                        onToggleSavePost = { viewModel.toggleSavePost(it) },
                        onToggleSaveProduct = { viewModel.toggleSaveProduct(it) }
                    )
                }

                composable(Routes.ORDERS) {
                    OrdersScreen(
                        state = state,
                        onBack = { navController.popBackStack() }
                    )
                }

                composable(Routes.NOTIFICATIONS) {
                    NotificationsScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onMarkAllRead = { viewModel.markAllNotificationsRead() },
                        onOpenRouteHint = { hint ->
                            when {
                                hint.startsWith("vlog:") -> navController.navigate(Routes.vlogPlayer(hint.removePrefix("vlog:")))
                                hint.startsWith("product:") -> navController.navigate(Routes.productDetail(hint.removePrefix("product:")))
                                hint == "orders" -> navController.navigate(Routes.ORDERS)
                            }
                        }
                    )
                }

                composable(Routes.NOTIFICATION_SETTINGS) {
                    NotificationSettingsScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onToggle = { v, r, o -> viewModel.setPushSetting(v, r, o) }
                    )
                }

                composable(Routes.CURRENCY) {
                    CurrencyScreen(
                        state = state,
                        onBack = { navController.popBackStack() },
                        onSelectCurrency = { viewModel.setCurrency(it) }
                    )
                }

                composable(Routes.WORK_WITH_ME) {
                    WorkWithMeScreen(
                        onBack = { navController.popBackStack() }
                    )
                }

                composable(
                    route = Routes.STATIC_INFO,
                    arguments = listOf(navArgument("kind") { type = NavType.StringType })
                ) { entry ->
                    val kind = entry.arguments?.getString("kind") ?: "privacy"
                    StaticInfoScreen(
                        kind = kind,
                        onBack = { navController.popBackStack() }
                    )
                }
            }

            if (currentMainTab != null) {
                FloatingBottomNavBar(
                    currentTab = currentMainTab,
                    cartCount = state.cartItemCount,
                    onSelectTab = { tab ->
                        if (tab.route != currentRoute) {
                            navController.navigate(tab.route) {
                                popUpTo(Routes.HOME) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    },
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .navigationBarsPadding()
                )
            }
        }
    }
}
