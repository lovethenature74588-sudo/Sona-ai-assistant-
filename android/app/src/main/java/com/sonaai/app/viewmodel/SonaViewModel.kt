package com.sonaai.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.sonaai.app.data.AssistantPreferences
import com.sonaai.app.data.repository.AiRepository
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.AssistantState
import com.sonaai.app.model.ChatMessage
import com.sonaai.app.model.MicSessionOwner
import com.sonaai.app.model.SonaUiState
import com.sonaai.app.service.MicrophoneSessionLock
import com.sonaai.app.service.PhoneControlManager
import com.sonaai.app.service.SonaSpeechRecognizer
import com.sonaai.app.service.SonaTextToSpeech
import com.sonaai.app.service.WakeWordEvent
import com.sonaai.app.service.WakeWordEventBus
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.UUID

class SonaViewModel(
    private val preferences: AssistantPreferences,
    private val aiRepository: AiRepository,
    private val speechRecognizer: SonaSpeechRecognizer,
    private val textToSpeech: SonaTextToSpeech,
    private val phoneControl: PhoneControlManager
) : ViewModel() {

    private val rebootedOnLaunch = preferences.consumeRebootDetection()
    private val restoredState = if (rebootedOnLaunch || !WakeWordEventBus.isRunning.value) {
        AssistantState.WAKE_WORD_OFF
    } else {
        preferences.lastUiState
    }

    private val _uiState = MutableStateFlow(
        SonaUiState(
            language = preferences.preferredLanguage,
            assistantState = restoredState,
            isWakeServiceRunning = WakeWordEventBus.isRunning.value,
            listeningPreferenceEnabled = preferences.listeningPreferenceEnabled,
            activeSessionOwner = MicrophoneSessionLock.currentOwner,
            rebootedSinceLastSession = rebootedOnLaunch,
            isVoiceMuted = preferences.isVoiceMuted,
            speechRate = preferences.speechRate
        )
    )
    val uiState: StateFlow<SonaUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            WakeWordEventBus.isRunning.collect { running ->
                _uiState.update { state ->
                    val nextState = if (running && state.assistantState == AssistantState.WAKE_WORD_OFF) {
                        AssistantState.WAITING_FOR_HELLO_SONA
                    } else if (!running && state.assistantState == AssistantState.WAITING_FOR_HELLO_SONA) {
                        AssistantState.WAKE_WORD_OFF
                    } else state.assistantState
                    preferences.lastUiState = nextState
                    state.copy(
                        isWakeServiceRunning = running,
                        assistantState = nextState,
                        rebootedSinceLastSession = if (running) false else state.rebootedSinceLastSession
                    )
                }
            }
        }

        viewModelScope.launch {
            WakeWordEventBus.activeOwner.collect { owner ->
                _uiState.update { it.copy(activeSessionOwner = owner) }
            }
        }

        viewModelScope.launch {
            WakeWordEventBus.events.collect { event ->
                when (event) {
                    WakeWordEvent.Detected -> handleWakeWordDetected()
                    is WakeWordEvent.Partial -> _uiState.update { it.copy(interimTranscript = event.text) }
                    is WakeWordEvent.AudioLevel -> _uiState.update { it.copy(audioLevel = event.level) }
                    is WakeWordEvent.ScreenStateChanged -> _uiState.update { it.copy(isScreenLocked = event.isLocked) }
                    is WakeWordEvent.Error -> _uiState.update {
                        preferences.lastUiState = AssistantState.WAKE_WORD_OFF
                        it.copy(errorMessage = event.message, assistantState = AssistantState.WAKE_WORD_OFF)
                    }
                }
            }
        }
    }

    fun refreshEnvironmentStatus(micGranted: Boolean, batteryOptimizationIgnored: Boolean) {
        _uiState.update {
            it.copy(
                micPermissionGranted = micGranted,
                batteryOptimizationIgnored = batteryOptimizationIgnored
            )
        }
    }

    fun setListeningPreference(enabled: Boolean) {
        preferences.listeningPreferenceEnabled = enabled
        _uiState.update {
            it.copy(
                listeningPreferenceEnabled = enabled,
                rebootedSinceLastSession = if (enabled) false else it.rebootedSinceLastSession
            )
        }
    }

    fun dismissRebootNotice() {
        _uiState.update { it.copy(rebootedSinceLastSession = false) }
    }

    private fun handleWakeWordDetected() {
        _uiState.update {
            it.copy(
                assistantState = AssistantState.HELLO_SONA_DETECTED,
                interimTranscript = "",
                errorMessage = null
            )
        }

        val greeting = "Ji Babu, main sun rahi hoon. Boliye jaan."
        if (_uiState.value.isVoiceMuted) {
            startVoiceCommandCapture()
            return
        }

        textToSpeech.speak(
            text = greeting,
            language = _uiState.value.language,
            speechRate = _uiState.value.speechRate,
            onStart = { _uiState.update { it.copy(assistantState = AssistantState.SPEAKING) } },
            onDone = { startVoiceCommandCapture() }
        )
    }

    fun startVoiceCommandCapture() {
        stopSpeaking()
        val lang = _uiState.value.language
        speechRecognizer.startListening(
            language = lang,
            onReady = {
                _uiState.update {
                    it.copy(assistantState = AssistantState.LISTENING_TO_USER, interimTranscript = "", errorMessage = null)
                }
            },
            onRmsChanged = { level -> _uiState.update { it.copy(audioLevel = level) } },
            onPartialResult = { partial -> _uiState.update { it.copy(interimTranscript = partial) } },
            onFinalResult = { transcript ->
                _uiState.update { state ->
                    state.copy(
                        audioLevel = 0f,
                        interimTranscript = "",
                        assistantState = if (state.isWakeServiceRunning) {
                            AssistantState.WAITING_FOR_HELLO_SONA
                        } else AssistantState.WAKE_WORD_OFF
                    )
                }
                if (transcript.isNotBlank()) sendMessage(transcript)
            },
            onError = { err ->
                _uiState.update { state ->
                    state.copy(
                        audioLevel = 0f,
                        assistantState = if (state.isWakeServiceRunning) {
                            AssistantState.WAITING_FOR_HELLO_SONA
                        } else AssistantState.WAKE_WORD_OFF,
                        errorMessage = err
                    )
                }
            }
        )
    }

    fun stopAllListening() {
        speechRecognizer.stopListening()
        _uiState.update { state ->
            state.copy(
                audioLevel = 0f,
                interimTranscript = "",
                assistantState = if (
                    state.assistantState == AssistantState.WAITING_FOR_HELLO_SONA ||
                    state.assistantState == AssistantState.HELLO_SONA_DETECTED ||
                    state.assistantState == AssistantState.LISTENING_TO_USER
                ) AssistantState.WAKE_WORD_OFF else state.assistantState
            )
        }
    }

    fun setLanguage(language: AppLanguage) {
        stopSpeaking()
        preferences.preferredLanguage = language
        _uiState.update { it.copy(language = language) }
    }

    fun toggleMuteVoice() {
        val nextMuted = !_uiState.value.isVoiceMuted
        if (nextMuted) stopSpeaking()
        preferences.isVoiceMuted = nextMuted
        _uiState.update { it.copy(isVoiceMuted = nextMuted) }
    }

    fun setSpeechRate(rate: Float) {
        preferences.speechRate = rate
        _uiState.update { it.copy(speechRate = rate) }
    }

    fun clearHistory() {
        stopSpeaking()
        _uiState.update { it.copy(messages = emptyList()) }
    }

    fun stopSpeaking() {
        textToSpeech.stop()
        _uiState.update { state ->
            if (state.assistantState == AssistantState.SPEAKING) {
                state.copy(
                    assistantState = if (state.isWakeServiceRunning) {
                        AssistantState.WAITING_FOR_HELLO_SONA
                    } else AssistantState.WAKE_WORD_OFF
                )
            } else state
        }
    }

    fun onMicrophonePermissionDenied() {
        _uiState.update {
            it.copy(errorMessage = "Microphone permission is required for wake-word listening.")
        }
    }

    fun sendMessage(rawText: String) {
        val text = rawText.trim()
        if (text.isBlank()) {
            _uiState.update { it.copy(errorMessage = "Please type or speak a message first.") }
            return
        }

        val userMsg = ChatMessage(id = UUID.randomUUID().toString(), text = text, isUser = true)
        val historySnapshot = _uiState.value.messages
        _uiState.update {
            it.copy(
                messages = it.messages + userMsg,
                assistantState = AssistantState.PROCESSING,
                errorMessage = null
            )
        }

        viewModelScope.launch {
            val result = aiRepository.sendMessage(text, historySnapshot, _uiState.value.language)
            result.fold(
                onSuccess = { reply ->
                    reply.phoneAction?.let(phoneControl::execute)
                    val assistantMsg = ChatMessage(
                        id = UUID.randomUUID().toString(),
                        text = reply.text,
                        spokenText = reply.spokenText,
                        isUser = false,
                        phoneAction = reply.phoneAction
                    )
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages + assistantMsg,
                            assistantState = if (state.isWakeServiceRunning) {
                                AssistantState.WAITING_FOR_HELLO_SONA
                            } else AssistantState.WAKE_WORD_OFF
                        )
                    }
                    if (!_uiState.value.isVoiceMuted) {
                        textToSpeech.speak(
                            text = reply.spokenText,
                            language = _uiState.value.language,
                            speechRate = _uiState.value.speechRate,
                            onStart = { _uiState.update { it.copy(assistantState = AssistantState.SPEAKING) } },
                            onDone = {
                                _uiState.update { state ->
                                    state.copy(
                                        assistantState = if (state.isWakeServiceRunning) {
                                            AssistantState.WAITING_FOR_HELLO_SONA
                                        } else AssistantState.WAKE_WORD_OFF
                                    )
                                }
                            }
                        )
                    }
                },
                onFailure = { error ->
                    val errMsg = ChatMessage(
                        id = UUID.randomUUID().toString(),
                        text = error.message ?: "Unable to connect to SONA AI.",
                        isUser = false,
                        isError = true
                    )
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages + errMsg,
                            assistantState = if (state.isWakeServiceRunning) {
                                AssistantState.WAITING_FOR_HELLO_SONA
                            } else AssistantState.WAKE_WORD_OFF
                        )
                    }
                }
            )
        }
    }

    override fun onCleared() {
        speechRecognizer.destroy()
        textToSpeech.shutdown()
        super.onCleared()
    }
}

class SonaViewModelFactory(
    private val preferences: AssistantPreferences,
    private val aiRepository: AiRepository,
    private val speechRecognizer: SonaSpeechRecognizer,
    private val textToSpeech: SonaTextToSpeech,
    private val phoneControl: PhoneControlManager
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return SonaViewModel(preferences, aiRepository, speechRecognizer, textToSpeech, phoneControl) as T
    }
}
