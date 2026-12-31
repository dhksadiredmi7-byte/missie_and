package com.maisie.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import com.maisie.app.data.AppearanceMode
import com.maisie.app.ui.navigation.MaisieNavHost
import com.maisie.app.ui.theme.MaisieTheme
import com.maisie.app.ui.viewmodel.MaisieViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val viewModel: MaisieViewModel = viewModel()
            val state by viewModel.uiState.collectAsState()
            val systemDark = isSystemInDarkTheme()
            val useDark = when (state.appearanceMode) {
                AppearanceMode.SYSTEM -> systemDark
                AppearanceMode.LIGHT -> false
                AppearanceMode.DARK -> true
            }

            MaisieTheme(
                darkTheme = useDark,
                brandConfig = state.brandConfig
            ) {
                MaisieNavHost(viewModel = viewModel)
            }
        }
    }
}
