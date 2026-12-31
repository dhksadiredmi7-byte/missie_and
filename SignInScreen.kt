package com.maisie.app.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.MailOutline
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Visibility
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import coil.compose.SubcomposeAsyncImage
import com.maisie.app.data.EditorialPalette
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.components.PhotoPillBadge
import com.maisie.app.ui.components.PillPrimaryButton
import com.maisie.app.ui.theme.MaisieThemeAccess
import kotlinx.coroutines.delay

private data class LoginSlide(
    val label: String,
    val imageUrl: String,
    val fallbackPalette: EditorialPalette
)

private val loginSlides = listOf(
    LoginSlide(
        label = "Clothes",
        imageUrl = "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80",
        fallbackPalette = EditorialPalette(0xFF4B3A2E, 0xFF8C725D, 0xFFD9C3AE, 0xFFF4EDE4, "trench")
    ),
    LoginSlide(
        label = "Men",
        imageUrl = "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
        fallbackPalette = EditorialPalette(0xFF232B33, 0xFF4F5D6B, 0xFFB8C0C7, 0xFFF4EDE4, "tailor")
    ),
    LoginSlide(
        label = "Women",
        imageUrl = "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
        fallbackPalette = EditorialPalette(0xFF5D3D30, 0xFF9F715D, 0xFFE5CEBE, 0xFFFBF7F1, "evening")
    )
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SignInScreen(onSignedIn: (String) -> Unit) {
    val tokens = MaisieThemeAccess.tokens
    var isCreateMode by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("admin@amish.app") }
    var password by remember { mutableStateOf("goodmood") }
    var fullName by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var errorText by remember { mutableStateOf<String?>(null) }
    var showForgotSheet by remember { mutableStateOf(false) }
    var resetEmail by remember { mutableStateOf("admin@amish.app") }
    var resetSent by remember { mutableStateOf(false) }
    var entered by remember { mutableStateOf(false) }

    var activeSlideIndex by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        entered = true
        while (true) {
            delay(3200)
            activeSlideIndex = (activeSlideIndex + 1) % loginSlides.size
        }
    }

    val motion = rememberInfiniteTransition(label = "login_motion")
    val zoom by motion.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.12f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 4800, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "login_zoom"
    )
    val neonGlow by motion.animateFloat(
        initialValue = 0.25f,
        targetValue = 0.72f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "login_neon"
    )

    val heroDarkBg = Color(0xFF1A1410)
    val neonAmber = Color(0xFFE0A458)

    Box(modifier = Modifier.fillMaxSize().background(heroDarkBg)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(312.dp)
        ) {
            Column(
                modifier = Modifier
                    .weight(0.46f)
                    .fillMaxHeight()
                    .background(heroDarkBg)
                    .statusBarsPadding()
                    .padding(start = 22.dp, end = 10.dp, top = 16.dp, bottom = 54.dp),
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                AnimatedVisibility(
                    visible = entered,
                    enter = fadeIn(tween(650)) + slideInVertically(tween(650)) { -24 }
                ) {
                    MaisieScriptWordmark(
                        text = "Amish Ghar",
                        color = Color(0xFFFBF7F1),
                        fontSizeSp = 28f
                    )
                }
                AnimatedVisibility(
                    visible = entered,
                    enter = fadeIn(tween(750)) + slideInVertically(tween(750)) { 28 }
                ) {
                    Column {
                        Text(
                            text = "Welcome back,\nlovely",
                            style = MaterialTheme.typography.headlineLarge,
                            color = Color(0xFFFBF7F1)
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            loginSlides.forEachIndexed { index, _ ->
                                val isActive = index == activeSlideIndex
                                Box(
                                    modifier = Modifier
                                        .width(if (isActive) 20.dp else 6.dp)
                                        .height(6.dp)
                                        .clip(CircleShape)
                                        .background(
                                            if (isActive) neonAmber else Color(0x55FBF7F1)
                                        )
                                        .shadow(if (isActive) 8.dp else 0.dp, CircleShape, spotColor = neonAmber)
                                        .clickable { activeSlideIndex = index }
                                )
                            }
                        }
                    }
                }
            }

            Box(
                modifier = Modifier
                    .weight(0.54f)
                    .fillMaxHeight()
            ) {
                Crossfade(
                    targetState = activeSlideIndex,
                    animationSpec = tween(durationMillis = 850),
                    label = "login_image_transition"
                ) { index ->
                    val slide = loginSlides[index]
                    Box(modifier = Modifier.fillMaxSize()) {
                        SubcomposeAsyncImage(
                            model = slide.imageUrl,
                            contentDescription = slide.label,
                            contentScale = ContentScale.Crop,
                            loading = {
                                EditorialArtwork(
                                    palette = slide.fallbackPalette,
                                    darkBottomScrim = true,
                                    modifier = Modifier.fillMaxSize()
                                )
                            },
                            error = {
                                EditorialArtwork(
                                    palette = slide.fallbackPalette,
                                    darkBottomScrim = true,
                                    modifier = Modifier.fillMaxSize()
                                )
                            },
                            modifier = Modifier
                                .fillMaxSize()
                                .graphicsLayer {
                                    scaleX = zoom
                                    scaleY = zoom
                                }
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.horizontalGradient(
                                        colors = listOf(
                                            heroDarkBg.copy(alpha = 0.88f),
                                            Color.Transparent
                                        ),
                                        startX = 0f,
                                        endX = 120f
                                    )
                                )
                        )
                        PhotoPillBadge(
                            text = slide.label.uppercase(),
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .statusBarsPadding()
                                .padding(top = 16.dp, end = 14.dp)
                                .border(1.dp, neonAmber.copy(alpha = neonGlow * 0.8f), RoundedCornerShape(999.dp))
                        )
                    }
                }
            }
        }

        AnimatedVisibility(
            visible = entered,
            enter = fadeIn(tween(550)) + slideInVertically(tween(550)) { it / 5 },
            modifier = Modifier
                .fillMaxSize()
                .padding(top = 262.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(topStart = tokens.modalRadius, topEnd = tokens.modalRadius),
                color = tokens.surface,
                border = BorderStroke(1.dp, neonAmber.copy(alpha = neonGlow * 0.35f)),
                modifier = Modifier.fillMaxSize()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .navigationBarsPadding()
                        .padding(horizontal = 24.dp, vertical = 28.dp)
                ) {
                    Text(
                        text = if (isCreateMode) "Create account" else "Sign in",
                        style = MaterialTheme.typography.headlineLarge,
                        color = tokens.textPrimary
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = if (isCreateMode) "Save your favourite looks and shop in a tap."
                        else "Pick up where you left off: your saved looks, orders and food.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = tokens.textSecondary
                    )

                    Spacer(modifier = Modifier.height(22.dp))

                    val fieldColors = OutlinedTextFieldDefaults.colors(
                        focusedBorderColor = neonAmber,
                        unfocusedBorderColor = tokens.border,
                        focusedContainerColor = tokens.background,
                        unfocusedContainerColor = tokens.background,
                        focusedTextColor = tokens.textPrimary,
                        unfocusedTextColor = tokens.textPrimary
                    )

                    if (isCreateMode) {
                        Text("Full name", style = MaterialTheme.typography.labelMedium, color = tokens.textSecondary)
                        Spacer(modifier = Modifier.height(6.dp))
                        OutlinedTextField(
                            value = fullName,
                            onValueChange = { fullName = it },
                            placeholder = { Text("Your name") },
                            singleLine = true,
                            shape = RoundedCornerShape(14.dp),
                            colors = fieldColors,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Spacer(modifier = Modifier.height(14.dp))
                    }

                    Text("Email", style = MaterialTheme.typography.labelMedium, color = tokens.textSecondary)
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = email,
                        onValueChange = {
                            email = it
                            errorText = null
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Outlined.MailOutline,
                                contentDescription = null,
                                tint = tokens.textSecondary,
                                modifier = Modifier.size(20.dp)
                            )
                        },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    Text("Password", style = MaterialTheme.typography.labelMedium, color = tokens.textSecondary)
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = password,
                        onValueChange = {
                            password = it
                            errorText = null
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Outlined.Lock,
                                contentDescription = null,
                                tint = tokens.textSecondary,
                                modifier = Modifier.size(20.dp)
                            )
                        },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        colors = fieldColors,
                        visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                        trailingIcon = {
                            IconButton(onClick = { showPassword = !showPassword }) {
                                Icon(
                                    imageVector = if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                    contentDescription = "Toggle password",
                                    tint = tokens.textSecondary
                                )
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (errorText != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(errorText.orEmpty(), color = tokens.badgeAlert, style = MaterialTheme.typography.bodySmall)
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            shape = RoundedCornerShape(999.dp),
                            color = tokens.surfaceAlt,
                            modifier = Modifier.clickable {
                                email = ""
                                password = ""
                                errorText = null
                            }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Rounded.Close, null, tint = tokens.textPrimary, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Clear", style = MaterialTheme.typography.labelMedium, color = tokens.textPrimary)
                            }
                        }

                        if (!isCreateMode) {
                            TextButton(onClick = {
                                resetSent = false
                                showForgotSheet = true
                            }) {
                                Text("Forgot password?", color = tokens.textSecondary, style = MaterialTheme.typography.labelMedium)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    PillPrimaryButton(
                        text = if (isCreateMode) "Create account" else "Sign in",
                        trailingIcon = Icons.AutoMirrored.Rounded.ArrowForward,
                        onClick = {
                            when {
                                email.isBlank() || !email.contains("@") -> errorText = "Enter a valid email address."
                                password.length < 4 -> errorText = "Password must be at least 4 characters."
                                else -> onSignedIn(email.trim())
                            }
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .shadow(16.dp, RoundedCornerShape(999.dp), spotColor = neonAmber.copy(alpha = neonGlow))
                    )

                    Spacer(modifier = Modifier.height(18.dp))

                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = tokens.background,
                        border = BorderStroke(1.dp, tokens.border),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                isCreateMode = !isCreateMode
                                errorText = null
                            }
                    ) {
                        Row(
                            modifier = Modifier.padding(vertical = 14.dp),
                            horizontalArrangement = Arrangement.Center
                        ) {
                            Text(
                                text = if (isCreateMode) "Already have an account? " else "New here? ",
                                style = MaterialTheme.typography.bodyMedium,
                                color = tokens.textSecondary
                            )
                            Text(
                                text = if (isCreateMode) "Sign in" else "Create an account",
                                style = MaterialTheme.typography.bodyMedium,
                                color = tokens.secondary
                            )
                        }
                    }
                }
            }
        }
    }

    if (showForgotSheet) {
        ModalBottomSheet(onDismissRequest = { showForgotSheet = false }, containerColor = tokens.surface) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 24.dp, vertical = 12.dp)
            ) {
                Text("Reset password", style = MaterialTheme.typography.headlineMedium, color = tokens.textPrimary)
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    if (resetSent) "Reset link sent to $resetEmail (demo mode)." else "Enter the email linked to your account.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = tokens.textSecondary
                )
                Spacer(modifier = Modifier.height(16.dp))
                if (!resetSent) {
                    OutlinedTextField(
                        value = resetEmail,
                        onValueChange = { resetEmail = it },
                        label = { Text("Email") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    PillPrimaryButton("Send reset link", { resetSent = true }, Modifier.fillMaxWidth())
                } else {
                    PillPrimaryButton("Done", { showForgotSheet = false }, Modifier.fillMaxWidth())
                }
                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }
}
