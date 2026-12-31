package com.maisie.app.ui.screens

import android.content.Intent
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
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.maisie.app.data.BrandPreset
import com.maisie.app.data.HeadingFontOption
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.components.RatingRow
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun BrandSettingsScreen(
    state: MaisieUiState,
    onBack: () -> Unit,
    onApplyPreset: (BrandPreset) -> Unit,
    onUpdateColors: (primary: Long?, secondary: Long?, tint: Long?) -> Unit,
    onUpdateGlow: (Int) -> Unit,
    onUpdateRoundness: (Int) -> Unit,
    onUpdateFont: (HeadingFontOption) -> Unit,
    onReset: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val cfg = state.brandConfig
    val context = LocalContext.current
    var showExportDialog by remember { mutableStateOf(false) }

    val primarySwatches = listOf(0xFF2A1F19, 0xFF1D3545, 0xFF5D2A1E, 0xFF2C3524, 0xFF4A2530)
    val secondarySwatches = listOf(0xFFB07A45, 0xFFC58C52, 0xFFD4845A, 0xFFB59454, 0xFFC9878E)
    val tintSwatches = listOf(0xFF9C8A78, 0xFF7D9099, 0xFFA68678, 0xFF8C9282, 0xFFA68D93)

    val exportSnippet = """
        export const brand = {
          preset: "${cfg.presetName}",
          primary: "#${String.format("%06X", cfg.primaryHex and 0xFFFFFF)}",
          secondary: "#${String.format("%06X", cfg.secondaryHex and 0xFFFFFF)}",
          tint: "#${String.format("%06X", cfg.tintHex and 0xFFFFFF)}",
          glowPercent: ${cfg.glowPercent},
          roundnessPt: ${cfg.roundnessPt},
          headingFont: "${cfg.headingFont.fontName}",
        };
    """.trimIndent()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(bottom = 48.dp)
    ) {
        item {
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
                    Column {
                        Text("Brand settings", style = MaterialTheme.typography.headlineMedium, color = tokens.textPrimary)
                        Text("${cfg.changedCount()} / 6 changed", style = MaterialTheme.typography.bodySmall, color = tokens.secondary)
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    GlassCircleButton(Icons.Rounded.Refresh, "Reset", onReset, size = 38.dp)
                    GlassCircleButton(Icons.Rounded.Share, "Export code", { showExportDialog = true }, size = 38.dp)
                }
            }
        }

        // Live Preview Card
        item {
            Surface(
                shape = RoundedCornerShape(tokens.cardRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 8.dp)
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text("AMISHGHAR · SPECIAL", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("৳100 Everyday Clothes", style = MaterialTheme.typography.headlineMedium, color = tokens.textPrimary)
                    Spacer(modifier = Modifier.height(4.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            RatingRow(rating = 4.9)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(state.formatPrice(59.0), style = MaterialTheme.typography.titleMedium, color = tokens.textPrimary)
                        }
                        PillPrimaryButton(text = "Add to bag", onClick = {}, height = 42.dp)
                    }
                }
            }
        }

        // Presets
        item {
            Spacer(modifier = Modifier.height(14.dp))
            Text(
                "PRESETS",
                style = MaterialTheme.typography.labelSmall,
                color = tokens.secondary,
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(modifier = Modifier.height(8.dp))
            LazyRow(
                contentPadding = PaddingValues(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                items(BrandPreset.entries) { preset ->
                    val selected = cfg.presetName == preset.label
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = if (selected) tokens.primary else tokens.surface,
                        border = if (selected) null else BorderStroke(1.dp, tokens.border),
                        modifier = Modifier.clickable { onApplyPreset(preset) }
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(12.dp)
                                    .clip(CircleShape)
                                    .background(Color(preset.primaryHex))
                                    .border(1.dp, Color(preset.secondaryHex), CircleShape)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = preset.label,
                                style = MaterialTheme.typography.labelMedium,
                                color = if (selected) tokens.onPrimary else tokens.textPrimary
                            )
                        }
                    }
                }
            }
        }

        // Colors
        item {
            Spacer(modifier = Modifier.height(18.dp))
            Surface(
                shape = RoundedCornerShape(tokens.cardRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    SwatchRow("Primary", primarySwatches, cfg.primaryHex) { onUpdateColors(primary = it, null, null) }
                    SwatchRow("Secondary", secondarySwatches, cfg.secondaryHex) { onUpdateColors(null, secondary = it, null) }
                    SwatchRow("Tint", tintSwatches, cfg.tintHex) { onUpdateColors(null, null, tint = it) }
                }
            }
        }

        // Sliders
        item {
            Spacer(modifier = Modifier.height(14.dp))
            Surface(
                shape = RoundedCornerShape(tokens.cardRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Glow", style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                        Text("${cfg.glowPercent}%", style = MaterialTheme.typography.labelMedium, color = tokens.secondary)
                    }
                    Slider(
                        value = cfg.glowPercent.toFloat(),
                        onValueChange = { onUpdateGlow(it.toInt()) },
                        valueRange = 0f..40f,
                        colors = SliderDefaults.colors(thumbColor = tokens.primary, activeTrackColor = tokens.primary)
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Roundness", style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
                        Text("${cfg.roundnessPt}pt", style = MaterialTheme.typography.labelMedium, color = tokens.secondary)
                    }
                    Slider(
                        value = cfg.roundnessPt.toFloat(),
                        onValueChange = { onUpdateRoundness(it.toInt()) },
                        valueRange = 8f..28f,
                        colors = SliderDefaults.colors(thumbColor = tokens.primary, activeTrackColor = tokens.primary)
                    )
                }
            }
        }

        // Heading Font
        item {
            Spacer(modifier = Modifier.height(14.dp))
            Text(
                "HEADING FONT",
                style = MaterialTheme.typography.labelSmall,
                color = tokens.secondary,
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                HeadingFontOption.entries.forEach { option ->
                    val selected = cfg.headingFont == option
                    Surface(
                        shape = RoundedCornerShape(tokens.cardRadius),
                        color = if (selected) tokens.primary else tokens.surface,
                        border = if (selected) null else BorderStroke(1.dp, tokens.border),
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onUpdateFont(option) }
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(vertical = 14.dp)) {
                            Text(
                                text = option.label,
                                style = MaterialTheme.typography.labelLarge,
                                color = if (selected) tokens.onPrimary else tokens.textPrimary
                            )
                        }
                    }
                }
            }
        }
    }

    if (showExportDialog) {
        AlertDialog(
            onDismissRequest = { showExportDialog = false },
            containerColor = tokens.surface,
            title = { Text("Export brand.ts", color = tokens.textPrimary) },
            text = {
                Text(
                    text = exportSnippet,
                    style = MaterialTheme.typography.bodySmall,
                    color = tokens.textPrimary
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_TEXT, exportSnippet)
                    }
                    context.startActivity(Intent.createChooser(intent, "Share brand config"))
                }) { Text("Share", color = tokens.secondary) }
            },
            dismissButton = {
                TextButton(onClick = { showExportDialog = false }) {
                    Text("Close", color = tokens.textSecondary)
                }
            }
        )
    }
}

@Composable
private fun SwatchRow(label: String, swatches: List<Long>, selectedHex: Long, onSelect: (Long) -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    Column {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label, style = MaterialTheme.typography.titleSmall, color = tokens.textPrimary)
            Text(
                "#${String.format("%06X", selectedHex and 0xFFFFFF)}",
                style = MaterialTheme.typography.bodySmall,
                color = tokens.textSecondary
            )
        }
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            swatches.forEach { hex ->
                val active = hex == selectedHex
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(CircleShape)
                        .background(Color(hex))
                        .border(
                            width = if (active) 3.dp else 1.dp,
                            color = if (active) tokens.secondary else tokens.border,
                            shape = CircleShape
                        )
                        .clickable { onSelect(hex) }
                )
            }
        }
    }
}
