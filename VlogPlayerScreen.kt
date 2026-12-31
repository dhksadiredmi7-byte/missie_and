package com.maisie.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.GlassCircleButton
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.theme.MaisieThemeAccess
import kotlinx.coroutines.delay

@Composable
fun VlogPlayerScreen(
    vlogId: String,
    onBack: () -> Unit
) {
    val tokens = MaisieThemeAccess.tokens
    val vlog = MaisieRepository.vlogById(vlogId) ?: MaisieRepository.vlogs.first()
    var isPlaying by remember { mutableStateOf(true) }
    var progress by remember { mutableFloatStateOf(vlog.watchProgress.coerceAtLeast(0.05f)) }

    LaunchedEffect(isPlaying) {
        while (isPlaying && progress < 1f) {
            delay(1000)
            progress = (progress + 0.01f).coerceAtMost(1f)
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(tokens.background)
            .navigationBarsPadding()
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(290.dp)
            ) {
                EditorialArtwork(
                    palette = vlog.palette,
                    darkBottomScrim = true,
                    modifier = Modifier.fillMaxSize()
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .statusBarsPadding()
                        .padding(horizontal = 20.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    GlassCircleButton(
                        icon = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = "Back",
                        onClick = onBack
                    )
                    PhotoPillBadge(if (isPlaying) "PLAYING · DEMO" else "PAUSED")
                }
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .align(Alignment.Center)
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(Color(0xDCFBF7F1))
                        .clickable { isPlaying = !isPlaying }
                ) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = if (isPlaying) "Pause" else "Play",
                        tint = Color(0xFF241A14),
                        modifier = Modifier.size(34.dp)
                    )
                }
                Column(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 8.dp)
                ) {
                    Slider(
                        value = progress,
                        onValueChange = { progress = it },
                        colors = SliderDefaults.colors(
                            thumbColor = Color(0xFFFBF7F1),
                            activeTrackColor = Color(0xFFFBF7F1),
                            inactiveTrackColor = Color(0x55FBF7F1)
                        )
                    )
                }
            }
        }

        item {
            Column(modifier = Modifier.padding(20.dp)) {
                Text(
                    text = "${vlog.views} · ${vlog.date} · ${vlog.duration}",
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = vlog.title,
                    style = MaterialTheme.typography.headlineLarge,
                    color = tokens.textPrimary
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = vlog.subtitle,
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
                Spacer(modifier = Modifier.height(22.dp))
                Text(
                    text = "CHAPTERS",
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(8.dp))
            }
        }

        itemsIndexed(vlog.chapters) { idx, (timestamp, label) ->
            Surface(
                shape = RoundedCornerShape(tokens.cardRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, tokens.border),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 5.dp)
                    .clickable {
                        progress = (idx.toFloat() / vlog.chapters.size.coerceAtLeast(1))
                        isPlaying = true
                    }
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = timestamp,
                        style = MaterialTheme.typography.labelMedium,
                        color = tokens.secondary
                    )
                    Spacer(modifier = Modifier.width(14.dp))
                    Text(
                        text = label,
                        style = MaterialTheme.typography.bodyMedium,
                        color = tokens.textPrimary
                    )
                }
            }
        }
    }
}
