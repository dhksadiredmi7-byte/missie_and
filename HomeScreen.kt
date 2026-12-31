package com.maisie.app.ui.screens

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.outlined.AddCircleOutline
import androidx.compose.material.icons.outlined.Checkroom
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Storefront
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.EditorialPalette
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.components.SectionHeader
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState
import kotlinx.coroutines.delay

private data class HomeHeroSlide(
    val badge: String,
    val title: String,
    val subtitle: String,
    val imageUrl: String,
    val palette: EditorialPalette
)

private val homeHeroSlides = listOf(
    HomeHeroSlide(
        badge = "CLOTHES · ৳100",
        title = "Everyday Style at ৳100",
        subtitle = "Curated clothes for Men & Women.",
        imageUrl = "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=80",
        palette = EditorialPalette(0xFF4A372B, 0xFF8C6B54, 0xFFC7AD93, 0xFFE8D5BF, "trench")
    ),
    HomeHeroSlide(
        badge = "MEN & WOMEN",
        title = "Fresh Fits Weekly",
        subtitle = "Tailored shirts, dresses & effortless daily looks.",
        imageUrl = "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80",
        palette = EditorialPalette(0xFF232B33, 0xFF4F5D6B, 0xFFB8C0C7, 0xFFF4EDE4, "tailor")
    ),
    HomeHeroSlide(
        badge = "AMISH FOOD",
        title = "Homestyle Amish Food",
        subtitle = "Warm khichuri, singara, mishti doi & chilled lassi.",
        imageUrl = "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80",
        palette = EditorialPalette(0xFF7B4A1E, 0xFFC4863A, 0xFFF2DCB8, 0xFF3E220C, "sun")
    )
)

@Composable
fun HomeScreen(
    state: MaisieUiState,
    onOpenNotifications: () -> Unit,
    onOpenLooks: () -> Unit,
    onOpenJournalTravel: () -> Unit,
    onOpenJournalVlogs: () -> Unit,
    onOpenBeautyFavs: () -> Unit,
    onOpenWorkWithMe: () -> Unit,
    onOpenVlog: (String) -> Unit,
    onOpenProduct: (String) -> Unit,
    onOpenShop: () -> Unit,
    onAddToBag: (String) -> Unit,
    onToggleNewsletter: () -> Unit,
    onOpenStaticInfo: (String) -> Unit,
    onToggleLanguage: () -> Unit = {}
) {
    val tokens = MaisieThemeAccess.tokens
    var activeSlide by remember { mutableIntStateOf(0) }

    LaunchedEffect(Unit) {
        while (true) {
            delay(3600)
            activeSlide = (activeSlide + 1) % homeHeroSlides.size
        }
    }

    val motion = rememberInfiniteTransition(label = "home_motion")
    val imageScale by motion.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.12f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 5200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "ken_burns_scale"
    )
    val glowAlpha by motion.animateFloat(
        initialValue = 0.28f,
        targetValue = 0.78f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "home_neon_glow"
    )
    val titleFloat by motion.animateFloat(
        initialValue = -2f,
        targetValue = 2f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "brand_float"
    )

    val neonAmber = Color(0xFFE0A458)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(bottom = 112.dp)
    ) {
        // Animated AmishGhar Header
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "CLOTHES · MEN · WOMEN · AMISH FOOD",
                            style = MaterialTheme.typography.labelSmall,
                            color = tokens.secondary
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = if (state.language.name == "BN") "আমিশঘর" else "AmishGhar",
                            style = MaterialTheme.typography.headlineLarge.copy(
                                brush = Brush.linearGradient(
                                    colors = listOf(tokens.textPrimary, neonAmber, tokens.textPrimary)
                                )
                            ),
                            modifier = Modifier.graphicsLayer {
                                translationY = titleFloat
                            }
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = if (state.language.name == "BN") "পোশাক ও ঘরোয়া আমিশ ফুডের বিশ্বস্ত দোকান" else "Curated clothing & homestyle Amish Food shop",
                            style = MaterialTheme.typography.bodyMedium,
                            color = tokens.textSecondary
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = tokens.surface,
                            border = BorderStroke(1.dp, neonAmber.copy(alpha = 0.55f)),
                            modifier = Modifier.clickable(onClick = onToggleLanguage)
                        ) {
                            Text(
                                text = if (state.language.name == "BN") "EN" else "বাংলা",
                                style = MaterialTheme.typography.labelMedium,
                                color = tokens.textPrimary,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                            )
                        }
                        GlassCircleButton(
                            icon = Icons.Outlined.Notifications,
                            contentDescription = "Notifications",
                            onClick = onOpenNotifications,
                            badgeCount = state.unreadNotificationsCount,
                            size = 44.dp
                        )
                    }
                }
            }
        }

        // Catchy Animated ৳100 Taka Advertise Card with Subtle Neon Glow
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 6.dp)
                    .shadow(
                        elevation = 14.dp,
                        shape = RoundedCornerShape(tokens.modalRadius),
                        ambientColor = neonAmber.copy(alpha = glowAlpha),
                        spotColor = neonAmber.copy(alpha = glowAlpha)
                    )
                    .clip(RoundedCornerShape(tokens.modalRadius))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF1D1510), Color(0xFF3A2416), Color(0xFF1D1510))
                        )
                    )
                    .border(
                        width = 1.2.dp,
                        color = neonAmber.copy(alpha = glowAlpha),
                        shape = RoundedCornerShape(tokens.modalRadius)
                    )
                    .clickable(onClick = onOpenLooks)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 20.dp, vertical = 18.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "LIMITED DROP · FLAT RATE",
                            style = MaterialTheme.typography.labelSmall,
                            color = neonAmber
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = if (state.language.name == "BN") "১০০ টাকায় স্টাইল" else "Style for ৳100",
                            style = MaterialTheme.typography.headlineMedium,
                            color = Color(0xFFFBF7F1)
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = if (state.language.name == "BN") "ছেলে ও মেয়েদের বাছাইকৃত পোশাক।" else "Hand-picked Men & Women pieces.",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFFD9CBB8)
                        )
                    }
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(56.dp)
                            .clip(CircleShape)
                            .background(neonAmber.copy(alpha = 0.16f))
                            .border(1.dp, neonAmber.copy(alpha = glowAlpha), CircleShape)
                    ) {
                        Text(
                            text = "৳100",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFFBF7F1)
                        )
                    }
                }
            }
        }

        // Animated Ken Burns Hero Showcase
        item {
            Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 14.dp)) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(238.dp)
                        .clip(RoundedCornerShape(tokens.modalRadius))
                        .clickable {
                            if (activeSlide == 2) onOpenJournalTravel() else onOpenLooks()
                        }
                ) {
                    Crossfade(
                        targetState = activeSlide,
                        animationSpec = tween(900),
                        label = "home_hero_crossfade"
                    ) { index ->
                        val slide = homeHeroSlides[index]
                        Box(modifier = Modifier.fillMaxSize()) {
                            SubcomposeAsyncImage(
                                model = slide.imageUrl,
                                contentDescription = slide.title,
                                contentScale = ContentScale.Crop,
                                loading = {
                                    EditorialArtwork(palette = slide.palette, darkBottomScrim = true, modifier = Modifier.fillMaxSize())
                                },
                                error = {
                                    EditorialArtwork(palette = slide.palette, darkBottomScrim = true, modifier = Modifier.fillMaxSize())
                                },
                                modifier = Modifier
                                    .fillMaxSize()
                                    .graphicsLayer {
                                        scaleX = imageScale
                                        scaleY = imageScale
                                    }
                            )
                            Box(modifier = Modifier.fillMaxSize().background(Color(0x451A120D)))
                            PhotoPillBadge(
                                text = slide.badge,
                                modifier = Modifier.align(Alignment.TopStart).padding(14.dp)
                            )
                            Column(
                                modifier = Modifier.align(Alignment.BottomStart).padding(18.dp)
                            ) {
                                Text(slide.title, style = MaterialTheme.typography.headlineMedium, color = Color(0xFFFBF7F1))
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(slide.subtitle, style = MaterialTheme.typography.bodySmall, color = Color(0xE8FBF7F1))
                            }
                        }
                    }

                    Row(
                        modifier = Modifier.align(Alignment.BottomEnd).padding(18.dp),
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        homeHeroSlides.forEachIndexed { idx, _ ->
                            Box(
                                modifier = Modifier
                                    .width(if (idx == activeSlide) 18.dp else 6.dp)
                                    .height(6.dp)
                                    .clip(CircleShape)
                                    .background(if (idx == activeSlide) neonAmber else Color(0x66FBF7F1))
                                    .clickable { activeSlide = idx }
                            )
                        }
                    }
                }
            }
        }

        // 2x2 Quick Links (Original clean professional icon style)
        item {
            Column(
                modifier = Modifier.padding(horizontal = 20.dp, vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    QuickLinkCard("Clothes · ৳100", "${state.clothesList.size} outfits", Icons.Outlined.Checkroom, onOpenLooks, Modifier.weight(1f))
                    QuickLinkCard("Amish Food", "${state.foodList.size} fresh dishes", Icons.Outlined.Restaurant, onOpenJournalTravel, Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    QuickLinkCard("Add Items", "Clothes & food", Icons.Outlined.AddCircleOutline, onOpenShop, Modifier.weight(1f))
                    QuickLinkCard("About Shop", "AmishGhar info", Icons.Outlined.Storefront, onOpenWorkWithMe, Modifier.weight(1f))
                }
            }
        }

        // Fresh Daily — Clothes Carousel
        item {
            Column(modifier = Modifier.padding(top = 20.dp, bottom = 8.dp)) {
                SectionHeader(
                    eyebrow = "NEW IN · ৳100",
                    title = "Fresh Daily Clothes",
                    actionLabel = "See all",
                    onAction = onOpenLooks,
                    modifier = Modifier.padding(horizontal = 20.dp)
                )
                Spacer(modifier = Modifier.height(12.dp))
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 20.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(state.clothesList.take(5), key = { it.id }) { cloth ->
                        Surface(
                            shape = RoundedCornerShape(tokens.cardRadius),
                            color = tokens.surface,
                            border = BorderStroke(1.dp, tokens.border),
                            modifier = Modifier.width(156.dp).clickable(onClick = onOpenLooks)
                        ) {
                            Column {
                                Box(modifier = Modifier.fillMaxWidth().height(128.dp)) {
                                    if (!cloth.imageUri.isNullOrBlank()) {
                                        SubcomposeAsyncImage(
                                            model = cloth.imageUri,
                                            contentDescription = cloth.title,
                                            contentScale = ContentScale.Crop,
                                            error = { EditorialArtwork(cloth.palette, modifier = Modifier.fillMaxSize()) },
                                            modifier = Modifier.fillMaxSize().graphicsLayer {
                                                scaleX = imageScale * 0.98f
                                                scaleY = imageScale * 0.98f
                                            }
                                        )
                                    } else {
                                        EditorialArtwork(cloth.palette, modifier = Modifier.fillMaxSize())
                                    }
                                    PhotoPillBadge("৳${cloth.priceTaka}", Modifier.align(Alignment.TopStart).padding(8.dp))
                                }
                                Column(modifier = Modifier.padding(11.dp)) {
                                    Text(cloth.category.uppercase(), style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                                    Text(cloth.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Fresh Daily — Amish Food Carousel
        item {
            Column(modifier = Modifier.padding(top = 18.dp, bottom = 14.dp)) {
                SectionHeader(
                    eyebrow = "FRESH DAILY",
                    title = "Amish Food Picks",
                    actionLabel = "See all",
                    onAction = onOpenJournalTravel,
                    modifier = Modifier.padding(horizontal = 20.dp)
                )
                Spacer(modifier = Modifier.height(12.dp))
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 20.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(state.foodList.take(5), key = { it.id }) { food ->
                        Surface(
                            shape = RoundedCornerShape(tokens.cardRadius),
                            color = tokens.surface,
                            border = BorderStroke(1.dp, tokens.border),
                            modifier = Modifier.width(156.dp).clickable(onClick = onOpenJournalTravel)
                        ) {
                            Column {
                                Box(modifier = Modifier.fillMaxWidth().height(118.dp)) {
                                    if (!food.imageUri.isNullOrBlank()) {
                                        SubcomposeAsyncImage(
                                            model = food.imageUri,
                                            contentDescription = food.name,
                                            contentScale = ContentScale.Crop,
                                            error = { EditorialArtwork(food.palette, modifier = Modifier.fillMaxSize()) },
                                            modifier = Modifier.fillMaxSize().graphicsLayer {
                                                scaleX = imageScale * 0.98f
                                                scaleY = imageScale * 0.98f
                                            }
                                        )
                                    } else {
                                        EditorialArtwork(food.palette, modifier = Modifier.fillMaxSize())
                                    }
                                    PhotoPillBadge("৳${food.priceTaka}", Modifier.align(Alignment.TopStart).padding(8.dp))
                                }
                                Column(modifier = Modifier.padding(11.dp)) {
                                    Text(food.category.uppercase(), style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                                    Text(food.name, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Newsletter Card
        item {
            Surface(
                shape = RoundedCornerShape(tokens.modalRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 8.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Text("SHOP UPDATES", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Join AmishGhar updates", style = MaterialTheme.typography.headlineMedium, color = tokens.textPrimary)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Alerts on ৳100 clothing drops and daily Amish Food specials.", style = MaterialTheme.typography.bodyMedium, color = tokens.textSecondary)
                    Spacer(modifier = Modifier.height(14.dp))
                    PillPrimaryButton(
                        text = if (state.newsletterSubscribed) "Subscribed ✓" else "Subscribe",
                        trailingIcon = Icons.AutoMirrored.Rounded.ArrowForward,
                        onClick = onToggleNewsletter,
                        height = 46.dp
                    )
                }
            }
        }

        item {
            Column(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                MaisieScriptWordmark(text = if (state.language.name == "BN") "আমিশঘর" else "AmishGhar", color = tokens.textPrimary, fontSizeSp = 26f)
                Spacer(modifier = Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                    listOf("Privacy" to "privacy", "Terms" to "terms", "Contact" to "contact").forEach { (label, key) ->
                        Text(label, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary, modifier = Modifier.clickable { onOpenStaticInfo(key) })
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                Text("© 2026 AmishGhar. All rights reserved.", style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary.copy(alpha = 0.7f), fontSize = 11.sp)
            }
        }
    }
}

@Composable
private fun QuickLinkCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = MaisieThemeAccess.tokens
    Surface(
        shape = RoundedCornerShape(tokens.cardRadius),
        color = tokens.surface,
        border = BorderStroke(1.dp, tokens.border),
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier.size(36.dp).clip(CircleShape).background(tokens.surfaceAlt)
            ) {
                Icon(icon, contentDescription = null, tint = tokens.primary, modifier = Modifier.size(18.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, color = tokens.textPrimary)
            Text(subtitle, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
        }
    }
}
