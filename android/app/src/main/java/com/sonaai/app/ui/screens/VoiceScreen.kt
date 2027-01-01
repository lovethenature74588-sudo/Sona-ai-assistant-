package com.sonaai.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.AssistantState
import com.sonaai.app.model.SonaUiState
import com.sonaai.app.ui.components.SonaAvatar
import com.sonaai.app.ui.components.VoiceVisualizer
import com.sonaai.app.ui.theme.ErrorRose
import com.sonaai.app.ui.theme.MutedBlueText
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.Obsidian
import com.sonaai.app.ui.theme.SoftIceText

@Composable
fun VoiceScreen(
    state: SonaUiState,
    onStartListening: () -> Unit,
    onStopListening: () -> Unit,
    onStartWakeWord: () -> Unit,
    onStopWakeWord: () -> Unit,
    onToggleMute: () -> Unit,
    onStopSpeaking: () -> Unit,
    onLanguageChange: (AppLanguage) -> Unit,
    modifier: Modifier = Modifier
) {
    val isWakeArmed = state.assistantState == AssistantState.WAITING_FOR_HELLO_SONA || state.isWakeServiceRunning
    val isCommandListening = state.assistantState == AssistantState.LISTENING_TO_USER
    val statusText = when (state.assistantState) {
        AssistantState.WAKE_WORD_OFF -> "Wake Word OFF"
        AssistantState.WAITING_FOR_HELLO_SONA -> "Waiting for Hello Sona"
        AssistantState.HELLO_SONA_DETECTED -> "Hello Sona Detected"
        AssistantState.LISTENING_TO_USER -> "Listening to User"
        AssistantState.PROCESSING -> "Processing"
        AssistantState.SPEAKING -> "Speaking"
    }

    Column(
        modifier = modifier.fillMaxSize().padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(text = statusText, color = NeonBlue, fontWeight = FontWeight.SemiBold)
            Text(
                text = if (state.isWakeServiceRunning) {
                    if (state.isScreenLocked) "Foreground service active · Screen locked" else "Microphone active · Single session lock"
                } else {
                    "Speech-Recognition Fallback (foreground service)"
                },
                color = MutedBlueText
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                AppLanguage.entries.forEach { lang ->
                    FilterChip(
                        selected = state.language == lang,
                        onClick = { onLanguageChange(lang) },
                        label = { Text(lang.displayName) }
                    )
                }
            }
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            SonaAvatar(state = state.assistantState, size = 270.dp)
            Spacer(Modifier.height(16.dp))
            VoiceVisualizer(state = state.assistantState, audioLevel = state.audioLevel, barCount = 33)
            Spacer(Modifier.height(14.dp))
            if (state.rebootedSinceLastSession) {
                Text(
                    text = "Device restarted. Microphone stayed off for privacy. Tap Start Wake Word to resume.",
                    color = MutedBlueText,
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(8.dp))
            }
            Text(
                text = when (state.assistantState) {
                    AssistantState.HELLO_SONA_DETECTED -> "Ji Babu, main sun rahi hoon. Boliye jaan."
                    AssistantState.WAITING_FOR_HELLO_SONA -> state.interimTranscript.ifBlank { "Waiting for \"Hello Sona\"…" }
                    AssistantState.LISTENING_TO_USER -> state.interimTranscript.ifBlank { "Listening to User…" }
                    else -> state.messages.lastOrNull { !it.isUser }?.text ?: "Tap Start Wake Word for \"Hello Sona\" or use Start Listening below."
                },
                color = SoftIceText,
                textAlign = TextAlign.Center
            )
            state.errorMessage?.let { err ->
                Spacer(Modifier.height(8.dp))
                Text(text = err, color = ErrorRose, textAlign = TextAlign.Center)
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = onStartWakeWord,
                    enabled = !isWakeArmed,
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NeonBlue, contentColor = Obsidian),
                    modifier = Modifier.weight(1f).height(52.dp)
                ) {
                    Text("Start Wake Word")
                }

                OutlinedButton(
                    onClick = onStopWakeWord,
                    enabled = isWakeArmed || state.assistantState == AssistantState.HELLO_SONA_DETECTED,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.weight(1f).height(52.dp)
                ) {
                    Text("Stop Wake Word", color = SoftIceText)
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = { if (isCommandListening) onStopListening() else onStartListening() },
                    modifier = Modifier.weight(1f)
                ) {
                    Text(if (isCommandListening) "Stop Listening" else "Start Listening", color = NeonBlue)
                }
                OutlinedButton(onClick = onToggleMute, modifier = Modifier.weight(1f)) {
                    Text(if (state.isVoiceMuted) "Unmute Voice" else "Mute Voice", color = MutedBlueText)
                }
                OutlinedButton(
                    onClick = onStopSpeaking,
                    enabled = state.assistantState == AssistantState.SPEAKING,
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Stop Voice", color = MutedBlueText)
                }
            }
        }
    }
}
