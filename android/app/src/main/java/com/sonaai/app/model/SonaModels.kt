package com.sonaai.app.model

enum class AppLanguage(val code: String, val localeTag: String, val displayName: String) {
    ENGLISH("en", "en-IN", "English"),
    HINDI("hi", "hi-IN", "हिन्दी")
}

enum class AssistantState {
    WAKE_WORD_OFF,
    WAITING_FOR_HELLO_SONA,
    HELLO_SONA_DETECTED,
    LISTENING_TO_USER,
    PROCESSING,
    SPEAKING
}

data class PhoneAction(
    val type: String,
    val label: String,
    val androidIntent: String,
    val detail: String
)

data class ChatMessage(
    val id: String,
    val text: String,
    val spokenText: String = text,
    val isUser: Boolean,
    val timestamp: Long = System.currentTimeMillis(),
    val phoneAction: PhoneAction? = null,
    val isError: Boolean = false
)

enum class MicSessionOwner {
    NONE,
    WAKE_WORD,
    CONVERSATION
}

data class SonaUiState(
    val language: AppLanguage = AppLanguage.ENGLISH,
    val assistantState: AssistantState = AssistantState.WAKE_WORD_OFF,
    val isWakeServiceRunning: Boolean = false,
    val listeningPreferenceEnabled: Boolean = false,
    val activeSessionOwner: MicSessionOwner = MicSessionOwner.NONE,
    val isScreenLocked: Boolean = false,
    val rebootedSinceLastSession: Boolean = false,
    val micPermissionGranted: Boolean = false,
    val batteryOptimizationIgnored: Boolean = false,
    val messages: List<ChatMessage> = emptyList(),
    val interimTranscript: String = "",
    val audioLevel: Float = 0f,
    val isVoiceMuted: Boolean = false,
    val speechRate: Float = 1.0f,
    val errorMessage: String? = null
)
