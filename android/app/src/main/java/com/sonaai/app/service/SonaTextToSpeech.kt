package com.sonaai.app.service

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import com.sonaai.app.model.AppLanguage
import java.util.Locale
import java.util.UUID

class SonaTextToSpeech(context: Context) : TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = TextToSpeech(context, this)
    private var isReady = false
    private val mainHandler = Handler(Looper.getMainLooper())

    private val femaleVoiceHints = listOf(
        "female", "swara", "neerja", "heera", "kalpana", "aditi",
        "sfb", "sfg", "hid", "hie", "end", "enf", "wavenet-a", "wavenet-c", "wavenet-d"
    )

    override fun onInit(status: Int) {
        isReady = status == TextToSpeech.SUCCESS
    }

    private fun pickFemaleVoice(engine: TextToSpeech, language: AppLanguage): Voice? {
        val targetPrefix = if (language == AppLanguage.HINDI) "hi" else "en"
        val candidates = engine.voices
            ?.filter { it.locale.language.equals(targetPrefix, ignoreCase = true) && !it.isNetworkConnectionRequired }
            .orEmpty()

        return candidates.maxByOrNull { voice ->
            var score = 0
            val name = voice.name.lowercase(Locale.ROOT)
            val tag = voice.locale.toLanguageTag().lowercase(Locale.ROOT)
            if (tag == language.localeTag.lowercase(Locale.ROOT)) score += 10
            if (femaleVoiceHints.any { it in name }) score += 8
            if (voice.quality >= Voice.QUALITY_HIGH) score += 3
            score
        }
    }

    fun speak(
        text: String,
        language: AppLanguage,
        speechRate: Float = 1.0f,
        onStart: () -> Unit = {},
        onDone: () -> Unit = {}
    ) {
        val engine = tts ?: return
        if (!isReady || text.isBlank()) {
            mainHandler.post(onDone)
            return
        }

        val femaleVoice = pickFemaleVoice(engine, language)
        if (femaleVoice != null) {
            engine.voice = femaleVoice
        } else {
            engine.language = Locale.forLanguageTag(language.localeTag)
        }
        engine.setSpeechRate(speechRate.coerceIn(0.7f, 1.4f))
        engine.setPitch(1.06f)

        val utteranceId = UUID.randomUUID().toString()
        engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) { mainHandler.post(onStart) }
            override fun onDone(id: String?) { mainHandler.post(onDone) }
            @Deprecated("Deprecated in Java")
            override fun onError(id: String?) { mainHandler.post(onDone) }
        })
        engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
    }

    fun stop() { tts?.stop() }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
        tts = null
    }
}
