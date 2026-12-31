package com.maisie.app.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.maisie.app.data.AppLanguage
import com.maisie.app.data.AppNotification
import com.maisie.app.data.AppearanceMode
import com.maisie.app.data.BrandConfig
import com.maisie.app.data.BrandPreset
import com.maisie.app.data.CartLine
import com.maisie.app.data.CurrencyOption
import com.maisie.app.data.DeliveryMethod
import com.maisie.app.data.EditorialPalette
import com.maisie.app.data.FoodItem
import com.maisie.app.data.LookItem
import com.maisie.app.data.HeadingFontOption
import com.maisie.app.data.MaisiePreferences
import com.maisie.app.data.MaisieRepository
import com.maisie.app.data.OrderRecord
import com.maisie.app.data.PaymentMethod
import com.maisie.app.data.ProductItem
import com.maisie.app.data.ShopSort
import com.maisie.app.data.UserProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.text.DecimalFormat
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

data class MaisieUiState(
    val onboardingCompleted: Boolean = false,
    val isSignedIn: Boolean = false,
    val user: UserProfile = UserProfile(),
    val language: AppLanguage = AppLanguage.EN,
    val appearanceMode: AppearanceMode = AppearanceMode.LIGHT,
    val brandConfig: BrandConfig = BrandConfig(),
    val currency: CurrencyOption = CurrencyOption.USD,
    val newsletterSubscribed: Boolean = false,
    val biometricEnabled: Boolean = false,
    val pushVlogs: Boolean = true,
    val pushRestocks: Boolean = true,
    val pushOrders: Boolean = true,
    val savedLookIds: Set<String> = MaisieRepository.defaultSavedLookIds,
    val savedPostIds: Set<String> = MaisieRepository.defaultSavedPostIds,
    val savedProductIds: Set<String> = MaisieRepository.defaultSavedProductIds,
    val cart: List<CartLine> = emptyList(),
    val orders: List<OrderRecord> = MaisieRepository.initialOrders,
    val notifications: List<AppNotification> = MaisieRepository.initialNotifications,
    val clothesList: List<LookItem> = MaisieRepository.looks,
    val foodList: List<FoodItem> = MaisieRepository.initialFoods,
    val savedFoodIds: Set<String> = setOf("bhuna-khichuri"),
    val foodFilter: String = "All",
    val lookFilter: String = "All",
    val journalTab: Int = 0, // legacy
    val shopCategory: String = "All",
    val shopSearch: String = "",
    val shopSort: ShopSort = ShopSort.FEATURED,
    val deliveryMethod: DeliveryMethod = DeliveryMethod.STANDARD,
    val paymentMethod: PaymentMethod = PaymentMethod.APPLE_PAY,
    val lastPlacedOrder: OrderRecord? = null,
    val snackMessage: String? = null
) {
    val savedTotalCount: Int get() = savedLookIds.size + savedPostIds.size + savedProductIds.size
    val unreadNotificationsCount: Int get() = notifications.count { it.isUnread }
    val cartItemCount: Int get() = cart.sumOf { it.quantity }

    val cartSubtotalUsd: Double
        get() = cart.sumOf { line ->
            val p = MaisieRepository.productById(line.productId)
            (p?.priceUsd ?: 0.0) * line.quantity
        }

    val freeShippingThresholdUsd: Double get() = 75.0
    val qualifiesForFreeShipping: Boolean get() = cartSubtotalUsd >= freeShippingThresholdUsd
    val remainingForFreeShippingUsd: Double get() = (freeShippingThresholdUsd - cartSubtotalUsd).coerceAtLeast(0.0)

    fun shippingUsd(method: DeliveryMethod = deliveryMethod): Double {
        if (cart.isEmpty()) return 0.0
        return if (method == DeliveryMethod.STANDARD && qualifiesForFreeShipping) 0.0 else method.priceUsd
    }

    val cartTotalUsd: Double get() = cartSubtotalUsd + shippingUsd()

    fun formatPrice(usd: Double): String {
        val converted = usd * currency.rateFromUsd
        return if (currency == CurrencyOption.JPY) {
            "${currency.symbol}${DecimalFormat("#,##0").format(converted)}"
        } else {
            "${currency.symbol}${String.format(Locale.US, "%.2f", converted)}"
        }
    }

    fun filteredProducts(): List<ProductItem> {
        val q = shopSearch.trim().lowercase()
        val base = MaisieRepository.products.filter { p ->
            val matchesCat = shopCategory == "All" || p.category.equals(shopCategory, ignoreCase = true)
            val matchesQuery = q.isEmpty() ||
                p.name.lowercase().contains(q) ||
                p.brand.lowercase().contains(q) ||
                p.category.lowercase().contains(q)
            matchesCat && matchesQuery
        }
        return when (shopSort) {
            ShopSort.FEATURED -> base
            ShopSort.PRICE_LOW -> base.sortedBy { it.priceUsd }
            ShopSort.PRICE_HIGH -> base.sortedByDescending { it.priceUsd }
            ShopSort.TOP_RATED -> base.sortedByDescending { it.rating }
        }
    }
}

class MaisieViewModel(application: Application) : AndroidViewModel(application) {
    private val prefs = MaisiePreferences(application)

    private val _uiState = MutableStateFlow(
        MaisieUiState(
            onboardingCompleted = prefs.onboardingCompleted,
            isSignedIn = prefs.isSignedIn,
            appearanceMode = prefs.appearanceMode,
            brandConfig = prefs.loadBrandConfig(),
            currency = prefs.currency,
            newsletterSubscribed = prefs.newsletterSubscribed,
            biometricEnabled = prefs.biometricEnabled,
            pushVlogs = prefs.pushVlogs,
            pushRestocks = prefs.pushRestocks,
            pushOrders = prefs.pushOrders
        )
    )
    val uiState: StateFlow<MaisieUiState> = _uiState.asStateFlow()

    fun completeOnboarding() {
        prefs.onboardingCompleted = true
        _uiState.update { it.copy(onboardingCompleted = true) }
    }

    fun signIn(email: String) {
        prefs.onboardingCompleted = true
        prefs.isSignedIn = true
        _uiState.update {
            it.copy(
                onboardingCompleted = true,
                isSignedIn = true,
                user = it.user.copy(email = email.ifBlank { "admin@amish.app" })
            )
        }
    }

    fun signOut() {
        prefs.isSignedIn = false
        _uiState.update { it.copy(isSignedIn = false) }
    }

    fun setLanguage(lang: AppLanguage) {
        _uiState.update { it.copy(language = lang) }
    }

    fun setAppearance(mode: AppearanceMode) {
        prefs.appearanceMode = mode
        _uiState.update { it.copy(appearanceMode = mode) }
    }

    fun applyBrandPreset(preset: BrandPreset) {
        val next = BrandConfig(
            presetName = preset.label,
            primaryHex = preset.primaryHex,
            secondaryHex = preset.secondaryHex,
            tintHex = preset.tintHex,
            glowPercent = preset.glowPercent,
            roundnessPt = preset.roundnessPt,
            headingFont = preset.headingFont
        )
        prefs.saveBrandConfig(next)
        _uiState.update { it.copy(brandConfig = next) }
    }

    fun updateBrandColors(primary: Long? = null, secondary: Long? = null, tint: Long? = null) {
        _uiState.update { state ->
            val next = state.brandConfig.copy(
                presetName = "Custom",
                primaryHex = primary ?: state.brandConfig.primaryHex,
                secondaryHex = secondary ?: state.brandConfig.secondaryHex,
                tintHex = tint ?: state.brandConfig.tintHex
            )
            prefs.saveBrandConfig(next)
            state.copy(brandConfig = next)
        }
    }

    fun updateBrandGlow(glowPercent: Int) {
        _uiState.update { state ->
            val next = state.brandConfig.copy(glowPercent = glowPercent.coerceIn(0, 40))
            prefs.saveBrandConfig(next)
            state.copy(brandConfig = next)
        }
    }

    fun updateBrandRoundness(roundnessPt: Int) {
        _uiState.update { state ->
            val next = state.brandConfig.copy(roundnessPt = roundnessPt.coerceIn(8, 28))
            prefs.saveBrandConfig(next)
            state.copy(brandConfig = next)
        }
    }

    fun updateHeadingFont(font: HeadingFontOption) {
        _uiState.update { state ->
            val next = state.brandConfig.copy(headingFont = font)
            prefs.saveBrandConfig(next)
            state.copy(brandConfig = next)
        }
    }

    fun resetBrandConfig() {
        val default = BrandConfig()
        prefs.saveBrandConfig(default)
        _uiState.update { it.copy(brandConfig = default) }
    }

    fun setCurrency(currency: CurrencyOption) {
        prefs.currency = currency
        _uiState.update { it.copy(currency = currency) }
    }

    fun toggleNewsletter() {
        val next = !_uiState.value.newsletterSubscribed
        prefs.newsletterSubscribed = next
        _uiState.update {
            it.copy(
                newsletterSubscribed = next,
                snackMessage = if (next) "Subscribed to Maisie's weekly note" else "Unsubscribed from newsletter"
            )
        }
    }

    fun toggleBiometric() {
        val next = !_uiState.value.biometricEnabled
        prefs.biometricEnabled = next
        _uiState.update { it.copy(biometricEnabled = next) }
    }

    fun setPushSetting(vlogs: Boolean? = null, restocks: Boolean? = null, orders: Boolean? = null) {
        _uiState.update {
            val nv = vlogs ?: it.pushVlogs
            val nr = restocks ?: it.pushRestocks
            val no = orders ?: it.pushOrders
            prefs.pushVlogs = nv
            prefs.pushRestocks = nr
            prefs.pushOrders = no
            it.copy(pushVlogs = nv, pushRestocks = nr, pushOrders = no)
        }
    }

    fun toggleSaveLook(id: String) {
        _uiState.update { state ->
            val next = if (id in state.savedLookIds) state.savedLookIds - id else state.savedLookIds + id
            state.copy(savedLookIds = next)
        }
    }

    fun toggleSavePost(id: String) {
        _uiState.update { state ->
            val next = if (id in state.savedPostIds) state.savedPostIds - id else state.savedPostIds + id
            state.copy(savedPostIds = next)
        }
    }

    fun toggleSaveProduct(id: String) {
        _uiState.update { state ->
            val next = if (id in state.savedProductIds) state.savedProductIds - id else state.savedProductIds + id
            state.copy(savedProductIds = next)
        }
    }

    fun setLookFilter(filter: String) {
        _uiState.update { it.copy(lookFilter = filter) }
    }

    fun setJournalTab(tab: Int) {
        _uiState.update { it.copy(journalTab = tab) }
    }

    fun setShopCategory(category: String) {
        _uiState.update { it.copy(shopCategory = category) }
    }

    fun setShopSearch(query: String) {
        _uiState.update { it.copy(shopSearch = query) }
    }

    fun setShopSort(sort: ShopSort) {
        _uiState.update { it.copy(shopSort = sort) }
    }

    fun addToCart(productId: String, colorName: String? = null, quantity: Int = 1) {
        val product = MaisieRepository.productById(productId) ?: return
        val resolvedColor = colorName ?: product.colors.firstOrNull()?.first ?: "Default"
        _uiState.update { state ->
            val existingIndex = state.cart.indexOfFirst { it.productId == productId && it.colorName == resolvedColor }
            val nextCart = if (existingIndex >= 0) {
                state.cart.toMutableList().apply {
                    val cur = this[existingIndex]
                    this[existingIndex] = cur.copy(quantity = cur.quantity + quantity)
                }
            } else {
                state.cart + CartLine(productId, resolvedColor, quantity)
            }
            state.copy(cart = nextCart, snackMessage = "Added ${product.name} to bag")
        }
    }

    fun updateCartQuantity(productId: String, colorName: String, delta: Int) {
        _uiState.update { state ->
            val nextCart = state.cart.mapNotNull { line ->
                if (line.productId == productId && line.colorName == colorName) {
                    val nextQty = line.quantity + delta
                    if (nextQty <= 0) null else line.copy(quantity = nextQty)
                } else line
            }
            state.copy(cart = nextCart)
        }
    }

    fun removeCartLine(productId: String, colorName: String) {
        _uiState.update { state ->
            state.copy(cart = state.cart.filterNot { it.productId == productId && it.colorName == colorName })
        }
    }

    fun setDeliveryMethod(method: DeliveryMethod) {
        _uiState.update { it.copy(deliveryMethod = method) }
    }

    fun setPaymentMethod(method: PaymentMethod) {
        _uiState.update { it.copy(paymentMethod = method) }
    }

    fun updateAddress(newAddress: String) {
        if (newAddress.isBlank()) return
        _uiState.update { it.copy(user = it.user.copy(addressLine = newAddress.trim())) }
    }

    fun placeDemoOrder(): OrderRecord? {
        val state = _uiState.value
        if (state.cart.isEmpty()) return null
        val summary = state.cart.joinToString(" · ") { line ->
            val name = MaisieRepository.productById(line.productId)?.name ?: "Piece"
            if (line.quantity > 1) "${line.quantity}× $name" else name
        }
        val dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US))
        val order = OrderRecord(
            id = "MS-${4100 + state.orders.size * 7}",
            date = dateStr,
            status = "Processing",
            itemsSummary = summary,
            totalUsd = state.cartTotalUsd,
            itemCount = state.cartItemCount
        )
        val notification = AppNotification(
            id = "n-order-${System.currentTimeMillis()}",
            title = "Order ${order.id} confirmed",
            body = "Demo order placed for ${state.formatPrice(order.totalUsd)}. Nothing was charged.",
            timeAgo = "Just now",
            isUnread = true,
            routeHint = "orders"
        )
        _uiState.update {
            it.copy(
                cart = emptyList(),
                orders = listOf(order) + it.orders,
                notifications = listOf(notification) + it.notifications,
                lastPlacedOrder = order
            )
        }
        return order
    }

    fun markAllNotificationsRead() {
        _uiState.update { state ->
            state.copy(notifications = state.notifications.map { it.copy(isUnread = false) })
        }
    }


    fun setFoodFilter(filter: String) {
        _uiState.update { it.copy(foodFilter = filter) }
    }

    fun toggleSaveFood(id: String) {
        _uiState.update { state ->
            val next = if (id in state.savedFoodIds) state.savedFoodIds - id else state.savedFoodIds + id
            state.copy(savedFoodIds = next)
        }
    }

    fun addClothItem(
        title: String,
        category: String,
        season: String,
        priceTaka: Int,
        note: String,
        imageUri: String?
    ) {
        val palettes = listOf(
            EditorialPalette(0xFF4E6570, 0xFF9EB0B5, 0xFFE9DFD1, 0xFF24343B, "coast"),
            EditorialPalette(0xFF4C3A2E, 0xFF8C705B, 0xFFE2D3C2, 0xFF2A1F19, "knit"),
            EditorialPalette(0xFF7B5C41, 0xFFB89675, 0xFFEBDCCB, 0xFF322316, "tailor"),
            EditorialPalette(0xFF8C6239, 0xFFC79B68, 0xFFF2E2C9, 0xFF3E2613, "evening")
        )
        val item = LookItem(
            id = "cloth-${System.currentTimeMillis()}",
            title = title.trim(),
            category = category,
            season = season,
            date = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.US)),
            likes = "New arrival",
            stylingNote = note.ifBlank { "Freshly added to AmishGhar — available at ৳$priceTaka." },
            productIds = listOf("riviera-sunglasses"),
            palette = palettes[(_uiState.value.clothesList.size) % palettes.size],
            heightRatio = 1.18f,
            priceTaka = priceTaka,
            imageUri = imageUri?.takeIf { it.isNotBlank() }
        )
        _uiState.update {
            it.copy(
                clothesList = listOf(item) + it.clothesList,
                snackMessage = "Added \"${item.title}\" to Clothes (৳${item.priceTaka})"
            )
        }
    }

    fun addFoodItem(
        name: String,
        category: String,
        priceTaka: Int,
        prepInfo: String,
        description: String,
        imageUri: String?
    ) {
        val palettes = listOf(
            EditorialPalette(0xFF7B4A1E, 0xFFC4863A, 0xFFF2DCB8, 0xFF3E220C, "sun"),
            EditorialPalette(0xFF8C5A3C, 0xFFC89B7B, 0xFFF5E6D8, 0xFF3A2214, "bottle"),
            EditorialPalette(0xFF6B3F22, 0xFFB07241, 0xFFEAD0B0, 0xFF2D190C, "arch"),
            EditorialPalette(0xFFA66B1F, 0xFFE0A44B, 0xFFF9EAC8, 0xFF472A08, "market")
        )
        val item = FoodItem(
            id = "food-${System.currentTimeMillis()}",
            name = name.trim(),
            category = category,
            priceTaka = priceTaka,
            prepInfo = prepInfo.ifBlank { "Freshly made" },
            description = description.ifBlank { "Homemade Amish Food specialty from AmishGhar." },
            palette = palettes[(_uiState.value.foodList.size) % palettes.size],
            imageUri = imageUri?.takeIf { it.isNotBlank() }
        )
        _uiState.update {
            it.copy(
                foodList = listOf(item) + it.foodList,
                snackMessage = "Added \"${item.name}\" to Amish Food (৳${item.priceTaka})"
            )
        }
    }

    fun clearSnackMessage() {
        _uiState.update { it.copy(snackMessage = null) }
    }

    fun resetDemoData() {
        prefs.resetAll()
        _uiState.value = MaisieUiState(
            onboardingCompleted = true,
            isSignedIn = true,
            snackMessage = "Demo data reset"
        )
        prefs.onboardingCompleted = true
        prefs.isSignedIn = true
    }
}
