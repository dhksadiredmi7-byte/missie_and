package com.maisie.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Remove
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import com.maisie.app.data.DeliveryMethod
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun BagScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onUpdateQty: (productId: String, colorName: String, delta: Int) -> Unit,
    onRemove: (productId: String, colorName: String) -> Unit,
    onCheckout: () -> Unit,
    onBrowseShop: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens

    Box(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        Column(modifier = Modifier.fillMaxSize()) {
            // Top bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                GlassCircleButton(
                    icon = Icons.AutoMirrored.Rounded.ArrowBack,
                    contentDescription = "Back",
                    onClick = onBack
                )
                Spacer(modifier = Modifier.width(14.dp))
                Text(
                    text = "Bag",
                    style = MaterialTheme.typography.headlineLarge,
                    color = tokens.textPrimary
                )
                Spacer(modifier = Modifier.width(8.dp))
                if (state.cartItemCount > 0) {
                    Text(
                        text = "(${state.cartItemCount})",
                        style = MaterialTheme.typography.bodyMedium,
                        color = tokens.textSecondary
                    )
                }
            }

            if (state.cart.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Your bag is empty",
                        style = MaterialTheme.typography.headlineMedium,
                        color = tokens.textPrimary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Explore Maisie's favourite daily pieces and add them here.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = tokens.textSecondary
                    )
                    Spacer(modifier = Modifier.height(22.dp))
                    PillPrimaryButton(
                        text = "Browse the shop",
                        trailingIcon = Icons.AutoMirrored.Rounded.ArrowForward,
                        onClick = onBrowseShop
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(bottom = 24.dp)
                ) {
                    // Free shipping progress bar
                    item {
                        val progress = (state.cartSubtotalUsd / state.freeShippingThresholdUsd).toFloat().coerceIn(0f, 1f)
                        Surface(
                            shape = RoundedCornerShape(tokens.cardRadius),
                            color = tokens.surface,
                            border = BorderStroke(1.dp, tokens.border),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 20.dp, vertical = 6.dp)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text(
                                    text = if (state.qualifiesForFreeShipping)
                                        "You unlocked free standard shipping!"
                                    else
                                        "Add ${state.formatPrice(state.remainingForFreeShippingUsd)} more for free shipping",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = tokens.textPrimary
                                )
                                Spacer(modifier = Modifier.height(10.dp))
                                LinearProgressIndicator(
                                    progress = { progress },
                                    color = tokens.secondary,
                                    trackColor = tokens.surfaceAlt,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(999.dp))
                                )
                            }
                        }
                    }

                    items(state.cart, key = { "${it.productId}_${it.colorName}" }) { line ->
                        val product = MaisieRepository.productById(line.productId) ?: return@items
                        Surface(
                            shape = RoundedCornerShape(tokens.cardRadius),
                            color = tokens.surface,
                            border = BorderStroke(1.dp, tokens.border),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 20.dp, vertical = 6.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(76.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                ) {
                                    EditorialArtwork(palette = product.palette, modifier = Modifier.fillMaxSize())
                                }
                                Spacer(modifier = Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.Top
                                    ) {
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
                                            Text(
                                                text = line.colorName,
                                                style = MaterialTheme.typography.bodySmall,
                                                color = tokens.textSecondary
                                            )
                                        }
                                        IconButton(
                                            onClick = { onRemove(line.productId, line.colorName) },
                                            modifier = Modifier.size(30.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Outlined.DeleteOutline,
                                                contentDescription = "Remove",
                                                tint = tokens.textSecondary,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Surface(
                                            shape = RoundedCornerShape(999.dp),
                                            color = tokens.background,
                                            border = BorderStroke(1.dp, tokens.border)
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                IconButton(
                                                    onClick = { onUpdateQty(line.productId, line.colorName, -1) },
                                                    modifier = Modifier.size(30.dp)
                                                ) {
                                                    Icon(Icons.Rounded.Remove, null, tint = tokens.textPrimary, modifier = Modifier.size(15.dp))
                                                }
                                                Text(
                                                    text = "${line.quantity}",
                                                    style = MaterialTheme.typography.labelMedium,
                                                    color = tokens.textPrimary,
                                                    modifier = Modifier.padding(horizontal = 6.dp)
                                                )
                                                IconButton(
                                                    onClick = { onUpdateQty(line.productId, line.colorName, 1) },
                                                    modifier = Modifier.size(30.dp)
                                                ) {
                                                    Icon(Icons.Rounded.Add, null, tint = tokens.textPrimary, modifier = Modifier.size(15.dp))
                                                }
                                            }
                                        }
                                        Text(
                                            text = state.formatPrice(product.priceUsd * line.quantity),
                                            style = MaterialTheme.typography.titleSmall,
                                            color = tokens.textPrimary
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                // Summary footer
                Surface(
                    color = tokens.surface,
                    border = BorderStroke(1.dp, tokens.border)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(20.dp)
                    ) {
                        SummaryRow("Subtotal", state.formatPrice(state.cartSubtotalUsd))
                        Spacer(modifier = Modifier.height(6.dp))
                        val stdShip = state.shippingUsd(DeliveryMethod.STANDARD)
                        SummaryRow("Standard shipping", if (stdShip == 0.0) "Free" else state.formatPrice(stdShip))
                        HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp), color = tokens.border)
                        SummaryRow("Total", state.formatPrice(state.cartSubtotalUsd + stdShip), bold = true)
                        Spacer(modifier = Modifier.height(14.dp))
                        PillPrimaryButton(
                            text = "Checkout",
                            trailingIcon = Icons.AutoMirrored.Rounded.ArrowForward,
                            onClick = onCheckout,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun SummaryRow(label: String, value: String, bold: Boolean = false) {
    val tokens = MaisieThemeAccess.tokens
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(
            text = label,
            style = if (bold) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyMedium,
            color = if (bold) tokens.textPrimary else tokens.textSecondary
        )
        Text(
            text = value,
            style = if (bold) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyMedium,
            color = tokens.textPrimary
        )
    }
}
