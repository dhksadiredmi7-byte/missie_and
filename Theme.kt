package com.maisie.app.ui.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import com.maisie.app.data.BrandConfig

@Immutable
data class MaisieTokens(
    val isDark: Boolean,
    val primary: Color,
    val onPrimary: Color,
    val secondary: Color,
    val tint: Color,
    val background: Color,
    val surface: Color,
    val surfaceAlt: Color,
    val border: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val badgeAlert: Color,
    val cardRadius: Dp,
    val modalRadius: Dp,
    val glowAlpha: Float
)

val LocalMaisieTokens = staticCompositionLocalOf {
    MaisieTokens(
        isDark = false,
        primary = EspressoPrimary,
        onPrimary = Color(0xFFFBF7F1),
        secondary = BronzeSecondary,
        tint = TaupeTint,
        background = LightBackground,
        surface = LightSurface,
        surfaceAlt = LightSurfaceAlt,
        border = LightBorder,
        textPrimary = LightTextPrimary,
        textSecondary = LightTextSecondary,
        badgeAlert = LightBadgeAlert,
        cardRadius = 16.dp,
        modalRadius = 22.dp,
        glowAlpha = 0.15f
    )
}

object MaisieThemeAccess {
    val tokens: MaisieTokens
        @Composable get() = LocalMaisieTokens.current
}

@Composable
fun MaisieTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    brandConfig: BrandConfig = BrandConfig(),
    content: @Composable () -> Unit
) {
    val brandPrimary = Color(brandConfig.primaryHex)
    val brandSecondary = Color(brandConfig.secondaryHex)
    val brandTint = Color(brandConfig.tintHex)
    val effectivePrimary = if (darkTheme) {
        if (brandPrimary.luminance() < 0.2f) Color(0xFFF1E6D8) else brandPrimary
    } else {
        brandPrimary
    }
    val onPrimary = if (effectivePrimary.luminance() > 0.45f) Color(0xFF1E1611) else Color(0xFFFBF7F1)

    val tokens = MaisieTokens(
        isDark = darkTheme,
        primary = effectivePrimary,
        onPrimary = onPrimary,
        secondary = brandSecondary,
        tint = brandTint,
        background = if (darkTheme) DarkBackground else LightBackground,
        surface = if (darkTheme) DarkSurface else LightSurface,
        surfaceAlt = if (darkTheme) DarkSurfaceAlt else LightSurfaceAlt,
        border = if (darkTheme) DarkBorder else LightBorder,
        textPrimary = if (darkTheme) DarkTextPrimary else LightTextPrimary,
        textSecondary = if (darkTheme) DarkTextSecondary else LightTextSecondary,
        badgeAlert = if (darkTheme) DarkBadgeAlert else LightBadgeAlert,
        cardRadius = (brandConfig.roundnessPt * 0.8f).coerceIn(8f, 24f).dp,
        modalRadius = (brandConfig.roundnessPt * 1.1f).coerceIn(14f, 28f).dp,
        glowAlpha = (brandConfig.glowPercent / 100f).coerceIn(0f, 0.4f)
    )

    val colorScheme = if (darkTheme) {
        darkColorScheme(
            primary = tokens.primary,
            onPrimary = tokens.onPrimary,
            secondary = tokens.secondary,
            onSecondary = Color(0xFF1E1611),
            tertiary = tokens.tint,
            background = tokens.background,
            onBackground = tokens.textPrimary,
            surface = tokens.surface,
            onSurface = tokens.textPrimary,
            surfaceVariant = tokens.surfaceAlt,
            onSurfaceVariant = tokens.textSecondary,
            outline = tokens.border,
            error = tokens.badgeAlert
        )
    } else {
        lightColorScheme(
            primary = tokens.primary,
            onPrimary = tokens.onPrimary,
            secondary = tokens.secondary,
            onSecondary = Color(0xFFFBF7F1),
            tertiary = tokens.tint,
            background = tokens.background,
            onBackground = tokens.textPrimary,
            surface = tokens.surface,
            onSurface = tokens.textPrimary,
            surfaceVariant = tokens.surfaceAlt,
            onSurfaceVariant = tokens.textSecondary,
            outline = tokens.border,
            error = tokens.badgeAlert
        )
    }

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window
            if (window != null) {
                window.statusBarColor = Color.Transparent.toArgb()
                window.navigationBarColor = Color.Transparent.toArgb()
                val controller = WindowCompat.getInsetsController(window, view)
                controller.isAppearanceLightStatusBars = !darkTheme
                controller.isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }

    CompositionLocalProvider(LocalMaisieTokens provides tokens) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = buildMaisieTypography(brandConfig.headingFont),
            shapes = buildMaisieShapes(brandConfig.roundnessPt),
            content = content
        )
    }
}
