package com.maisie.app.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AddPhotoAlternate
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.EditorialPalette
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.FilterChipRow
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.theme.SuccessGreen
import com.maisie.app.ui.theme.SuccessGreenLight
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun ShopScreen(
    state: MaisieUiState,
    onAddCloth: (title: String, category: String, season: String, priceTaka: Int, note: String, imageUri: String?) -> Unit,
    onAddFood: (name: String, category: String, priceTaka: Int, prepInfo: String, description: String, imageUri: String?) -> Unit,
    onGoToLooks: () -> Unit,
    onGoToFood: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    var modeTab by remember { mutableIntStateOf(0) } // 0 = Clothes, 1 = Amish Food

    // Clothes form state
    var clothName by remember { mutableStateOf("") }
    var clothCategory by remember { mutableStateOf("Women") }
    var clothSeason by remember { mutableStateOf("Summer") }
    var clothPrice by remember { mutableStateOf("100") }
    var clothNote by remember { mutableStateOf("") }
    var clothImageUri by remember { mutableStateOf<String?>(null) }

    // Food form state
    var foodName by remember { mutableStateOf("") }
    var foodCategory by remember { mutableStateOf("Traditional") }
    var foodPrice by remember { mutableStateOf("100") }
    var foodPrep by remember { mutableStateOf("Served hot · 1 plate") }
    var foodDesc by remember { mutableStateOf("") }
    var foodImageUri by remember { mutableStateOf<String?>(null) }

    var lastSavedBanner by remember { mutableStateOf<String?>(null) }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        if (uri != null) {
            if (modeTab == 0) clothImageUri = uri.toString() else foodImageUri = uri.toString()
        }
    }

    val previewTransition = rememberInfiniteTransition(label = "preview_anim")
    val previewScale by previewTransition.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.06f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 3600, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "preview_scale"
    )

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedBorderColor = tokens.primary,
        unfocusedBorderColor = tokens.border,
        focusedContainerColor = tokens.surface,
        unfocusedContainerColor = tokens.surface,
        focusedTextColor = tokens.textPrimary,
        unfocusedTextColor = tokens.textPrimary,
        focusedLabelColor = tokens.primary,
        unfocusedLabelColor = tokens.textSecondary
    )

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(bottom = 120.dp)
    ) {
        item {
            Column(
                modifier = Modifier
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp)
            ) {
                Text(
                    text = "DATA ENTRY",
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Add to AmishGhar",
                    style = MaterialTheme.typography.displayMedium,
                    color = tokens.textPrimary
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "Add new clothes or Amish Food items with images",
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
                Spacer(modifier = Modifier.height(14.dp))

                // Segmented Toggle: Clothes | Amish Food
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = tokens.surfaceAlt,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(modifier = Modifier.padding(4.dp)) {
                        listOf("Clothes", "Amish Food").forEachIndexed { idx, label ->
                            val selected = modeTab == idx
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(if (selected) tokens.surface else Color.Transparent)
                                    .clickable {
                                        modeTab = idx
                                        lastSavedBanner = null
                                    }
                                    .padding(vertical = 10.dp)
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (selected) tokens.textPrimary else tokens.textSecondary
                                )
                            }
                        }
                    }
                }
            }
        }

        if (lastSavedBanner != null) {
            item {
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = SuccessGreen,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 6.dp)
                        .clickable { if (modeTab == 0) onGoToLooks() else onGoToFood() }
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Rounded.CheckCircle, null, tint = SuccessGreenLight, modifier = Modifier.size(20.dp))
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = lastSavedBanner.orEmpty(),
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White,
                            modifier = Modifier.weight(1f)
                        )
                        Text(
                            text = "View →",
                            style = MaterialTheme.typography.labelMedium,
                            color = SuccessGreenLight
                        )
                    }
                }
            }
        }

        if (modeTab == 0) {
            // Live animated image preview + gallery picker
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 8.dp)
                        .height(170.dp)
                        .clip(RoundedCornerShape(tokens.cardRadius))
                        .clickable {
                            imagePicker.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                            )
                        }
                ) {
                    val palette = EditorialPalette(0xFF4E6570, 0xFF9EB0B5, 0xFFE9DFD1, 0xFF24343B, "coast")
                    if (!clothImageUri.isNullOrBlank()) {
                        SubcomposeAsyncImage(
                            model = clothImageUri,
                            contentDescription = "Selected clothing photo",
                            contentScale = ContentScale.Crop,
                            error = { EditorialArtwork(palette, darkBottomScrim = true, modifier = Modifier.fillMaxSize()) },
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer {
                                    scaleX = previewScale
                                    scaleY = previewScale
                                }
                        )
                    } else {
                        EditorialArtwork(
                            palette = palette,
                            darkBottomScrim = true,
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer {
                                    scaleX = previewScale
                                    scaleY = previewScale
                                }
                        )
                    }
                    Column(
                        modifier = Modifier.align(Alignment.Center),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.AddPhotoAlternate,
                            contentDescription = "Pick image",
                            tint = Color(0xFFFBF7F1),
                            modifier = Modifier.size(32.dp)
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (clothImageUri.isNullOrBlank()) "Tap to pick clothing photo" else "Photo selected · Tap to change",
                            style = MaterialTheme.typography.labelMedium,
                            color = Color(0xFFFBF7F1)
                        )
                    }
                }
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedTextField(
                        value = clothName,
                        onValueChange = { clothName = it },
                        label = { Text("Clothing name") },
                        placeholder = { Text("e.g., Linen Kurta") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Text("TYPE / CATEGORY", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                }
            }

            item {
                FilterChipRow(
                    items = listOf("Men", "Women", "Everyday", "Travel", "Evening", "Work"),
                    selected = clothCategory,
                    onSelect = { clothCategory = it },
                    modifier = Modifier.padding(vertical = 4.dp)
                )
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        OutlinedTextField(
                            value = clothPrice,
                            onValueChange = { clothPrice = it.filter { ch -> ch.isDigit() } },
                            label = { Text("Price (৳ Taka)") },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = clothSeason,
                            onValueChange = { clothSeason = it },
                            label = { Text("Season") },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    OutlinedTextField(
                        value = clothImageUri.orEmpty(),
                        onValueChange = { clothImageUri = it.ifBlank { null } },
                        label = { Text("Image URL (optional)") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = clothNote,
                        onValueChange = { clothNote = it },
                        label = { Text("Description / styling note") },
                        minLines = 3,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    PillPrimaryButton(
                        text = "Add Clothes",
                        enabled = clothName.isNotBlank(),
                        onClick = {
                            val price = clothPrice.toIntOrNull() ?: 100
                            onAddCloth(clothName, clothCategory, clothSeason.ifBlank { "All Season" }, price, clothNote, clothImageUri)
                            lastSavedBanner = "Added \"${clothName.trim()}\" to Looks (৳$price)"
                            clothName = ""
                            clothNote = ""
                            clothPrice = "100"
                            clothImageUri = null
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        } else {
            // Live animated Food image preview + gallery picker
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp, vertical = 8.dp)
                        .height(170.dp)
                        .clip(RoundedCornerShape(tokens.cardRadius))
                        .clickable {
                            imagePicker.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                            )
                        }
                ) {
                    val palette = EditorialPalette(0xFF7B4A1E, 0xFFC4863A, 0xFFF2DCB8, 0xFF3E220C, "sun")
                    if (!foodImageUri.isNullOrBlank()) {
                        SubcomposeAsyncImage(
                            model = foodImageUri,
                            contentDescription = "Selected food photo",
                            contentScale = ContentScale.Crop,
                            error = { EditorialArtwork(palette, darkBottomScrim = true, modifier = Modifier.fillMaxSize()) },
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer {
                                    scaleX = previewScale
                                    scaleY = previewScale
                                }
                        )
                    } else {
                        EditorialArtwork(
                            palette = palette,
                            darkBottomScrim = true,
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer {
                                    scaleX = previewScale
                                    scaleY = previewScale
                                }
                        )
                    }
                    Column(
                        modifier = Modifier.align(Alignment.Center),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = Icons.Outlined.AddPhotoAlternate,
                            contentDescription = "Pick food image",
                            tint = Color(0xFFFBF7F1),
                            modifier = Modifier.size(32.dp)
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = if (foodImageUri.isNullOrBlank()) "Tap to pick Amish Food photo" else "Photo selected · Tap to change",
                            style = MaterialTheme.typography.labelMedium,
                            color = Color(0xFFFBF7F1)
                        )
                    }
                }
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 6.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedTextField(
                        value = foodName,
                        onValueChange = { foodName = it },
                        label = { Text("Food name") },
                        placeholder = { Text("e.g., Special Mishti Doi") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Text("CATEGORY", style = MaterialTheme.typography.labelSmall, color = tokens.secondary)
                }
            }

            item {
                FilterChipRow(
                    items = listOf("Traditional", "Snacks", "Sweets", "Drinks"),
                    selected = foodCategory,
                    onSelect = { foodCategory = it },
                    modifier = Modifier.padding(vertical = 4.dp)
                )
            }

            item {
                Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        OutlinedTextField(
                            value = foodPrice,
                            onValueChange = { foodPrice = it.filter { ch -> ch.isDigit() } },
                            label = { Text("Price (৳ Taka)") },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = foodPrep,
                            onValueChange = { foodPrep = it },
                            label = { Text("Serving info") },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    OutlinedTextField(
                        value = foodImageUri.orEmpty(),
                        onValueChange = { foodImageUri = it.ifBlank { null } },
                        label = { Text("Image URL (optional)") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = foodDesc,
                        onValueChange = { foodDesc = it },
                        label = { Text("Description") },
                        minLines = 3,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    PillPrimaryButton(
                        text = "Add Amish Food",
                        enabled = foodName.isNotBlank(),
                        onClick = {
                            val price = foodPrice.toIntOrNull() ?: 100
                            onAddFood(foodName, foodCategory, price, foodPrep, foodDesc, foodImageUri)
                            lastSavedBanner = "Added \"${foodName.trim()}\" to Amish Food (৳$price)"
                            foodName = ""
                            foodDesc = ""
                            foodPrice = "100"
                            foodImageUri = null
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}
