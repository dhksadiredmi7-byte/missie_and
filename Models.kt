package com.maisie.app.data

import androidx.compose.runtime.Immutable

enum class AppLanguage(val label: String) {
    EN("EN"),
    BN("বাংলা")
}

enum class AppearanceMode(val label: String) {
    SYSTEM("System"),
    LIGHT("Light"),
    DARK("Dark")
}

enum class HeadingFontOption(val label: String, val fontName: String) {
    PLAYFAIR("Playfair", "Playfair Display"),
    FRAUNCES("Fraunces", "Fraunces"),
    JAKARTA("Jakarta", "Plus Jakarta Sans")
}

enum class BrandPreset(
    val label: String,
    val primaryHex: Long,
    val secondaryHex: Long,
    val tintHex: Long,
    val glowPercent: Int,
    val roundnessPt: Int,
    val headingFont: HeadingFontOption
) {
    ESPRESSO("Espresso", 0xFF2A1F19, 0xFFB07A45, 0xFF9C8A78, 15, 20, HeadingFontOption.PLAYFAIR),
    RIVIERA("Riviera", 0xFF1D3545, 0xFFC58C52, 0xFF7D9099, 18, 22, HeadingFontOption.FRAUNCES),
    TERRACOTTA("Terracotta", 0xFF5D2A1E, 0xFFD4845A, 0xFFA68678, 20, 18, HeadingFontOption.PLAYFAIR),
    OLIVE("Olive", 0xFF2C3524, 0xFFB59454, 0xFF8C9282, 12, 16, HeadingFontOption.JAKARTA),
    ROSE("Rosé", 0xFF4A2530, 0xFFC9878E, 0xFFA68D93, 16, 24, HeadingFontOption.FRAUNCES)
}

@Immutable
data class BrandConfig(
    val presetName: String = BrandPreset.ESPRESSO.label,
    val primaryHex: Long = 0xFF2A1F19,
    val secondaryHex: Long = 0xFFB07A45,
    val tintHex: Long = 0xFF9C8A78,
    val glowPercent: Int = 15,
    val roundnessPt: Int = 20,
    val headingFont: HeadingFontOption = HeadingFontOption.PLAYFAIR
) {
    fun changedCount(): Int {
        val default = BrandConfig()
        var count = 0
        if (primaryHex != default.primaryHex) count++
        if (secondaryHex != default.secondaryHex) count++
        if (tintHex != default.tintHex) count++
        if (glowPercent != default.glowPercent) count++
        if (roundnessPt != default.roundnessPt) count++
        if (headingFont != default.headingFont) count++
        return count
    }
}

enum class CurrencyOption(val code: String, val symbol: String, val rateFromUsd: Double, val label: String) {
    USD("USD", "$", 1.0, "US Dollar"),
    EUR("EUR", "€", 0.92, "Euro"),
    GBP("GBP", "£", 0.79, "British Pound"),
    AUD("AUD", "A$", 1.54, "Australian Dollar"),
    JPY("JPY", "¥", 155.0, "Japanese Yen")
}

@Immutable
data class EditorialPalette(
    val startHex: Long,
    val midHex: Long,
    val endHex: Long,
    val accentHex: Long,
    val motif: String
)

@Immutable
data class LookItem(
    val id: String,
    val title: String,
    val category: String,
    val season: String,
    val date: String,
    val likes: String,
    val stylingNote: String,
    val productIds: List<String>,
    val palette: EditorialPalette,
    val heightRatio: Float = 1.25f,
    val priceTaka: Int = 100,
    val imageUri: String? = null
)

@Immutable
data class FoodItem(
    val id: String,
    val name: String,
    val category: String,
    val priceTaka: Int,
    val prepInfo: String,
    val description: String,
    val palette: EditorialPalette,
    val imageUri: String? = null
)

@Immutable
data class TravelPost(
    val id: String,
    val title: String,
    val location: String,
    val date: String,
    val readTime: String,
    val excerpt: String,
    val bodyParagraphs: List<String>,
    val tips: List<String>,
    val palette: EditorialPalette
)

@Immutable
data class VlogItem(
    val id: String,
    val title: String,
    val subtitle: String,
    val duration: String,
    val views: String,
    val date: String,
    val isNewest: Boolean = false,
    val watchProgress: Float = 0f,
    val palette: EditorialPalette,
    val chapters: List<Pair<String, String>> = emptyList()
)

@Immutable
data class ProductItem(
    val id: String,
    val brand: String,
    val name: String,
    val category: String,
    val priceUsd: Double,
    val rating: Double,
    val reviewCount: Int,
    val isNew: Boolean = false,
    val colors: List<Pair<String, Long>> = emptyList(),
    val quote: String,
    val details: List<String>,
    val palette: EditorialPalette
)

@Immutable
data class CartLine(
    val productId: String,
    val colorName: String,
    val quantity: Int
)

enum class DeliveryMethod(val title: String, val subtitle: String, val priceUsd: Double) {
    STANDARD("Standard", "3–5 business days", 6.50),
    EXPRESS("Express", "1–2 business days", 14.00)
}

enum class PaymentMethod(val title: String, val subtitle: String) {
    APPLE_PAY("Apple Pay", "Ava's iPhone"),
    VISA("Visa •••• 4242", "Expires 08/29")
}

@Immutable
data class OrderRecord(
    val id: String,
    val date: String,
    val status: String,
    val itemsSummary: String,
    val totalUsd: Double,
    val itemCount: Int
)

@Immutable
data class AppNotification(
    val id: String,
    val title: String,
    val body: String,
    val timeAgo: String,
    val isUnread: Boolean,
    val routeHint: String
)

enum class ShopSort(val label: String) {
    FEATURED("Featured"),
    PRICE_LOW("Price: low to high"),
    PRICE_HIGH("Price: high to low"),
    TOP_RATED("Top rated")
}

@Immutable
data class OnboardingSlide(
    val eyebrow: String,
    val title: String,
    val body: String,
    val palette: EditorialPalette
)

@Immutable
data class UserProfile(
    val initials: String = "AM",
    val name: String = "Ava Morgan",
    val email: String = "ava@maisie.app",
    val addressLine: String = "1840 Fillmore St, San Francisco, CA 94115"
)
