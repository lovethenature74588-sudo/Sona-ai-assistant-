package com.sonaai.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.MicOff
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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
fun HomeScreen(
    state: SonaUiState,
    onStartListening: () -> Unit,
    onStopListening: () -> Unit,
    onStartWakeWord: () -> Unit,
    onStopWakeWord: () -> Unit,
    onToggleMute: () -> Unit,
    onStopSpeaking: () -> Unit,
    onSendMessage: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var draft by remember { mutableStateOf("") }
    val latestReply = state.messages.lastOrNull { !it.isUser }?.text
    val isCommandListening = state.assistantState == AssistantState.LISTENING_TO_USER
    val isWakeArmed = state.assistantState == AssistantState.WAITING_FOR_HELLO_SONA || state.isWakeServiceRunning
    val isProcessing = state.assistantState == AssistantState.PROCESSING

    val stateLabel = when (state.assistantState) {
        AssistantState.WAKE_WORD_OFF -> "Wake Word OFF"
        AssistantState.WAITING_FOR_HELLO_SONA -> "Waiting for Hello Sona"
        AssistantState.HELLO_SONA_DETECTED -> "Hello Sona Detected"
        AssistantState.LISTENING_TO_USER -> "Listening to User"
        AssistantState.PROCESSING -> "Processing"
        AssistantState.SPEAKING -> "Speaking"
    }

    Column(
        modifier = modifier.fillMaxSize().padding(horizontal = 20.dp, vertical = 16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(text = stateLabel, color = MutedBlueText, fontSize = 13.sp)
            Text(text = "SONA AI", color = SoftIceText, fontSize = 26.sp, fontWeight = FontWeight.SemiBold)
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            SonaAvatar(state = state.assistantState, size = 270.dp)
            Spacer(Modifier.height(14.dp))
            VoiceVisualizer(state = state.assistantState, audioLevel = state.audioLevel, modifier = Modifier.padding(horizontal = 20.dp))
            Spacer(Modifier.height(14.dp))
            if (isProcessing) {
                CircularProgressIndicator(color = NeonBlue, strokeWidth = 2.dp, modifier = Modifier.size(22.dp))
                Spacer(Modifier.height(8.dp))
            }
            Text(
                text = when (state.assistantState) {
                    AssistantState.HELLO_SONA_DETECTED -> "Ji Babu, main sun rahi hoon. Boliye jaan."
                    else -> state.interimTranscript.ifBlank { latestReply ?: "Say \"Hello Sona\" or tap Start Listening." }
                },
                color = SoftIceText,
                fontSize = 15.sp,
                textAlign = TextAlign.Center
            )
            state.errorMessage?.let { err ->
                Spacer(Modifier.height(6.dp))
                Text(text = err, color = ErrorRose, fontSize = 12.sp, textAlign = TextAlign.Center)
            }
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxWidth()) {
            androidx.compose.material3.TextButton(
                onClick = { if (isWakeArmed) onStopWakeWord() else onStartWakeWord() }
            ) {
                Text(
                    text = if (isWakeArmed) "Stop Wake Word" else "Start Wake Word",
                    color = if (isWakeArmed) ErrorRose else NeonBlue,
                    fontSize = 13.sp
                )
            }
            Spacer(Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onToggleMute) {
                    Icon(
                        imageVector = if (state.isVoiceMuted) Icons.Default.VolumeOff else Icons.Default.VolumeUp,
                        contentDescription = if (state.isVoiceMuted) "Unmute Voice" else "Mute Voice",
                        tint = if (state.isVoiceMuted) ErrorRose else NeonBlue
                    )
                }

                FloatingActionButton(
                    onClick = { if (isCommandListening) onStopListening() else onStartListening() },
                    shape = CircleShape,
                    containerColor = NeonBlue,
                    contentColor = Obsidian,
                    modifier = Modifier.size(64.dp)
                ) {
                    Icon(
                        imageVector = if (isCommandListening) Icons.Default.MicOff else Icons.Default.Mic,
                        contentDescription = if (isCommandListening) "Stop Listening" else "Start Listening",
                        modifier = Modifier.size(28.dp)
                    )
                }

                IconButton(onClick = onStopSpeaking, enabled = state.assistantState == AssistantState.SPEAKING) {
                    Icon(Icons.Default.Stop, contentDescription = "Stop Voice", tint = NeonBlue)
                }
            }
            Spacer(Modifier.height(14.dp))
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = { Text("Message SONA AI…") },
                    shape = RoundedCornerShape(18.dp),
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                IconButton(onClick = {
                    onSendMessage(draft)
                    if (draft.isNotBlank()) draft = ""
                }) {
                    Icon(Icons.Default.Send, contentDescription = "Send", tint = NeonBlue)
                }
            }
        }
    }
}
