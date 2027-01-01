package com.sonaai.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.SonaUiState
import com.sonaai.app.ui.theme.MutedBlueText
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.SoftIceText

@Composable
fun SettingsScreen(
    state: SonaUiState,
    onLanguageChange: (AppLanguage) -> Unit,
    onToggleMute: () -> Unit,
    onSpeechRateChange: (Float) -> Unit,
    onToggleListeningPreference: (Boolean) -> Unit,
    onOpenBatterySettings: () -> Unit,
    onOpenAppSettings: () -> Unit,
    onClearHistory: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        Text("Settings", color = SoftIceText, fontSize = 24.sp, fontWeight = FontWeight.SemiBold)

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Language", color = SoftIceText, fontWeight = FontWeight.Medium)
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

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text("Auto-speak replies", color = SoftIceText, fontWeight = FontWeight.Medium)
                Text("Read SONA AI answers aloud with female TTS", color = MutedBlueText, fontSize = 12.sp)
            }
            Switch(checked = !state.isVoiceMuted, onCheckedChange = { onToggleMute() })
        }

        Column {
            Text("Speech rate: ${String.format("%.1f", state.speechRate)}x", color = SoftIceText)
            Slider(value = state.speechRate, onValueChange = onSpeechRateChange, valueRange = 0.7f..1.4f)
        }

        HorizontalDivider(color = NeonBlue.copy(alpha = 0.16f))

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Background Assistant & Session", color = SoftIceText, fontWeight = FontWeight.Medium)
            Text(
                text = "Active mic session: ${state.activeSessionOwner.name} · Service running: ${state.isWakeServiceRunning}",
                color = NeonBlue,
                fontSize = 12.sp
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text("Remember listening preference", color = SoftIceText, fontSize = 14.sp)
                    Text(
                        "Saved locally. Never auto-starts the mic after device reboot.",
                        color = MutedBlueText,
                        fontSize = 12.sp
                    )
                }
                Switch(
                    checked = state.listeningPreferenceEnabled,
                    onCheckedChange = onToggleListeningPreference
                )
            }
            Text(
                text = "Microphone permission: ${if (state.micPermissionGranted) "Granted" else "Not granted"}",
                color = MutedBlueText,
                fontSize = 12.sp
            )
            Text(
                text = "Battery optimization: ${if (state.batteryOptimizationIgnored) "Unrestricted" else "Restricted (may pause listening)"}",
                color = MutedBlueText,
                fontSize = 12.sp
            )
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(onClick = onOpenAppSettings, modifier = Modifier.weight(1f)) {
                    Text("Mic Permissions", color = NeonBlue)
                }
                OutlinedButton(onClick = onOpenBatterySettings, modifier = Modifier.weight(1f)) {
                    Text("Battery Guide", color = NeonBlue)
                }
            }
        }

        HorizontalDivider(color = NeonBlue.copy(alpha = 0.16f))

        Button(onClick = onClearHistory) {
            Text("Clear conversation history")
        }
    }
}
