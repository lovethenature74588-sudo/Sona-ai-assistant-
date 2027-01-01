package com.sonaai.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.CircularProgressIndicator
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
import androidx.compose.ui.unit.dp
import com.sonaai.app.model.AssistantState
import com.sonaai.app.model.SonaUiState
import com.sonaai.app.ui.theme.DeepElectricBlue
import com.sonaai.app.ui.theme.ErrorRose
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.SoftIceText
import com.sonaai.app.ui.theme.SurfaceElevated

@Composable
fun ChatScreen(
    state: SonaUiState,
    onMicClick: () -> Unit,
    onToggleMute: () -> Unit,
    onSendMessage: (String) -> Unit,
    onClearHistory: () -> Unit,
    modifier: Modifier = Modifier
) {
    var draft by remember { mutableStateOf("") }

    Column(modifier = modifier.fillMaxSize().padding(16.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Chat", color = SoftIceText, fontWeight = FontWeight.SemiBold)
            Row {
                IconButton(onClick = onToggleMute) {
                    Icon(
                        imageVector = if (state.isVoiceMuted) Icons.Default.VolumeOff else Icons.Default.VolumeUp,
                        contentDescription = if (state.isVoiceMuted) "Unmute Voice" else "Mute Voice",
                        tint = if (state.isVoiceMuted) ErrorRose else NeonBlue
                    )
                }
                IconButton(onClick = onClearHistory) {
                    Icon(Icons.Default.Delete, contentDescription = "Clear chat", tint = NeonBlue)
                }
            }
        }

        LazyColumn(modifier = Modifier.weight(1f).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(state.messages, key = { it.id }) { msg ->
                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = if (msg.isUser) Alignment.CenterEnd else Alignment.CenterStart
                ) {
                    Text(
                        text = msg.text,
                        color = if (msg.isError) ErrorRose else SoftIceText,
                        modifier = Modifier
                            .background(if (msg.isUser) DeepElectricBlue else SurfaceElevated, RoundedCornerShape(16.dp))
                            .padding(horizontal = 14.dp, vertical = 10.dp)
                    )
                }
            }
            if (state.assistantState == AssistantState.PROCESSING) {
                item {
                    CircularProgressIndicator(color = NeonBlue, strokeWidth = 2.dp, modifier = Modifier.padding(8.dp).size(22.dp))
                }
            }
        }

        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(top = 10.dp)) {
            IconButton(onClick = onMicClick) {
                Icon(Icons.Default.Mic, contentDescription = "Start Listening", tint = NeonBlue)
            }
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
