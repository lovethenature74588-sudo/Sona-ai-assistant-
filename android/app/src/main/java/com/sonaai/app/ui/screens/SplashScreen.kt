package com.sonaai.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.components.SonaAvatar
import com.sonaai.app.ui.theme.MutedBlueText
import com.sonaai.app.ui.theme.Obsidian
import com.sonaai.app.ui.theme.SoftIceText
import kotlinx.coroutines.delay

@Composable
fun SplashScreen(onFinished: () -> Unit) {
    LaunchedEffect(Unit) {
        delay(1900)
        onFinished()
    }

    Column(
        modifier = Modifier.fillMaxSize().background(Obsidian),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        SonaAvatar(state = AssistantState.SPEAKING, size = 220.dp)
        Spacer(Modifier.height(28.dp))
        Text(text = "SONA AI", fontSize = 36.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 6.sp, color = SoftIceText)
        Spacer(Modifier.height(8.dp))
        Text(text = "Your intelligent voice companion", fontSize = 14.sp, color = MutedBlueText)
    }
}
