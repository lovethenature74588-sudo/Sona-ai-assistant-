package com.sonaai.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModelProvider
import com.sonaai.app.service.BatteryOptimizationHelper
import com.sonaai.app.service.WakeWordForegroundService
import com.sonaai.app.ui.navigation.SonaNavHost
import com.sonaai.app.ui.theme.SonaAITheme
import com.sonaai.app.viewmodel.SonaViewModel
import com.sonaai.app.viewmodel.SonaViewModelFactory

class MainActivity : ComponentActivity() {
    private lateinit var viewModel: SonaViewModel

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { results ->
        val micGranted = results[Manifest.permission.RECORD_AUDIO] == true ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
        refreshSystemStatus()
        if (micGranted) {
            viewModel.setListeningPreference(true)
            WakeWordForegroundService.start(this, viewModel.uiState.value.language)
        } else {
            viewModel.onMicrophonePermissionDenied()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as SonaApp
        viewModel = ViewModelProvider(
            this,
            SonaViewModelFactory(
                preferences = app.preferences,
                aiRepository = app.aiRepository,
                speechRecognizer = app.speechRecognizer,
                textToSpeech = app.textToSpeech,
                phoneControl = app.phoneControlManager
            )
        )[SonaViewModel::class.java]

        refreshSystemStatus()

        setContent {
            SonaAITheme {
                SonaNavHost(
                    viewModel = viewModel,
                    onStartWakeListening = { requestPermissionsAndStartWake() },
                    onStopWakeListening = {
                        WakeWordForegroundService.stop(this)
                        viewModel.stopAllListening()
                    },
                    onOpenBatterySettings = {
                        BatteryOptimizationHelper.openBatteryOptimizationSettings(this)
                    },
                    onOpenAppSettings = {
                        BatteryOptimizationHelper.openAppDetailsSettings(this)
                    }
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        refreshSystemStatus()
    }

    private fun refreshSystemStatus() {
        val micGranted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED
        val ignoringBattery = BatteryOptimizationHelper.isIgnoringBatteryOptimizations(this)
        viewModel.refreshEnvironmentStatus(
            micGranted = micGranted,
            batteryOptimizationIgnored = ignoringBattery
        )
    }

    private fun requestPermissionsAndStartWake() {
        val needed = mutableListOf<String>()
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.RECORD_AUDIO)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            needed.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        if (needed.isEmpty()) {
            viewModel.setListeningPreference(true)
            WakeWordForegroundService.start(this, viewModel.uiState.value.language)
        } else {
            permissionLauncher.launch(needed.toTypedArray())
        }
    }
}
