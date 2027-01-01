package com.sonaai.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChatBubble
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.sonaai.app.ui.screens.ChatScreen
import com.sonaai.app.ui.screens.HomeScreen
import com.sonaai.app.ui.screens.SettingsScreen
import com.sonaai.app.ui.screens.SplashScreen
import com.sonaai.app.ui.screens.VoiceScreen
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.Obsidian
import com.sonaai.app.ui.theme.SurfaceDark
import com.sonaai.app.viewmodel.SonaViewModel

enum class SonaTab(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Default.Home),
    CHAT("Chat", Icons.Default.ChatBubble),
    VOICE("Voice", Icons.Default.GraphicEq),
    SETTINGS("Settings", Icons.Default.Settings)
}

@Composable
fun SonaNavHost(
    viewModel: SonaViewModel,
    onStartWakeListening: () -> Unit,
    onStopWakeListening: () -> Unit,
    onOpenBatterySettings: () -> Unit,
    onOpenAppSettings: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    var showSplash by remember { mutableStateOf(true) }
    var currentTab by remember { mutableStateOf(SonaTab.HOME) }

    if (showSplash) {
        SplashScreen(onFinished = { showSplash = false })
        return
    }

    Scaffold(
        containerColor = Obsidian,
        bottomBar = {
            NavigationBar(containerColor = SurfaceDark) {
                SonaTab.entries.forEach { tab ->
                    NavigationBarItem(
                        selected = currentTab == tab,
                        onClick = { currentTab = tab },
                        icon = {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = if (currentTab == tab) NeonBlue else Color.Gray
                            )
                        },
                        label = { Text(tab.label) }
                    )
                }
            }
        }
    ) { padding ->
        val mod = Modifier.padding(padding)
        when (currentTab) {
            SonaTab.HOME -> HomeScreen(
                state = state,
                onStartListening = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onStopListening = viewModel::stopAllListening,
                onStartWakeWord = {
                    viewModel.stopAllListening()
                    onStartWakeListening()
                },
                onStopWakeWord = {
                    onStopWakeListening()
                    viewModel.stopAllListening()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onStopSpeaking = viewModel::stopSpeaking,
                onSendMessage = viewModel::sendMessage,
                modifier = mod
            )
            SonaTab.CHAT -> ChatScreen(
                state = state,
                onMicClick = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onSendMessage = viewModel::sendMessage,
                onClearHistory = viewModel::clearHistory,
                modifier = mod
            )
            SonaTab.VOICE -> VoiceScreen(
                state = state,
                onStartListening = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onStopListening = viewModel::stopAllListening,
                onStartWakeWord = {
                    viewModel.stopAllListening()
                    onStartWakeListening()
                },
                onStopWakeWord = {
                    onStopWakeListening()
                    viewModel.stopAllListening()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onStopSpeaking = viewModel::stopSpeaking,
                onLanguageChange = viewModel::setLanguage,
                modifier = mod
            )
            SonaTab.SETTINGS -> SettingsScreen(
                state = state,
                onLanguageChange = viewModel::setLanguage,
                onToggleMute = viewModel::toggleMuteVoice,
                onSpeechRateChange = viewModel::setSpeechRate,
                onToggleListeningPreference = viewModel::setListeningPreference,
                onOpenBatterySettings = onOpenBatterySettings,
                onOpenAppSettings = onOpenAppSettings,
                onClearHistory = viewModel::clearHistory,
                modifier = mod
            )
        }
    }
}
