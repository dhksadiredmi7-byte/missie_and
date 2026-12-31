package com.maisie.app.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.FoodItem
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.FilterChipRow
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.components.SaveHeartButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun JournalScreen(
    state: MaisieUiState,
    onSelectFilter: (String) -> Unit,
    onToggleSaveFood: (String) -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val categories = listOf("All", "Traditional", "Snacks", "Sweets", "Drinks")
    val filtered = if (state.foodFilter == "All") {
        state.foodList
    } else {
        state.foodList.filter { it.category.equals(state.foodFilter, ignoreCase = true) }
    }

    val infiniteTransition = rememberInfiniteTransition(label = "food_image_motion")
    val gentleScale by infiniteTransition.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.07f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 4800, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "food_scale"
    )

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
                Text(
                    text = "AMISHGHAR KITCHEN",
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = "Amish Food",
                    style = MaterialTheme.typography.displayMedium,
                    color = tokens.textPrimary
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "${filtered.size} homemade dishes & fresh treats",
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
            }
        }

        item {
            FilterChipRow(
                items = categories,
                selected = state.foodFilter,
                onSelect = onSelectFilter,
                modifier = Modifier.padding(vertical = 8.dp)
            )
            Spacer(modifier = Modifier.height(6.dp))
        }

        items(filtered, key = { it.id }) { food ->
            FoodCard(
                food = food,
                isSaved = food.id in state.savedFoodIds,
                imageScale = gentleScale,
                onToggleSave = { onToggleSaveFood(food.id) }
            )
        }
    }
}

@Composable
private fun FoodCard(
    food: FoodItem,
    isSaved: Boolean,
    imageScale: Float,
    onToggleSave: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    Surface(
        shape = RoundedCornerShape(tokens.cardRadius),
        color = tokens.surface,
        border = BorderStroke(1.dp, tokens.border),
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp, vertical = 7.dp)
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(176.dp)
            ) {
                if (!food.imageUri.isNullOrBlank()) {
                    SubcomposeAsyncImage(
                        model = food.imageUri,
                        contentDescription = food.name,
                        contentScale = ContentScale.Crop,
                        error = {
                            EditorialArtwork(
                                palette = food.palette,
                                modifier = Modifier
                                    .fillMaxSize()
                                    .graphicsLayer {
                                        scaleX = imageScale
                                        scaleY = imageScale
                                    }
                            )
                        },
                        modifier = Modifier
                            .fillMaxSize()
                            .graphicsLayer {
                                scaleX = imageScale
                                scaleY = imageScale
                            }
                    )
                } else {
                    EditorialArtwork(
                        palette = food.palette,
                        modifier = Modifier
                            .fillMaxSize()
                            .graphicsLayer {
                                scaleX = imageScale
                                scaleY = imageScale
                            }
                    )
                }
                PhotoPillBadge(
                    text = food.category.uppercase(),
                    modifier = Modifier
                        .align(Alignment.TopStart)
                        .padding(12.dp)
                )
                SaveHeartButton(
                    isSaved = isSaved,
                    onToggle = onToggleSave,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(12.dp)
                )
            }
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = food.name,
                        style = MaterialTheme.typography.headlineSmall,
                        color = tokens.textPrimary,
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = "৳${food.priceTaka}",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = tokens.secondary
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = food.prepInfo,
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = food.description,
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
            }
        }
    }
}
