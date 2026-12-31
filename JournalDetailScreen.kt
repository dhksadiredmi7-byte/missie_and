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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.viewmodel.MaisieUiState

@Composable
fun JournalDetailScreen(
    postId: String,
    state: MaisieUiState,
    onBack: () -> Unit,
    onToggleSave: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val post = MaisieRepository.postById(postId) ?: MaisieRepository.travelPosts.first()
    val isSaved = post.id in state.savedPostIds

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background),
        contentPadding = PaddingValues(bottom = 48.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(320.dp)
            ) {
                EditorialArtwork(palette = post.palette, modifier = Modifier.fillMaxSize())
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(120.dp)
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
                    GlassCircleButton(
                        icon = if (isSaved) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                        contentDescription = "Save post",
                        tint = if (isSaved) tokens.badgeAlert else Color(0xFF241A14),
                        onClick = onToggleSave
                    )
                }
                PhotoPillBadge(
                    text = post.location.uppercase(),
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(horizontal = 20.dp, vertical = 14.dp)
                )
            }
        }

        item {
            Column(modifier = Modifier.padding(horizontal = 20.dp)) {
                Text(
                    text = "${post.date} · ${post.readTime}",
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = post.title,
                    style = MaterialTheme.typography.displayMedium,
                    color = tokens.textPrimary
                )
                Spacer(modifier = Modifier.height(16.dp))
                post.bodyParagraphs.forEach { para ->
                    Text(
                        text = para,
                        style = MaterialTheme.typography.bodyLarge,
                        color = tokens.textPrimary
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                }
                Surface(
                    shape = RoundedCornerShape(tokens.cardRadius),
                    color = tokens.surface,
                    border = BorderStroke(1.dp, tokens.border),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(18.dp)) {
                        Text(
                            text = "MY TRAVEL NOTES",
                            style = MaterialTheme.typography.labelSmall,
                            color = tokens.secondary
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        post.tips.forEach { tip ->
                            Text(
                                text = "•  $tip",
                                style = MaterialTheme.typography.bodyMedium,
                                color = tokens.textPrimary,
                                modifier = Modifier.padding(vertical = 3.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
