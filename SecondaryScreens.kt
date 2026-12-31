package com.maisie.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.maisie.app.data.CurrencyOption
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.components.SaveHeartButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.theme.SuccessGreen
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
private fun SimpleTopBar(title: String, onBack: () -> Unit, trailing: @Composable (() -> Unit)? = null) {
    val tokens = MaisieThemeAccess.tokens
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .statusBarsPadding()
            .padding(horizontal = 20.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            GlassCircleButton(
                icon = Icons.AutoMirrored.Rounded.ArrowBack,
                contentDescription = "Back",
                onClick = onBack
            )
            Spacer(modifier = Modifier.width(12.dp))
            Text(title, style = MaterialTheme.typography.headlineMedium, color = tokens.textPrimary)
        }
        trailing?.invoke()
    }
}

@Composable
fun SavedScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onOpenLook: (String) -> Unit,
    onOpenPost: (String) -> Unit,
    onOpenProduct: (String) -> Unit,
    onToggleSaveLook: (String) -> Unit,
    onToggleSavePost: (String) -> Unit,
    onToggleSaveProduct: (String) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val looks = MaisieRepository.looks.filter { it.id in state.savedLookIds }
    val posts = MaisieRepository.travelPosts.filter { it.id in state.savedPostIds }
    val products = MaisieRepository.products.filter { it.id in state.savedProductIds }

    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar("Saved (${state.savedTotalCount})", onBack)
        LazyColumn(contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            if (products.isNotEmpty()) {
                item { Text("PRODUCTS", style = MaterialTheme.typography.labelSmall, color = tokens.secondary) }
                items(products, key = { "p-${it.id}" }) { p ->
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth().clickable { onOpenProduct(p.id) }
                    ) {
                        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp))) {
                                EditorialArtwork(p.palette, Modifier.fillMaxSize())
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(p.name, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                Text(state.formatPrice(p.priceUsd), style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                            }
                            SaveHeartButton(true, { onToggleSaveProduct(p.id) })
                        }
                    }
                }
            }
            if (looks.isNotEmpty()) {
                item {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("LOOKS", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                }
                items(looks, key = { "l-${it.id}" }) { l ->
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth().clickable { onOpenLook(l.id) }
                    ) {
                        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp))) {
                                EditorialArtwork(l.palette, Modifier.fillMaxSize())
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(l.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                Text("${l.category} · ${l.season}", style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                            }
                            SaveHeartButton(true, { onToggleSaveLook(l.id) })
                        }
                    }
                }
            }
            if (posts.isNotEmpty()) {
                item {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("JOURNAL", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                }
                items(posts, key = { "j-${it.id}" }) { post ->
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth().clickable { onOpenPost(post.id) }
                    ) {
                        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(modifier = Modifier.size(56.dp).clip(RoundedCornerShape(10.dp))) {
                                EditorialArtwork(post.palette, Modifier.fillMaxSize())
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(post.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                Text(post.location, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                            }
                            SaveHeartButton(true, { onToggleSavePost(post.id) })
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun OrdersScreen(state: MaisieUiState, onBack: () -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar("Orders", onBack)
        LazyColumn(contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(state.orders, key = { it.id }) { order ->
                Surface(
                    shape = RoundedCornerShape(tokens.cardRadius),
                    color = tokens.surface,
                    border = BorderStroke(1.dp, tokens.border),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(order.id, style = MaterialTheme.typography.titleMedium, color = tokens.textPrimary)
                            Text(order.status, style = MaterialTheme.typography.labelMedium, color = tokens.secondary)
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(order.date, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(order.itemsSummary, style = MaterialTheme.typography.bodyMedium, color = tokens.textPrimary)
                        HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp), color = tokens.border)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text("${order.itemCount} items", style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                            Text(state.formatPrice(order.totalUsd), style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun NotificationsScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onMarkAllRead: () -> Unit,
    onOpenRouteHint: (String) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar(
            title = "Notifications",
            onBack = onBack,
            trailing = {
                if (state.unreadNotificationsCount > 0) {
                    TextButton(onClick = onMarkAllRead) {
                        Text("Mark all read", color = tokens.secondary, style = MaterialTheme.typography.labelMedium)
                    }
                }
            }
        )
        LazyColumn(contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(state.notifications, key = { it.id }) { n ->
                Surface(
                    shape = RoundedCornerShape(tokens.cardRadius),
                    color = tokens.surface,
                    border = BorderStroke(1.dp, if (n.isUnread) tokens.secondary.copy(alpha = 0.5f) else tokens.border),
                    modifier = Modifier.fillMaxWidth().clickable { onOpenRouteHint(n.routeHint) }
                ) {
                    Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.Top) {
                        if (n.isUnread) {
                            Box(
                                modifier = Modifier
                                    .padding(top = 6.dp, end = 10.dp)
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(tokens.badgeAlert)
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(n.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                Text(n.timeAgo, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(n.body, style = MaterialTheme.typography.bodyMedium, color = tokens.textSecondary)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun NotificationSettingsScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onToggle: (vlogs: Boolean?, restocks: Boolean?, orders: Boolean?) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar("Notification settings", onBack)
        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) {
            SettingsGroupCard {
                ToggleRow("New vlogs & posts", "Get notified when a new film drops", state.pushVlogs) {
                    onToggle(it, null, null)
                }
                HorizontalDivider(color = tokens.border)
                ToggleRow("Restocks & launches", "Back-in-stock alerts for saved items", state.pushRestocks) {
                    onToggle(null, it, null)
                }
                HorizontalDivider(color = tokens.border)
                ToggleRow("Order updates", "Shipping and delivery confirmations", state.pushOrders) {
                    onToggle(null, null, it)
                }
            }
        }
    }
}

@Composable
private fun ToggleRow(title: String, subtitle: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    Row(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, color = tokens.textPrimary)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
        }
        Switch(
            checked = checked,
            onCheckedChange = onChange,
            colors = SwitchDefaults.colors(checkedTrackColor = tokens.primary)
        )
    }
}

@Composable
fun CurrencyScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onSelectCurrency: (CurrencyOption) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar("Currency & region", onBack)
        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) {
            SettingsGroupCard {
                CurrencyOption.entries.forEachIndexed { idx, cur ->
                    val selected = state.currency == cur
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onSelectCurrency(cur) }
                            .padding(horizontal = 16.dp, vertical = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${cur.code} (${cur.symbol})", style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                            Text(cur.label, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                        }
                        if (selected) {
                            Icon(Icons.Rounded.Check, contentDescription = null, tint = tokens.secondary)
                        }
                    }
                    if (idx < CurrencyOption.entries.lastIndex) {
                        HorizontalDivider(color = tokens.border)
                    }
                }
            }
        }
    }
}

@Composable
fun WorkWithMeScreen(onBack: () -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var submitted by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background)
            .navigationBarsPadding()
    ) {
        SimpleTopBar("Work with me", onBack)
        Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) {
            if (submitted) {
                Surface(
                    shape = RoundedCornerShape(tokens.cardRadius),
                    color = tokens.surface,
                    border = BorderStroke(1.dp, tokens.border),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(Icons.Rounded.CheckCircle, null, tint = SuccessGreen, modifier = Modifier.size(40.dp))
                        Spacer(modifier = Modifier.height(10.dp))
                        Text("Note received!", style = MaterialTheme.typography.headlineSmall, color = tokens.textPrimary)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            "Thanks for reaching out. Maisie's studio will reply within 2–3 business days (demo mode).",
                            style = MaterialTheme.typography.bodyMedium,
                            color = tokens.textSecondary
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        PillPrimaryButton("Done", onBack)
                    }
                }
            } else {
                Text(
                    "Brand partnerships, editorial shoots, and slow-travel collaborations.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
                Spacer(modifier = Modifier.height(16.dp))
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Name / Brand") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Email") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = message,
                    onValueChange = { message = it },
                    label = { Text("Tell me about your project") },
                    minLines = 4,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(modifier = Modifier.height(18.dp))
                PillPrimaryButton(
                    text = "Send inquiry",
                    enabled = name.isNotBlank() && email.contains("@"),
                    onClick = { submitted = true },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
fun StaticInfoScreen(kind: String, onBack: () -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    val (title, body) = when (kind) {
        "terms" -> "Terms of Use" to "This native Android demo showcases the Maisie fashion, lifestyle, and travel experience. All orders, newsletter subscriptions, and payments run locally in demo mode with no real charges."
        "contact" -> "Contact" to "Studio inquiries: hello@maisie.app\nPartnerships: press@maisie.app\nLocation: San Francisco & Paris"
        else -> "Privacy Policy" to "Your preferences, saved items, appearance mode, and custom brand settings stay strictly on your device using local storage. No external analytics or tracking services are used."
    }

    Column(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        SimpleTopBar(title, onBack)
        Surface(
            shape = RoundedCornerShape(tokens.cardRadius),
            color = tokens.surface,
            border = BorderStroke(1.dp, tokens.border),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 8.dp)
        ) {
            Text(
                text = body.replace("\\n", "\n"),
                style = MaterialTheme.typography.bodyLarge,
                color = tokens.textPrimary,
                modifier = Modifier.padding(20.dp)
            )
        }
    }
}
