package com.sonaai.app.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.unit.dp
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.theme.NeonBlue
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.sin

@Composable
fun VoiceVisualizer(
    state: AssistantState,
    audioLevel: Float,
    barCount: Int = 27,
    modifier: Modifier = Modifier
) {
    val transition = rememberInfiniteTransition(label = "visualizer")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(1400, easing = LinearEasing), RepeatMode.Restart),
        label = "phase"
    )

    Canvas(modifier = modifier.fillMaxWidth().height(48.dp)) {
        val step = size.width / barCount
        val barWidth = (step * 0.42f).coerceAtLeast(4f)
        val half = (barCount - 1) / 2f

        for (i in 0 until barCount) {
            val dist = abs(i - half) / half
            val envelope = (1f - dist * 0.78f).coerceAtLeast(0.18f)
            val wave = (sin(phase + i * 0.55f) + 1f) * 0.5f

            val heightFraction = when (state) {
                AssistantState.HELLO_SONA_DETECTED -> (0.55f + wave * 0.45f) * envelope
                AssistantState.LISTENING_TO_USER -> (0.20f + (audioLevel.coerceIn(0.2f, 1f) * wave * 0.80f)) * envelope
                AssistantState.WAITING_FOR_HELLO_SONA -> (0.16f + (audioLevel.coerceIn(0.12f, 0.7f) * wave * 0.50f)) * envelope
                AssistantState.SPEAKING -> (0.22f + wave * 0.78f) * envelope
                AssistantState.PROCESSING -> (0.16f + wave * 0.48f) * envelope
                AssistantState.WAKE_WORD_OFF -> 0.14f + wave * 0.14f * envelope
            }

            val barHeight = (size.height * heightFraction).coerceAtLeast(6f)
            val x = i * step + (step - barWidth) / 2f
            val y = (size.height - barHeight) / 2f

            drawRoundRect(
                color = NeonBlue.copy(alpha = if (state == AssistantState.WAKE_WORD_OFF) 0.45f else 0.92f),
                topLeft = Offset(x, y),
                size = Size(barWidth, barHeight),
                cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f)
            )
        }
    }
}
