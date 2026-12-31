package com.maisie.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.outlined.Apps
import androidx.compose.material.icons.outlined.Checkroom
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.MailOutline
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Schedule
import androidx.compose.material.icons.outlined.Storefront
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.maisie.app.data.AppearanceMode
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun MeScreen(
    state: MaisieUiState,
    onOpenSaved: () -> Unit,
    onOpenOrders: () -> Unit,
    onOpenBag: () -> Unit,
    onOpenNotifications: () -> Unit,
    onSetAppearance: (AppearanceMode) -> Unit,
    onOpenBrandSettings: () -> Unit,
    onOpenNotificationSettings: () -> Unit,
    onOpenCurrency: () -> Unit,
    onToggleBiometric: () -> Unit,
    onToggleNewsletter: () -> Unit,
    onOpenWorkWithMe: () -> Unit,
    onOpenStaticInfo: (String) -> Unit,
    onResetDemo: () -> Unit,
    onSignOut: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val neonAmber = Color(0xFFE0A458)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 14.dp)
    ) {
        item {
            Spacer(modifier = Modifier.statusBarsPadding())
            Text("AMISHGHAR", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
            Spacer(modifier = Modifier.height(4.dp))
            Text("About", style = MaterialTheme.typography.displayMedium, color = tokens.textPrimary)
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Dark Editorial Hero Brand Card
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(tokens.modalRadius))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF1A130E), Color(0xFF332116), Color(0xFF1A130E))
                        )
                    )
                    .border(1.dp, neonAmber.copy(alpha = 0.45f), RoundedCornerShape(tokens.modalRadius))
                    .padding(22.dp)
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(50.dp)
                                .clip(CircleShape)
                                .background(neonAmber.copy(alpha = 0.16f))
                                .border(1.dp, neonAmber.copy(alpha = 0.55f), CircleShape)
                        ) {
                            Icon(Icons.Outlined.Storefront, null, tint = Color(0xFFFBF7F1), modifier = Modifier.size(24.dp))
                        }
                        Spacer(modifier = Modifier.width(14.dp))
                        Column {
                            MaisieScriptWordmark(text = "AmishGhar", color = Color(0xFFFBF7F1), fontSizeSp = 28f)
                            Text("Fashion & Amish Food · Dhaka", style = MaterialTheme.typography.bodySmall, color = neonAmber)
                        }
                    }
                    Spacer(modifier = Modifier.height(14.dp))
                    Text(
                        text = "Built on one simple promise: refined everyday clothing for men and women at honest flat-rate pricing starting at ৳100, paired with freshly made homestyle Amish Food.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color(0xFFE6D9C9)
                    )
                }
            }
            Spacer(modifier = Modifier.height(14.dp))
        }

        // Live Stats Bar
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                AboutStatTile("${state.clothesList.size}", "Clothes", Modifier.weight(1f))
                AboutStatTile("${state.foodList.size}", "Amish Food", Modifier.weight(1f))
                AboutStatTile("৳100", "Flat Drop", Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(18.dp))
        }

        // Two Pillars
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                PillarCard(
                    icon = Icons.Outlined.Checkroom,
                    title = "Clothes Studio",
                    body = "Men & Women seasonal edits at ৳100.",
                    modifier = Modifier.weight(1f)
                )
                PillarCard(
                    icon = Icons.Outlined.Restaurant,
                    title = "Amish Food",
                    body = "Fresh khichuri, singara, doi & lassi.",
                    modifier = Modifier.weight(1f)
                )
            }
            Spacer(modifier = Modifier.height(20.dp))
        }

        // Details
        item {
            Text("VISIT & CONTACT", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
            Spacer(modifier = Modifier.height(8.dp))
            SettingsGroupCard {
                AboutInfoRow(Icons.Outlined.Schedule, "Hours", "Open daily · 9:00 AM – 10:00 PM")
                HorizontalDivider(color = tokens.border)
                AboutInfoRow(Icons.Outlined.LocationOn, "Location", "Dhaka, Bangladesh")
                HorizontalDivider(color = tokens.border)
                AboutInfoRow(Icons.Outlined.MailOutline, "Email", "hello@amishghar.app")
                HorizontalDivider(color = tokens.border)
                AboutInfoRow(Icons.Outlined.Apps, "ShopSoftware", "")
            }
            Spacer(modifier = Modifier.height(20.dp))
        }

        // Appearance Switcher
        item {
            Text("APPEARANCE", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
            Spacer(modifier = Modifier.height(8.dp))
            Surface(shape = RoundedCornerShape(999.dp), color = tokens.surfaceAlt, modifier = Modifier.fillMaxWidth()) {
                Row(modifier = Modifier.padding(4.dp)) {
                    AppearanceMode.entries.forEach { mode ->
                        val selected = state.appearanceMode == mode
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(999.dp))
                                .background(if (selected) tokens.surface else Color.Transparent)
                                .clickable { onSetAppearance(mode) }
                                .padding(vertical = 10.dp)
                        ) {
                            Text(mode.label, style = MaterialTheme.typography.labelLarge, color = if (selected) tokens.textPrimary else tokens.textSecondary)
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(20.dp))
        }

        // Shop Links
        item {
            Text("SHOP SETTINGS", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
            Spacer(modifier = Modifier.height(8.dp))
            SettingsGroupCard {
                SettingsRow("Brand customizer", state.brandConfig.presetName, onOpenBrandSettings)
                HorizontalDivider(color = tokens.border)
                SettingsRow("Work with us", "", onOpenWorkWithMe)
                HorizontalDivider(color = tokens.border)
                SettingsRow("Privacy & Terms", "", { onOpenStaticInfo("privacy") })
                HorizontalDivider(color = tokens.border)
                Row(
                    modifier = Modifier.fillMaxWidth().clickable(onClick = onSignOut).padding(horizontal = 16.dp, vertical = 14.dp)
                ) {
                    Text("Sign out", style = MaterialTheme.typography.bodyLarge, color = tokens.badgeAlert)
                }
            }
            Spacer(modifier = Modifier.height(104.dp))
        }
    }
}

@Composable
private fun AboutStatTile(value: String, label: String, modifier: Modifier = Modifier) {
    val tokens = MaisieThemeAccess.tokens
    Surface(shape = RoundedCornerShape(tokens.cardRadius), color = tokens.surface, border = BorderStroke(1.dp, tokens.border), modifier = modifier) {
        Column(modifier = Modifier.padding(vertical = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(value, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold, color = tokens.textPrimary)
            Text(label, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
        }
    }
}

@Composable
private fun PillarCard(icon: ImageVector, title: String, body: String, modifier: Modifier = Modifier) {
    val tokens = MaisieThemeAccess.tokens
    Surface(shape = RoundedCornerShape(tokens.cardRadius), color = tokens.surface, border = BorderStroke(1.dp, tokens.border), modifier = modifier) {
        Column(modifier = Modifier.padding(14.dp)) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier.size(34.dp).clip(CircleShape).background(tokens.surfaceAlt)
            ) {
                Icon(icon, null, tint = tokens.primary, modifier = Modifier.size(18.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
            Spacer(modifier = Modifier.height(2.dp))
            Text(body, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
        }
    }
}

@Composable
private fun AboutInfoRow(icon: ImageVector, title: String, subtitle: String) {
    val tokens = MaisieThemeAccess.tokens
    Row(modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = tokens.secondary, modifier = Modifier.size(20.dp))
        Spacer(modifier = Modifier.width(12.dp))
        Column {
            Text(title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
            if (subtitle.isNotEmpty()) Text(subtitle, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
        }
    }
}

@Composable
fun SettingsGroupCard(content: @Composable () -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    Surface(shape = RoundedCornerShape(tokens.cardRadius), color = tokens.surface, border = BorderStroke(1.dp, tokens.border), modifier = Modifier.fillMaxWidth()) {
        Column { content() }
    }
}

@Composable
private fun SettingsRow(title: String, trailing: String, onClick: () -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    Row(
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick).padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(title, style = MaterialTheme.typography.bodyLarge, color = tokens.textPrimary, modifier = Modifier.weight(1f))
        if (trailing.isNotEmpty()) {
            Text(trailing, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
            Spacer(modifier = Modifier.width(4.dp))
        }
        Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = tokens.textSecondary, modifier = Modifier.size(18.dp))
    }
}
