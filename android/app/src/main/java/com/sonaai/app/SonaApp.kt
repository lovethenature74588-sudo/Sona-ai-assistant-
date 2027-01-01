package com.sonaai.app

import android.app.Application
import com.sonaai.app.data.AssistantPreferences
import com.sonaai.app.data.repository.AiRepository
import com.sonaai.app.data.repository.GeminiAiService
import com.sonaai.app.service.PhoneControlManager
import com.sonaai.app.service.SonaSpeechRecognizer
import com.sonaai.app.service.SonaTextToSpeech

class SonaApp : Application() {
    lateinit var preferences: AssistantPreferences
        private set
    lateinit var aiRepository: AiRepository
        private set
    lateinit var phoneControlManager: PhoneControlManager
        private set
    lateinit var speechRecognizer: SonaSpeechRecognizer
        private set
    lateinit var textToSpeech: SonaTextToSpeech
        private set

    override fun onCreate() {
        super.onCreate()
        preferences = AssistantPreferences(this)
        aiRepository = GeminiAiService(BuildConfig.BACKEND_BASE_URL)
        phoneControlManager = PhoneControlManager(this)
        speechRecognizer = SonaSpeechRecognizer(this)
        textToSpeech = SonaTextToSpeech(this)
    }
}
