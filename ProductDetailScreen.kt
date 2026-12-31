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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.unit.dp
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.AddedToBagBanner
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.components.RatingRow
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun ProductDetailScreen(
    productId: String,
    state: MaisieUiState,
    onBack: () -> Unit,
    onToggleSave: () -> Unit,
    onAddToBag: (color: String, qty: Int) -> Unit,
    onOpenBag: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val product = MaisieRepository.productById(productId) ?: MaisieRepository.products.first()
    val isSaved = product.id in state.savedProductIds
    var selectedColor by remember(product.id) { mutableStateOf(product.colors.firstOrNull()?.first ?: "Default") }
    var qty by remember(product.id) { mutableIntStateOf(1) }
    var justAdded by remember(product.id) { mutableStateOf(false) }

    Box(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = 160.dp)
        ) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(360.dp)
                ) {
                    EditorialArtwork(palette = product.palette, modifier = Modifier.fillMaxSize())
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(100.dp)
                            .align(Alignment.BottomCenter)
                            .background(Brush.verticalGradient(listOf(Color.Transparent, tokens.background)))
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
                                icon = if (isSaved) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                                contentDescription = "Save product",
                                tint = if (isSaved) tokens.badgeAlert else Color(0xFF241A14),
                                onClick = onToggleSave
                            )
                            GlassCircleButton(
                                icon = Icons.Outlined.ShoppingBag,
                                contentDescription = "Bag",
                                badgeCount = state.cartItemCount,
                                onClick = onOpenBag
                            )
                        }
                    }
                }
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                    Text(
                        text = product.brand,
                        style = MaterialTheme.typography.labelSmall,
                        color = tokens.secondary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = product.name,
                        style = MaterialTheme.typography.displayMedium,
                        color = tokens.textPrimary
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Text(
                            text = state.formatPrice(product.priceUsd),
                            style = MaterialTheme.typography.headlineSmall,
                            color = tokens.textPrimary
                        )
                        RatingRow(rating = product.rating, reviewCount = product.reviewCount)
                    }

                    if (product.colors.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(20.dp))
                        Text(
                            text = "SHADE / OPTION",
                            style = MaterialTheme.typography.labelSmall,
                            color = tokens.textSecondary
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            product.colors.forEach { (name, hex) ->
                                val selected = name == selectedColor
                                Surface(
                                    shape = RoundedCornerShape(999.dp),
                                    color = if (selected) tokens.primary else tokens.surface,
                                    border = if (selected) null else BorderStroke(1.dp, tokens.border),
                                    modifier = Modifier.clickable {
                                        selectedColor = name
                                        justAdded = false
                                    }
                                ) {
                                    Row(
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(14.dp)
                                                .clip(CircleShape)
                                                .background(Color(hex))
                                                .border(1.dp, Color.White.copy(alpha = 0.5f), CircleShape)
                                        )
                                        Spacer(modifier = Modifier.width(8.dp))
                                        Text(
                                            text = name,
                                            style = MaterialTheme.typography.labelMedium,
                                            color = if (selected) tokens.onPrimary else tokens.textPrimary
                                        )
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(22.dp))
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(18.dp)) {
                            Text(
                                text = "WHY I LOVE IT",
                                style = MaterialTheme.typography.labelSmall,
                                color = tokens.secondary
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = ""${product.quote}"",
                                style = MaterialTheme.typography.bodyLarge.copy(fontStyle = FontStyle.Italic),
                                color = tokens.textPrimary
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            MaisieScriptWordmark(color = tokens.secondary, fontSizeSp = 22f)
                        }
                    }

                    Spacer(modifier = Modifier.height(20.dp))
                    Text(
                        text = "DETAILS",
                        style = MaterialTheme.typography.labelSmall,
                        color = tokens.textSecondary
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    product.details.forEach { detail ->
                        Text(
                            text = "•  $detail",
                            style = MaterialTheme.typography.bodyMedium,
                            color = tokens.textPrimary,
                            modifier = Modifier.padding(vertical = 3.dp)
                        )
                    }
                }
            }
        }

        // Floating green banner
        AddedToBagBanner(
            visible = justAdded && state.cartItemCount > 0,
            itemCount = state.cartItemCount,
            onViewBag = onOpenBag,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(bottom = 86.dp)
        )

        // Sticky Bottom Bar
        Surface(
            color = tokens.surface,
            border = BorderStroke(1.dp, tokens.border),
            modifier = Modifier.align(Alignment.BottomCenter)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = tokens.background,
                    border = BorderStroke(1.dp, tokens.border)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp)
                    ) {
                        IconButton(
                            onClick = { if (qty > 1) { qty--; justAdded = false } },
                            modifier = Modifier.size(34.dp)
                        ) {
                            Icon(Icons.Rounded.Remove, contentDescription = "Decrease", tint = tokens.textPrimary, modifier = Modifier.size(18.dp))
                        }
                        Text(
                            text = "$qty",
                            style = MaterialTheme.typography.titleSmall,
                            color = tokens.textPrimary,
                            modifier = Modifier.padding(horizontal = 8.dp)
                        )
                        IconButton(
                            onClick = { qty++; justAdded = false },
                            modifier = Modifier.size(34.dp)
                        ) {
                            Icon(Icons.Rounded.Add, contentDescription = "Increase", tint = tokens.textPrimary, modifier = Modifier.size(18.dp))
                        }
                    }
                }
                PillPrimaryButton(
                    text = if (justAdded) "Added to bag ✓" else "Add · ${state.formatPrice(product.priceUsd * qty)}",
                    onClick = {
                        onAddToBag(selectedColor, qty)
                        justAdded = true
                    },
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}
