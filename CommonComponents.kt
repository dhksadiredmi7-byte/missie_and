package com.maisie.app.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.outlined.AddCircleOutline
import androidx.compose.material.icons.outlined.Restaurant
import androidx.compose.material.icons.outlined.Storefront
import androidx.compose.material.icons.outlined.Checkroom
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.ShoppingBag
import androidx.compose.material.icons.rounded.AddCircle
import androidx.compose.material.icons.rounded.Restaurant
import androidx.compose.material.icons.rounded.Storefront
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Checkroom
import androidx.compose.material.icons.rounded.DoubleArrow
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.ShoppingBag
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.maisie.app.ui.navigation.MainTab
import com.maisie.app.ui.theme.DarkPhotoPill
import com.maisie.app.ui.theme.GlassBorderLight
import com.maisie.app.ui.theme.GlassOverlayLight
import com.maisie.app.ui.theme.MaisieThemeAccess
import com.maisie.app.ui.theme.SignatureStyle
import com.maisie.app.ui.theme.StarAmber
import com.maisie.app.ui.theme.SuccessGreen
import com.maisie.app.ui.theme.SuccessGreenLight
import kotlin.math.roundToInt

@Composable
fun MaisieScriptWordmark(
    text: String = "Maisie",
    color: Color = MaisieThemeAccess.tokens.textPrimary,
    fontSizeSp: Float = 28f,
    modifier: Modifier = Modifier
) {
    Text(
        text = text,
        style = SignatureStyle.copy(fontSize = fontSizeSp.sp, color = color),
        modifier = modifier
    )
}

@Composable
fun GlassCircleButton(
    icon: ImageVector,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    tint: Color = Color(0xFF241A14),
    size: Dp = 40.dp,
    badgeCount: Int = 0
) {
    val tokens = MaisieThemeAccess.tokens
    Box(modifier = modifier) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(size)
                .clip(CircleShape)
                .background(if (tokens.isDark) Color(0xAA241C16) else GlassOverlayLight)
                .border(1.dp, if (tokens.isDark) Color(0x44FFFFFF) else GlassBorderLight, CircleShape)
                .clickable(onClick = onClick)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = contentDescription,
                tint = if (tokens.isDark && tint == Color(0xFF241A14)) tokens.textPrimary else tint,
                modifier = Modifier.size(20.dp)
            )
        }
        if (badgeCount > 0) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(18.dp)
                    .clip(CircleShape)
                    .background(tokens.badgeAlert)
            ) {
                Text(
                    text = if (badgeCount > 9) "9+" else "$badgeCount",
                    color = if (tokens.isDark) Color(0xFF1E1611) else Color.White,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
fun SaveHeartButton(
    isSaved: Boolean,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 34.dp
) {
    val tokens = MaisieThemeAccess.tokens
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(if (tokens.isDark) Color(0xB81E1814) else Color(0xCCFBF7F1))
            .clickable(onClick = onToggle)
    ) {
        Icon(
            imageVector = if (isSaved) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
            contentDescription = if (isSaved) "Remove from saved" else "Save",
            tint = if (isSaved) tokens.badgeAlert else tokens.textPrimary,
            modifier = Modifier.size(17.dp)
        )
    }
}

@Composable
fun PillPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    trailingIcon: ImageVector? = null,
    height: Dp = 52.dp
) {
    val tokens = MaisieThemeAccess.tokens
    Button(
        onClick = onClick,
        enabled = enabled,
        shape = RoundedCornerShape(999.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = tokens.primary,
            contentColor = tokens.onPrimary,
            disabledContainerColor = tokens.surfaceAlt,
            disabledContentColor = tokens.textSecondary
        ),
        elevation = ButtonDefaults.buttonElevation(defaultElevation = 4.dp, pressedElevation = 1.dp),
        modifier = modifier
            .height(height)
            .shadow(
                elevation = if (enabled) 10.dp else 0.dp,
                shape = RoundedCornerShape(999.dp),
                ambientColor = tokens.primary.copy(alpha = tokens.glowAlpha),
                spotColor = tokens.primary.copy(alpha = tokens.glowAlpha)
            )
    ) {
        Text(text = text, style = MaterialTheme.typography.labelLarge)
        if (trailingIcon != null) {
            Spacer(modifier = Modifier.width(8.dp))
            Icon(
                imageVector = trailingIcon,
                contentDescription = null,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

@Composable
fun FilterChipRow(
    items: List<String>,
    selected: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = MaisieThemeAccess.tokens
    LazyRow(
        modifier = modifier,
        contentPadding = PaddingValues(horizontal = 20.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        items(items) { label ->
            val isSelected = label == selected
            Surface(
                shape = RoundedCornerShape(999.dp),
                color = if (isSelected) tokens.primary else tokens.surface,
                border = if (isSelected) null else BorderStroke(1.dp, tokens.border),
                modifier = Modifier.clickable { onSelect(label) }
            ) {
                Text(
                    text = label,
                    color = if (isSelected) tokens.onPrimary else tokens.textPrimary,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 9.dp)
                )
            }
        }
    }
}

@Composable
fun RatingRow(rating: Double, reviewCount: Int? = null, modifier: Modifier = Modifier) {
    val tokens = MaisieThemeAccess.tokens
    Row(verticalAlignment = Alignment.CenterVertically, modifier = modifier) {
        Icon(
            imageVector = Icons.Rounded.Star,
            contentDescription = null,
            tint = StarAmber,
            modifier = Modifier.size(14.dp)
        )
        Spacer(modifier = Modifier.width(3.dp))
        Text(
            text = String.format("%.1f", rating),
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.SemiBold,
            color = tokens.textPrimary
        )
        if (reviewCount != null) {
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = "($reviewCount)",
                style = MaterialTheme.typography.bodySmall,
                color = tokens.textSecondary
            )
        }
    }
}

@Composable
fun PhotoPillBadge(text: String, modifier: Modifier = Modifier) {
    Box(
        modifier = modifier
            .clip(RoundedCornerShape(999.dp))
            .background(DarkPhotoPill)
            .padding(horizontal = 10.dp, vertical = 4.dp)
    ) {
        Text(
            text = text,
            color = Color(0xFFFBF7F1),
            style = MaterialTheme.typography.labelSmall,
            letterSpacing = 0.8.sp
        )
    }
}

@Composable
fun FloatingBottomNavBar(
    currentTab: MainTab,
    cartCount: Int,
    onSelectTab: (MainTab) -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = MaisieThemeAccess.tokens
    Box(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 24.dp, vertical = 14.dp),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            shape = RoundedCornerShape(999.dp),
            color = if (tokens.isDark) Color(0xF0221B16) else Color(0xF2FBF7F1),
            border = BorderStroke(1.dp, tokens.border),
            shadowElevation = 12.dp
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                MainTab.entries.forEach { tab ->
                    val selected = tab == currentTab
                    val icon = when (tab) {
                        MainTab.HOME -> if (selected) Icons.Rounded.Home else Icons.Outlined.Home
                        MainTab.LOOKS -> if (selected) Icons.Rounded.Checkroom else Icons.Outlined.Checkroom
                        MainTab.JOURNAL -> if (selected) Icons.Rounded.Restaurant else Icons.Outlined.Restaurant
                        MainTab.SHOP -> if (selected) Icons.Rounded.AddCircle else Icons.Outlined.AddCircleOutline
                        MainTab.ME -> if (selected) Icons.Rounded.Storefront else Icons.Outlined.Storefront
                    }
                    Box(contentAlignment = Alignment.Center) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(if (selected) tokens.primary else Color.Transparent)
                                .clickable { onSelectTab(tab) }
                        ) {
                            Icon(
                                imageVector = icon,
                                contentDescription = tab.label,
                                tint = if (selected) tokens.onPrimary else tokens.textSecondary,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        if (false && tab == MainTab.SHOP && cartCount > 0) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .offset(x = (-2).dp, y = 2.dp)
                                    .size(16.dp)
                                    .clip(CircleShape)
                                    .background(tokens.badgeAlert)
                            ) {
                                Text(
                                    text = "$cartCount",
                                    color = if (tokens.isDark) Color(0xFF1E1611) else Color.White,
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun AddedToBagBanner(
    visible: Boolean,
    itemCount: Int,
    onViewBag: () -> Unit,
    modifier: Modifier = Modifier
) {
    AnimatedVisibility(
        visible = visible,
        enter = slideInVertically { it } + fadeIn(),
        exit = slideOutVertically { it } + fadeOut(),
        modifier = modifier
    ) {
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = SuccessGreen,
            shadowElevation = 8.dp,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .clickable(onClick = onViewBag)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Rounded.CheckCircle,
                    contentDescription = null,
                    tint = SuccessGreenLight,
                    modifier = Modifier.size(20.dp)
                )
                Spacer(modifier = Modifier.width(10.dp))
                Text(
                    text = "$itemCount ${if (itemCount == 1) "piece" else "pieces"} in your bag",
                    color = Color.White,
                    style = MaterialTheme.typography.labelLarge,
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = "View bag",
                    color = SuccessGreenLight,
                    style = MaterialTheme.typography.labelMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Icon(
                    imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowRight,
                    contentDescription = null,
                    tint = SuccessGreenLight,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}

@Composable
fun SlideToPayBar(
    label: String,
    onConfirmed: () -> Unit,
    modifier: Modifier = Modifier
) {
    val tokens = MaisieThemeAccess.tokens
    val density = LocalDensity.current
    val knobSize = 52.dp
    val trackPadding = 4.dp

    BoxWithConstraints(
        modifier = modifier
            .fillMaxWidth()
            .height(60.dp)
            .clip(RoundedCornerShape(999.dp))
            .background(tokens.primary)
            .padding(trackPadding)
    ) {
        val maxOffsetPx = with(density) { (maxWidth - knobSize).toPx().coerceAtLeast(1f) }
        var offsetX by remember { mutableFloatStateOf(0f) }
        val progress = (offsetX / maxOffsetPx).coerceIn(0f, 1f)

        Text(
            text = label,
            color = tokens.onPrimary.copy(alpha = (1f - progress * 1.4f).coerceIn(0f, 1f)),
            style = MaterialTheme.typography.labelLarge,
            modifier = Modifier.align(Alignment.Center)
        )

        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .offset { IntOffset(offsetX.roundToInt(), 0) }
                .size(knobSize)
                .clip(CircleShape)
                .background(tokens.onPrimary)
                .draggable(
                    orientation = Orientation.Horizontal,
                    state = rememberDraggableState { delta ->
                        offsetX = (offsetX + delta).coerceIn(0f, maxOffsetPx)
                    },
                    onDragStopped = {
                        if (offsetX >= maxOffsetPx * 0.78f) {
                            offsetX = maxOffsetPx
                            onConfirmed()
                        } else {
                            offsetX = 0f
                        }
                    }
                )
        ) {
            Icon(
                imageVector = Icons.Rounded.DoubleArrow,
                contentDescription = "Slide to pay",
                tint = tokens.primary,
                modifier = Modifier.size(22.dp)
            )
        }
    }
}

@Composable
fun SectionHeader(
    eyebrow: String? = null,
    title: String,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val tokens = MaisieThemeAccess.tokens
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Bottom,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Column(modifier = Modifier.weight(1f)) {
            if (eyebrow != null) {
                Text(
                    text = eyebrow.uppercase(),
                    style = MaterialTheme.typography.labelSmall,
                    color = tokens.secondary
                )
                Spacer(modifier = Modifier.height(2.dp))
            }
            Text(
                text = title,
                style = MaterialTheme.typography.headlineMedium,
                color = tokens.textPrimary
            )
        }
        if (actionLabel != null && onAction != null) {
            Text(
                text = actionLabel,
                style = MaterialTheme.typography.labelMedium,
                color = tokens.secondary,
                modifier = Modifier
                    .clickable(onClick = onAction)
                    .padding(vertical = 4.dp)
            )
        }
    }
}
