package com.maisie.app.data

import android.content.Context

class MaisiePreferences(context: Context) {
    private val prefs = context.getSharedPreferences("maisie_prefs", Context.MODE_PRIVATE)

    var onboardingCompleted: Boolean
        get() = prefs.getBoolean("onboarding_done", false)
        set(value) = prefs.edit().putBoolean("onboarding_done", value).apply()

    var isSignedIn: Boolean
        get() = prefs.getBoolean("signed_in", false)
        set(value) = prefs.edit().putBoolean("signed_in", value).apply()

    var appearanceMode: AppearanceMode
        get() {
            val raw = prefs.getString("appearance", AppearanceMode.LIGHT.name)
            return runCatching { AppearanceMode.valueOf(raw ?: AppearanceMode.LIGHT.name) }
                .getOrDefault(AppearanceMode.LIGHT)
        }
        set(value) = prefs.edit().putString("appearance", value.name).apply()

    var currency: CurrencyOption
        get() {
            val raw = prefs.getString("currency", CurrencyOption.USD.name)
            return runCatching { CurrencyOption.valueOf(raw ?: CurrencyOption.USD.name) }
                .getOrDefault(CurrencyOption.USD)
        }
        set(value) = prefs.edit().putString("currency", value.name).apply()

    var newsletterSubscribed: Boolean
        get() = prefs.getBoolean("newsletter", false)
        set(value) = prefs.edit().putBoolean("newsletter", value).apply()

    var biometricEnabled: Boolean
        get() = prefs.getBoolean("biometric", false)
        set(value) = prefs.edit().putBoolean("biometric", value).apply()

    var pushVlogs: Boolean
        get() = prefs.getBoolean("push_vlogs", true)
        set(value) = prefs.edit().putBoolean("push_vlogs", value).apply()

    var pushRestocks: Boolean
        get() = prefs.getBoolean("push_restocks", true)
        set(value) = prefs.edit().putBoolean("push_restocks", value).apply()

    var pushOrders: Boolean
        get() = prefs.getBoolean("push_orders", true)
        set(value) = prefs.edit().putBoolean("push_orders", value).apply()

    fun saveBrandConfig(config: BrandConfig) {
        prefs.edit()
            .putString("brand_preset", config.presetName)
            .putLong("brand_primary", config.primaryHex)
            .putLong("brand_secondary", config.secondaryHex)
            .putLong("brand_tint", config.tintHex)
            .putInt("brand_glow", config.glowPercent)
            .putInt("brand_roundness", config.roundnessPt)
            .putString("brand_font", config.headingFont.name)
            .apply()
    }

    fun loadBrandConfig(): BrandConfig {
        val default = BrandConfig()
        val fontName = prefs.getString("brand_font", default.headingFont.name)
        val font = runCatching { HeadingFontOption.valueOf(fontName ?: default.headingFont.name) }
            .getOrDefault(default.headingFont)
        return BrandConfig(
            presetName = prefs.getString("brand_preset", default.presetName) ?: default.presetName,
            primaryHex = prefs.getLong("brand_primary", default.primaryHex),
            secondaryHex = prefs.getLong("brand_secondary", default.secondaryHex),
            tintHex = prefs.getLong("brand_tint", default.tintHex),
            glowPercent = prefs.getInt("brand_glow", default.glowPercent),
            roundnessPt = prefs.getInt("brand_roundness", default.roundnessPt),
            headingFont = font
        )
    }

    fun resetAll() {
        prefs.edit().clear().apply()
    }
}
