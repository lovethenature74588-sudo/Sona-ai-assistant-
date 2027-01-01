package com.sonaai.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val SonaColorScheme = darkColorScheme(
    primary = NeonBlue,
    onPrimary = Obsidian,
    secondary = DeepElectricBlue,
    onSecondary = SoftIceText,
    background = Obsidian,
    onBackground = SoftIceText,
    surface = SurfaceDark,
    onSurface = SoftIceText,
    surfaceVariant = SurfaceElevated,
    onSurfaceVariant = MutedBlueText,
    outline = NeonBorder,
    error = ErrorRose
)

@Composable
fun SonaAITheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = SonaColorScheme, content = content)
}
