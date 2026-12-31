package com.maisie.app.ui.screens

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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.LookItem
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.FilterChipRow
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.components.SaveHeartButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun LooksScreen(
    state: MaisieUiState,
    onSelectFilter: (String) -> Unit,
    onToggleSave: (String) -> Unit,
    onOpenLook: (String) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val filters = listOf("All", "Men", "Women", "Everyday", "Travel", "Evening", "Work")
    val filtered = if (state.lookFilter == "All") {
        state.clothesList
    } else {
        state.clothesList.filter { it.category.equals(state.lookFilter, ignoreCase = true) }
    }
    val leftCol = filtered.filterIndexed { i, _ -> i % 2 == 0 }
    val rightCol = filtered.filterIndexed { i, _ -> i % 2 == 1 }

    val glowMotion = rememberInfiniteTransition(label = "looks_glow")
    val glowAlpha by glowMotion.animateFloat(
        initialValue = 0.25f,
        targetValue = 0.78f,
        animationSpec = infiniteRepeatable(
            animation = tween(1700, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "looks_glow_alpha"
    )
    val neonAmber = Color(0xFFE0A458)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(bottom = 112.dp)
    ) {
        item {
            Column(
                modifier = Modifier
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp)
            ) {
                Text("AMISHGHAR CLOTHES", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                Spacer(modifier = Modifier.height(4.dp))
                Text("Looks", style = MaterialTheme.typography.displayMedium, color = tokens.textPrimary)
                Spacer(modifier = Modifier.height(2.dp))
                Text("${filtered.size} outfits, every piece to shop", style = MaterialTheme.typography.bodyMedium, color = tokens.textSecondary)
                Spacer(modifier = Modifier.height(14.dp))

                // Sleek editorial animated ৳100 showcase card
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .shadow(14.dp, RoundedCornerShape(tokens.modalRadius), spotColor = neonAmber.copy(alpha = glowAlpha))
                        .clip(RoundedCornerShape(tokens.modalRadius))
                        .background(
                            Brush.horizontalGradient(
                                colors = listOf(Color(0xFF1A130E), Color(0xFF3B2415), Color(0xFF1A130E))
                            )
                        )
                        .border(1.2.dp, neonAmber.copy(alpha = glowAlpha), RoundedCornerShape(tokens.modalRadius))
                        .padding(horizontal = 20.dp, vertical = 18.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("CURATED DROP", style = MaterialTheme.typography.labelSmall, color = neonAmber)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                "Every look. Flat rate.",
                                style = MaterialTheme.typography.headlineSmall,
                                color = Color(0xFFFBF7F1)
                            )
                            Text(
                                "Men & Women essentials.",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFFD6C7B2)
                            )
                        }
                        Text(
                            text = "৳100",
                            style = MaterialTheme.typography.displayMedium,
                            color = neonAmber
                        )
                    }
                }
            }
        }

        item {
            FilterChipRow(items = filters, selected = state.lookFilter, onSelect = onSelectFilter, modifier = Modifier.padding(vertical = 8.dp))
            Spacer(modifier = Modifier.height(8.dp))
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    leftCol.forEach { look ->
                        LookMasonryCard(look, look.id in state.savedLookIds, { onToggleSave(look.id) }, { onOpenLook(look.id) })
                    }
                }
                Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    rightCol.forEach { look ->
                        LookMasonryCard(look, look.id in state.savedLookIds, { onToggleSave(look.id) }, { onOpenLook(look.id) })
                    }
                }
            }
        }
    }
}

@Composable
private fun LookMasonryCard(
    look: LookItem,
    isSaved: Boolean,
    onToggleSave: () -> Unit,
    onClick: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val imageHeight = (165 * look.heightRatio).dp
    Surface(
        shape = RoundedCornerShape(tokens.cardRadius),
        color = tokens.surface,
        border = BorderStroke(1.dp, tokens.border),
        modifier = Modifier.fillMaxWidth().clickable(onClick = onClick)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(imageHeight)
                    .clip(RoundedCornerShape(topStart = tokens.cardRadius, topEnd = tokens.cardRadius))
            ) {
                if (!look.imageUri.isNullOrBlank()) {
                    SubcomposeAsyncImage(
                        model = look.imageUri,
                        contentDescription = look.title,
                        contentScale = ContentScale.Crop,
                        error = { EditorialArtwork(palette = look.palette, modifier = Modifier.fillMaxSize()) },
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    EditorialArtwork(palette = look.palette, modifier = Modifier.fillMaxSize())
                }
                PhotoPillBadge("৳${look.priceTaka}", Modifier.align(Alignment.TopStart).padding(10.dp))
                SaveHeartButton(isSaved, onToggleSave, Modifier.align(Alignment.TopEnd).padding(10.dp))
            }
            Column(modifier = Modifier.padding(12.dp)) {
                Text(look.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                Spacer(modifier = Modifier.height(2.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("${look.category} · ${look.season}", style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                    Text("৳${look.priceTaka}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = tokens.secondary)
                }
            }
        }
    }
}
