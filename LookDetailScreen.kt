package com.maisie.app.ui.screens

import android.content.Intent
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
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Share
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun LookDetailScreen(
    lookId: String,
    state: MaisieUiState,
    onBack: () -> Unit,
    onToggleSave: () -> Unit,
    onOpenProduct: (String) -> Unit,
    onAddToBag: (String) -> Unit,
    onShare: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val context = LocalContext.current
    val look = state.clothesList.find { it.id == lookId } ?: MaisieRepository.lookById(lookId) ?: state.clothesList.first()
    val isSaved = look.id in state.savedLookIds
    val pieces = look.productIds.mapNotNull { MaisieRepository.productById(it) }

    Box(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = 48.dp)
        ) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(410.dp)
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
                        EditorialArtwork(
                            palette = look.palette,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                    // Fade into background
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                            .align(Alignment.BottomCenter)
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(Color.Transparent, tokens.background)
                                )
                            )
                    )
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .padding(horizontal = 20.dp, vertical = 14.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        GlassCircleButton(
                            icon = Icons.AutoMirrored.Rounded.ArrowBack,
                            contentDescription = "Back",
                            onClick = onBack
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            GlassCircleButton(
                                icon = Icons.Rounded.Share,
                                contentDescription = "Share look",
                                onClick = {
                                    val send = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_TEXT, "Check out ${look.title} on Maisie!")
                                    }
                                    context.startActivity(Intent.createChooser(send, "Share look"))
                                }
                            )
                            GlassCircleButton(
                                icon = if (isSaved) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                                contentDescription = "Save look",
                                tint = if (isSaved) tokens.badgeAlert else Color(0xFF241A14),
                                onClick = onToggleSave
                            )
                        }
                    }
                    PhotoPillBadge(
                        text = "৳${look.priceTaka} · ${look.category.uppercase()} · ${look.season.uppercase()}",
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(horizontal = 20.dp, vertical = 16.dp)
                    )
                }
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                    Text(
                        text = look.title,
                        style = MaterialTheme.typography.displayMedium,
                        color = tokens.textPrimary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "${look.date} · ${look.likes}",
                        style = MaterialTheme.typography.bodySmall,
                        color = tokens.textSecondary
                    )
                    Spacer(modifier = Modifier.height(18.dp))
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(18.dp)) {
                            Text(
                                text = "STYLING NOTE",
                                style = MaterialTheme.typography.labelSmall,
                                color = tokens.secondary
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = ""${look.stylingNote}"",
                                style = MaterialTheme.typography.bodyLarge.copy(fontStyle = FontStyle.Italic),
                                color = tokens.textPrimary
                            )
                            Spacer(modifier = Modifier.height(10.dp))
                            MaisieScriptWordmark(color = tokens.secondary, fontSizeSp = 24f)
                        }
                    }
                    Spacer(modifier = Modifier.height(24.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Text(
                            text = "Shop this look",
                            style = MaterialTheme.typography.headlineMedium,
                            color = tokens.textPrimary
                        )
                        Text(
                            text = "${pieces.size} pieces",
                            style = MaterialTheme.typography.bodySmall,
                            color = tokens.textSecondary
                        )
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                }
            }

            items(pieces, key = { it.id }) { product ->
                Surface(
                    shape = RoundedCornerShape(tokens.cardRadius),
                    color = tokens.surface,
                    border = BorderStroke(1.dp, tokens.border),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 6.dp)
                        .clickable { onOpenProduct(product.id) }
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(68.dp)
                                .clip(RoundedCornerShape(12.dp))
                        ) {
                            EditorialArtwork(palette = product.palette, modifier = Modifier.fillMaxSize())
                        }
                        Spacer(modifier = Modifier.width(14.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = product.brand,
                                style = MaterialTheme.typography.labelSmall,
                                color = tokens.secondary
                            )
                            Text(
                                text = product.name,
                                style = MaterialTheme.typography.titleSmall,
                                color = tokens.textPrimary
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = state.formatPrice(product.priceUsd),
                                style = MaterialTheme.typography.labelMedium,
                                color = tokens.textSecondary
                            )
                        }
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(tokens.primary)
                                .clickable { onAddToBag(product.id) }
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Add,
                                contentDescription = "Add to bag",
                                tint = tokens.onPrimary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
