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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Surface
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
import com.maisie.app.data.DeliveryMethod
import com.maisie.app.data.OrderRecord
import com.maisie.app.data.PaymentMethod
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.components.SlideToPayBar
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.theme.SuccessGreen
import com.maisie.app.ui.theme.SuccessGreenLight
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun CheckoutScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onSelectDelivery: (DeliveryMethod) -> Unit,
    onSelectPayment: (PaymentMethod) -> Unit,
    onUpdateAddress: (String) -> Unit,
    onConfirmOrder: () -> OrderRecord?,
    onViewOrders: () -> Unit,
    onContinueShopping: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    var showAddressDialog by remember { mutableStateOf(false) }
    var draftAddress by remember { mutableStateOf(state.user.addressLine) }
    var confirmedOrder by remember { mutableStateOf<OrderRecord?>(null) }

    if (confirmedOrder != null) {
        val order = confirmedOrder!!
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(tokens.background)
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(28.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(76.dp)
                    .clip(CircleShape)
                    .background(SuccessGreenLight)
            ) {
                Icon(
                    imageVector = Icons.Rounded.CheckCircle,
                    contentDescription = null,
                    tint = SuccessGreen,
                    modifier = Modifier.size(44.dp)
                )
            }
            Spacer(modifier = Modifier.height(20.dp))
            Text(
                text = "Order confirmed",
                style = MaterialTheme.typography.displayMedium,
                color = tokens.textPrimary
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Demo order ${order.id} placed for ${state.formatPrice(order.totalUsd)}. Nothing was charged.",
                style = MaterialTheme.typography.bodyLarge,
                color = tokens.textSecondary
            )
            Spacer(modifier = Modifier.height(22.dp))
            Surface(
                shape = RoundedCornerShape(tokens.cardRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    SummaryRow("Order number", order.id)
                    Spacer(modifier = Modifier.height(6.dp))
                    SummaryRow("Items", "${order.itemCount}")
                    Spacer(modifier = Modifier.height(6.dp))
                    SummaryRow("Status", order.status)
                    HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp), color = tokens.border)
                    Text(
                        text = order.itemsSummary,
                        style = MaterialTheme.typography.bodySmall,
                        color = tokens.textSecondary
                    )
                }
            }
            Spacer(modifier = Modifier.height(24.dp))
            PillPrimaryButton(
                text = "View orders",
                onClick = onViewOrders,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
                onClick = onContinueShopping,
                shape = RoundedCornerShape(999.dp),
                modifier = Modifier.fillMaxWidth().height(50.dp)
            ) {
                Text("Continue shopping", color = tokens.textPrimary)
            }
        }
        return
    }

    Box(modifier = Modifier.fillMaxSize().background(tokens.background)) {
        Column(modifier = Modifier.fillMaxSize()) {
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
                    text = "Checkout",
                    style = MaterialTheme.typography.headlineLarge,
                    color = tokens.textPrimary
                )
            }

            LazyColumn(
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(horizontal = 20.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Deliver To
                item {
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("DELIVER TO", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                                Text(
                                    text = "Change",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = tokens.secondary,
                                    modifier = Modifier.clickable {
                                        draftAddress = state.user.addressLine
                                        showAddressDialog = true
                                    }
                                )
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(state.user.name, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                            Text(state.user.addressLine, style = MaterialTheme.typography.bodyMedium, color = tokens.textSecondary)
                        }
                    }
                }

                // Delivery Method
                item {
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text("DELIVERY", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                            Spacer(modifier = Modifier.height(8.dp))
                            DeliveryMethod.entries.forEach { method ->
                                val selected = state.deliveryMethod == method
                                val price = state.shippingUsd(method)
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable { onSelectDelivery(method) }
                                        .padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    RadioButton(
                                        selected = selected,
                                        onClick = { onSelectDelivery(method) },
                                        colors = RadioButtonDefaults.colors(selectedColor = tokens.primary)
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(method.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                        Text(method.subtitle, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                                    }
                                    Text(
                                        text = if (price == 0.0) "Free" else state.formatPrice(price),
                                        style = MaterialTheme.typography.labelLarge,
                                        color = tokens.textPrimary
                                    )
                                }
                            }
                        }
                    }
                }

                // Payment Method
                item {
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text("PAY WITH", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                            Spacer(modifier = Modifier.height(8.dp))
                            PaymentMethod.entries.forEach { method ->
                                val selected = state.paymentMethod == method
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .clickable { onSelectPayment(method) }
                                        .padding(vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    RadioButton(
                                        selected = selected,
                                        onClick = { onSelectPayment(method) },
                                        colors = RadioButtonDefaults.colors(selectedColor = tokens.primary)
                                    )
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(method.title, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                                        Text(method.subtitle, style = MaterialTheme.typography.bodySmall, color = tokens.textSecondary)
                                    }
                                }
                            }
                        }
                    }
                }

                // Totals
                item {
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = tokens.surface,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            SummaryRow("Subtotal", state.formatPrice(state.cartSubtotalUsd))
                            Spacer(modifier = Modifier.height(6.dp))
                            val ship = state.shippingUsd()
                            SummaryRow("Shipping", if (ship == 0.0) "Free" else state.formatPrice(ship))
                            HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp), color = tokens.border)
                            SummaryRow("Total", state.formatPrice(state.cartTotalUsd), bold = true)
                        }
                    }
                }

                item {
                    Text(
                        text = "Demo checkout: nothing is charged.",
                        style = MaterialTheme.typography.bodySmall,
                        color = tokens.textSecondary,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    )
                }
            }

            Surface(
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 20.dp, vertical = 14.dp)
                ) {
                    SlideToPayBar(
                        label = "Slide to pay ${state.formatPrice(state.cartTotalUsd)}",
                        onConfirmed = {
                            confirmedOrder = onConfirmOrder()
                        }
                    )
                }
            }
        }
    }

    if (showAddressDialog) {
        AlertDialog(
            onDismissRequest = { showAddressDialog = false },
            containerColor = tokens.surface,
            title = { Text("Delivery address", color = tokens.textPrimary) },
            text = {
                OutlinedTextField(
                    value = draftAddress,
                    onValueChange = { draftAddress = it },
                    label = { Text("Street, city, ZIP") },
                    singleLine = false,
                    shape = RoundedCornerShape(12.dp)
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    onUpdateAddress(draftAddress)
                    showAddressDialog = false
                }) { Text("Save", color = tokens.secondary) }
            },
            dismissButton = {
                TextButton(onClick = { showAddressDialog = false }) {
                    Text("Cancel", color = tokens.textSecondary)
                }
            }
        )
    }
}
