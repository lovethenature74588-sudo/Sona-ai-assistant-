package com.sonaai.app.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.sonaai.app.R
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.theme.DeepElectricBlue
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.Obsidian

@Composable
fun SonaAvatar(
    state: AssistantState,
    size: Dp = 260.dp,
    modifier: Modifier = Modifier
) {
    val infinite = rememberInfiniteTransition(label = "sonaRings")
    val outerAngle by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            tween(
                durationMillis = if (state == AssistantState.PROCESSING || state == AssistantState.HELLO_SONA_DETECTED) 4200 else 14000,
                easing = LinearEasing
            ),
            RepeatMode.Restart
        ),
        label = "outerAngle"
    )
    val innerAngle by infinite.animateFloat(
        initialValue = 360f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            tween(
                durationMillis = if (
                    state == AssistantState.WAITING_FOR_HELLO_SONA ||
                    state == AssistantState.LISTENING_TO_USER ||
                    state == AssistantState.SPEAKING ||
                    state == AssistantState.HELLO_SONA_DETECTED
                ) 3600 else 9500,
                easing = LinearEasing
            ),
            RepeatMode.Restart
        ),
        label = "innerAngle"
    )
    val pulse by infinite.animateFloat(
        initialValue = 0.94f,
        targetValue = if (state != AssistantState.WAKE_WORD_OFF) 1.09f else 1.0f,
        animationSpec = infiniteRepeatable(tween(850), RepeatMode.Reverse),
        label = "pulse"
    )

    Box(modifier = modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.matchParentSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        NeonBlue.copy(alpha = if (state == AssistantState.HELLO_SONA_DETECTED) 0.45f else 0.25f),
                        DeepElectricBlue.copy(alpha = 0.1f),
                        Color.Transparent
                    )
                ),
                radius = (this.size.minDimension / 2f) * pulse
            )
            rotate(outerAngle) {
                drawArc(
                    color = NeonBlue.copy(alpha = 0.9f),
                    startAngle = 0f,
                    sweepAngle = 110f,
                    useCenter = false,
                    style = Stroke(width = 5f, cap = StrokeCap.Round)
                )
                drawArc(
                    color = DeepElectricBlue.copy(alpha = 0.7f),
                    startAngle = 160f,
                    sweepAngle = 130f,
                    useCenter = false,
                    style = Stroke(width = 4f, cap = StrokeCap.Round)
                )
            }
            rotate(innerAngle) {
                drawArc(
                    color = NeonBlue.copy(alpha = 0.55f),
                    startAngle = 40f,
                    sweepAngle = 80f,
                    useCenter = false,
                    style = Stroke(width = 3f, cap = StrokeCap.Round),
                    size = this.size * 0.86f,
                    topLeft = Offset(this.size.width * 0.07f, this.size.height * 0.07f)
                )
            }
        }

        Image(
            painter = painterResource(id = R.drawable.sona_avatar),
            contentDescription = "SONA AI Avatar",
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .size(size * 0.72f)
                .clip(CircleShape)
                .background(Obsidian)
                .border(1.5.dp, NeonBlue.copy(alpha = 0.65f), CircleShape)
        )
    }
}
