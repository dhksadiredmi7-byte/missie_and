package com.maisie.app.ui.screens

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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.maisie.app.data.MaisieRepository
import com.maisie.app.ui.components.EditorialArtwork
import com.maisie.app.ui.components.MaisieScriptWordmark
import com.maisie.app.ui.components.PillPrimaryButton
import kotlinx.coroutines.launch

@Composable
fun OnboardingScreen(onFinished: () -> Unit) {
    val slides = MaisieRepository.onboardingSlides
    val pagerState = rememberPagerState(pageCount = { slides.size })
    val scope = rememberCoroutineScope()
    val isLastPage = pagerState.currentPage == slides.lastIndex

    Box(modifier = Modifier.fillMaxSize()) {
        HorizontalPager(
            state = pagerState,
            modifier = Modifier.fillMaxSize()
        ) { page ->
            val slide = slides[page]
            Box(modifier = Modifier.fillMaxSize()) {
                EditorialArtwork(
                    palette = slide.palette,
                    modifier = Modifier.fillMaxSize(),
                    darkBottomScrim = true
                )
                Column(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 24.dp, vertical = 28.dp)
                ) {
                    Text(
                        text = slide.eyebrow,
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFEBD2B7)
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = slide.title.replace("\\n", "\n"),
                        style = MaterialTheme.typography.displayLarge,
                        color = Color(0xFFFBF7F1)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = slide.body,
                        style = MaterialTheme.typography.bodyLarge,
                        color = Color(0xE6FBF7F1)
                    )
                    Spacer(modifier = Modifier.height(92.dp))
                }
            }
        }

        // Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 24.dp, vertical = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            MaisieScriptWordmark(text = "AmishGhar", color = Color(0xFFFBF7F1), fontSizeSp = 28f)
            if (!isLastPage) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(999.dp))
                        .background(Color(0x40FFFFFF))
                        .clickable(onClick = onFinished)
                        .padding(horizontal = 14.dp, vertical = 7.dp)
                ) {
                    Text(
                        text = "Skip",
                        color = Color(0xFFFBF7F1),
                        style = MaterialTheme.typography.labelMedium
                    )
                }
            }
        }

        // Progress + CTA Footer
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(horizontal = 24.dp, vertical = 24.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.weight(1f).padding(end = 24.dp)
            ) {
                repeat(slides.size) { index ->
                    val active = index <= pagerState.currentPage
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(3.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .background(
                                if (active) Color(0xFFFBF7F1) else Color(0x55FBF7F1)
                            )
                    )
                }
            }
            PillPrimaryButton(
                text = if (isLastPage) "Get started" else "Next",
                trailingIcon = Icons.AutoMirrored.Rounded.ArrowForward,
                onClick = {
                    if (isLastPage) {
                        onFinished()
                    } else {
                        scope.launch { pagerState.animateScrollToPage(pagerState.currentPage + 1) }
                    }
                }
            )
        }
    }
}
