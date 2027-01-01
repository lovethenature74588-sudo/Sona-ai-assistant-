package com.sonaai.app.service

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import com.sonaai.app.model.AppLanguage
import java.util.Locale
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Abstraction for on-device wake-word detection ("Hello Sona").
 * Currently implemented as [SpeechRecognizerWakeWordDetector] (Speech-Recognition Fallback).
 * To use a dedicated neural hotword engine, swap in:
 * - Picovoice Porcupine: dependency ai.picovoice:porcupine-android, custom .ppn keyword model
 *   from Picovoice Console, and PORCUPINE_ACCESS_KEY.
 * - Vosk: dependency com.alphacephei:vosk-android plus bundled offline acoustic model assets.
 */
interface WakeWordDetector {
    fun start(language: AppLanguage, onEvent: (WakeWordEvent) -> Unit)
    fun stop()
}

/**
 * Speech-Recognition Fallback for "Hello Sona" wake-word detection.
 * Buffers the previous transcript chunk so split "Hello" + "Sona" callbacks still match.
 */
class SpeechRecognizerWakeWordDetector(
    private val context: Context
) : WakeWordDetector {

    private val mainHandler = Handler(Looper.getMainLooper())
    private val running = AtomicBoolean(false)
    private var recognizer: SpeechRecognizer? = null
    private var activeLanguage: AppLanguage = AppLanguage.ENGLISH
    private var callback: ((WakeWordEvent) -> Unit)? = null
    private var lastTriggerMs = 0L
    private var previousChunk: String = ""

    private val wakePhrases = listOf(
        "hello sona",
        "helo sona",
        "hallo sona",
        "hey sona",
        "हेलो सोना",
        "हैलो सोना",
        "हलो सोना",
        "हे सोना"
    )

    override fun start(language: AppLanguage, onEvent: (WakeWordEvent) -> Unit) {
        activeLanguage = language
        callback = onEvent
        if (!running.compareAndSet(false, true)) return // Prevent duplicate mic sessions

        mainHandler.post {
            if (!SpeechRecognizer.isRecognitionAvailable(context)) {
                running.set(false)
                onEvent(WakeWordEvent.Error("Speech recognition service unavailable on this device."))
                return@post
            }
            beginSession()
        }
    }

    override fun stop() {
        running.set(false)
        previousChunk = ""
        mainHandler.removeCallbacksAndMessages(null)
        mainHandler.post { destroyRecognizer() }
    }

    private fun beginSession() {
        if (!running.get()) return
        destroyRecognizer()

        val rec = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer = rec

        rec.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {}
            override fun onBeginningOfSpeech() {}
            override fun onRmsChanged(rmsdB: Float) {
                val level = ((rmsdB + 2f) / 12f).coerceIn(0f, 1f)
                callback?.invoke(WakeWordEvent.AudioLevel(level))
            }
            override fun onBufferReceived(buffer: ByteArray?) {}
            override fun onEndOfSpeech() {}

            override fun onError(error: Int) {
                when (error) {
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> {
                        running.set(false)
                        callback?.invoke(WakeWordEvent.Error("Microphone permission denied."))
                    }
                    SpeechRecognizer.ERROR_AUDIO -> {
                        running.set(false)
                        callback?.invoke(WakeWordEvent.Error("Microphone unavailable."))
                    }
                    else -> scheduleRestart(500L)
                }
            }

            override fun onResults(results: Bundle?) {
                val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                if (!checkAndTrigger(text)) {
                    scheduleRestart(350L)
                }
            }

            override fun onPartialResults(partialResults: Bundle?) {
                val text = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                if (text.isNotBlank()) {
                    callback?.invoke(WakeWordEvent.Partial(text))
                    checkAndTrigger(text)
                }
            }

            override fun onEvent(eventType: Int, params: Bundle?) {}
        })

        // Prefer on-device offline recognition so audio is not streamed continuously to Gemini.
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, activeLanguage.localeTag)
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
        }

        runCatching { rec.startListening(intent) }.onFailure {
            running.set(false)
            callback?.invoke(WakeWordEvent.Error("Unable to start microphone listening."))
        }
    }

    private fun checkAndTrigger(raw: String): Boolean {
        val cleaned = raw.lowercase(Locale.ROOT)
            .replace(Regex("[.,!?।]"), " ")
            .replace(Regex("\\s+"), " ")
            .trim()
        // Combine with previous chunk to catch split "Hello" + "Sona" callbacks.
        val combined = "$previousChunk $cleaned".trim()
        previousChunk = cleaned.split(" ").takeLast(3).joinToString(" ")
        val matched = wakePhrases.any { cleaned.contains(it) || combined.contains(it) }
        val now = System.currentTimeMillis()
        if (matched && now - lastTriggerMs > 2500L) {
            lastTriggerMs = now
            previousChunk = ""
            // Stop wake session immediately before greeting TTS & user command capture.
            running.set(false)
            destroyRecognizer()
            callback?.invoke(WakeWordEvent.Detected)
            return true
        }
        return false
    }

    private fun scheduleRestart(delayMs: Long) {
        if (!running.get()) return
        mainHandler.postDelayed({ beginSession() }, delayMs)
    }

    private fun destroyRecognizer() {
        recognizer?.destroy()
        recognizer = null
    }
}
