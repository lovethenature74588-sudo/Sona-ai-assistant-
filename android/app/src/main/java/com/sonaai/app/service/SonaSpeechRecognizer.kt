package com.sonaai.app.service

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.MicSessionOwner

class SonaSpeechRecognizer(private val context: Context) {
    private var recognizer: SpeechRecognizer? = null

    fun startListening(
        language: AppLanguage,
        onReady: () -> Unit,
        onRmsChanged: (Float) -> Unit,
        onPartialResult: (String) -> Unit,
        onFinalResult: (String) -> Unit,
        onError: (String) -> Unit
    ) {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            onError("Speech recognition service unavailable on this device.")
            return
        }

        if (!MicrophoneSessionLock.acquire(MicSessionOwner.CONVERSATION)) {
            onError("Wake-word microphone session is active. Stop it before starting manual listening.")
            return
        }

        destroyRecognizerOnly()
        recognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) = onReady()
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {
                    onRmsChanged(((rmsdB + 2f) / 12f).coerceIn(0f, 1f))
                }
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onError(error: Int) {
                    MicrophoneSessionLock.release(MicSessionOwner.CONVERSATION)
                    val msg = when (error) {
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Microphone permission is required."
                        SpeechRecognizer.ERROR_AUDIO -> "Audio recording error."
                        SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Network error during voice recognition."
                        SpeechRecognizer.ERROR_NO_MATCH -> "I didn't catch that. Please try again."
                        else -> "Voice input error (code $error)."
                    }
                    onError(msg)
                }
                override fun onResults(results: Bundle?) {
                    MicrophoneSessionLock.release(MicSessionOwner.CONVERSATION)
                    onFinalResult(results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty())
                }
                override fun onPartialResults(partialResults: Bundle?) {
                    onPartialResult(partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty())
                }
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
        }

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, language.localeTag)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
        }
        runCatching { recognizer?.startListening(intent) }.onFailure {
            MicrophoneSessionLock.release(MicSessionOwner.CONVERSATION)
            onError("Unable to start microphone listening.")
        }
    }

    fun stopListening() {
        runCatching { recognizer?.stopListening() }
        destroyRecognizerOnly()
        MicrophoneSessionLock.release(MicSessionOwner.CONVERSATION)
    }

    private fun destroyRecognizerOnly() {
        runCatching { recognizer?.destroy() }
        recognizer = null
    }

    fun destroy() {
        destroyRecognizerOnly()
        MicrophoneSessionLock.release(MicSessionOwner.CONVERSATION)
    }
}
