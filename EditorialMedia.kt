package com.maisie.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.maisie.app.data.EditorialPalette

/**
 * Renders magazine-grade editorial photography placeholders using the exact warm palette
 * and minimal geometric/silhouette motifs so every screen looks rich and complete offline.
 */
@Composable
fun EditorialArtwork(
    palette: EditorialPalette,
    modifier: Modifier = Modifier,
    darkBottomScrim: Boolean = false
) {
    val start = Color(palette.startHex)
    val mid = Color(palette.midHex)
    val end = Color(palette.endHex)
    val accent = Color(palette.accentHex)

    Box(
        modifier = modifier.background(
            Brush.linearGradient(
                colors = listOf(start, mid, end),
                start = Offset(0f, 0f),
                end = Offset(900f, 1200f)
            )
        )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Soft sunlit ambient orb
            drawCircle(
                color = Color.White.copy(alpha = 0.16f),
                radius = w * 0.42f,
                center = Offset(w * 0.78f, h * 0.22f)
            )

            // Secondary warm horizon glow
            drawCircle(
                color = accent.copy(alpha = 0.14f),
                radius = w * 0.52f,
                center = Offset(w * 0.18f, h * 0.85f)
            )

            when (palette.motif) {
                "sun", "evening" -> {
                    drawCircle(
                        color = Color.White.copy(alpha = 0.24f),
                        radius = w * 0.18f,
                        center = Offset(w * 0.5f, h * 0.38f)
                    )
                    drawLine(
                        color = Color.White.copy(alpha = 0.28f),
                        start = Offset(w * 0.15f, h * 0.62f),
                        end = Offset(w * 0.85f, h * 0.62f),
                        strokeWidth = 2.dp.toPx()
                    )
                }
                "arch", "paris", "coast" -> {
                    val archW = w * 0.48f
                    val archH = h * 0.52f
                    val left = (w - archW) / 2f
                    val top = h * 0.26f
                    val archPath = Path().apply {
                        moveTo(left, top + archH)
                        lineTo(left, top + archW * 0.5f)
                        cubicTo(
                            left, top,
                            left + archW, top,
                            left + archW, top + archW * 0.5f
                        )
                        lineTo(left + archW, top + archH)
                    }
                    drawPath(
                        path = archPath,
                        color = Color.White.copy(alpha = 0.26f),
                        style = Stroke(width = 1.6.dp.toPx())
                    )
                }
                "glasses" -> {
                    val lensW = w * 0.22f
                    val lensH = h * 0.14f
                    val cy = h * 0.46f
                    drawRoundRect(
                        color = accent.copy(alpha = 0.38f),
                        topLeft = Offset(w * 0.24f, cy - lensH / 2),
                        size = Size(lensW, lensH),
                        cornerRadius = CornerRadius(lensH * 0.45f)
                    )
                    drawRoundRect(
                        color = accent.copy(alpha = 0.38f),
                        topLeft = Offset(w * 0.54f, cy - lensH / 2),
                        size = Size(lensW, lensH),
                        cornerRadius = CornerRadius(lensH * 0.45f)
                    )
                    drawLine(
                        color = accent.copy(alpha = 0.45f),
                        start = Offset(w * 0.46f, cy - lensH * 0.15f),
                        end = Offset(w * 0.54f, cy - lensH * 0.15f),
                        strokeWidth = 3.dp.toPx()
                    )
                }
                "bag" -> {
                    val bw = w * 0.38f
                    val bh = h * 0.28f
                    val left = (w - bw) / 2f
                    val top = h * 0.44f
                    drawRoundRect(
                        color = accent.copy(alpha = 0.28f),
                        topLeft = Offset(left, top),
                        size = Size(bw, bh),
                        cornerRadius = CornerRadius(14.dp.toPx())
                    )
                    drawArc(
                        color = accent.copy(alpha = 0.4f),
                        startAngle = 180f,
                        sweepAngle = 180f,
                        useCenter = false,
                        topLeft = Offset(left + bw * 0.22f, top - bh * 0.36f),
                        size = Size(bw * 0.56f, bh * 0.72f),
                        style = Stroke(width = 3.dp.toPx())
                    )
                }
                "bottle", "serum" -> {
                    val bw = w * 0.24f
                    val bh = h * 0.34f
                    val left = (w - bw) / 2f
                    val top = h * 0.38f
                    drawRoundRect(
                        color = Color.White.copy(alpha = 0.28f),
                        topLeft = Offset(left, top),
                        size = Size(bw, bh),
                        cornerRadius = CornerRadius(10.dp.toPx())
                    )
                    drawRoundRect(
                        color = accent.copy(alpha = 0.4f),
                        topLeft = Offset(w * 0.44f, top - h * 0.08f),
                        size = Size(w * 0.12f, h * 0.08f),
                        cornerRadius = CornerRadius(4.dp.toPx())
                    )
                }
                "hoops" -> {
                    drawCircle(
                        color = Color.White.copy(alpha = 0.35f),
                        radius = w * 0.18f,
                        center = Offset(w * 0.42f, h * 0.48f),
                        style = Stroke(width = 7.dp.toPx())
                    )
                    drawCircle(
                        color = accent.copy(alpha = 0.28f),
                        radius = w * 0.18f,
                        center = Offset(w * 0.58f, h * 0.52f),
                        style = Stroke(width = 7.dp.toPx())
                    )
                }
                "mountain" -> {
                    val path = Path().apply {
                        moveTo(0f, h * 0.72f)
                        lineTo(w * 0.32f, h * 0.42f)
                        lineTo(w * 0.58f, h * 0.64f)
                        lineTo(w * 0.78f, h * 0.46f)
                        lineTo(w, h * 0.7f)
                        lineTo(w, h)
                        lineTo(0f, h)
                        close()
                    }
                    drawPath(path = path, color = Color.White.copy(alpha = 0.14f))
                }
                else -> {
                    drawCircle(
                        color = Color.White.copy(alpha = 0.22f),
                        radius = w * 0.26f,
                        center = Offset(w * 0.5f, h * 0.48f),
                        style = Stroke(width = 1.4.dp.toPx())
                    )
                }
            }
        }

        if (darkBottomScrim) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color.Transparent,
                                Color.Black.copy(alpha = 0.12f),
                                Color(0xFF1A120D).copy(alpha = 0.68f)
                            )
                        )
                    )
            )
        }
    }
}
