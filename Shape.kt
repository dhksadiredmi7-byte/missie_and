package com.maisie.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Shapes
import androidx.compose.ui.unit.dp

fun buildMaisieShapes(roundnessPt: Int): Shapes {
    val base = roundnessPt.coerceIn(8, 28)
    return Shapes(
        small = RoundedCornerShape((base * 0.5f).dp),
        medium = RoundedCornerShape((base * 0.8f).dp),
        large = RoundedCornerShape(base.dp),
        extraLarge = RoundedCornerShape((base * 1.15f).dp)
    )
}
