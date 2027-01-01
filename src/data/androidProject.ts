export interface AndroidProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'toml' | 'markdown' | 'properties';
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    path: 'README.md',
    language: 'markdown',
    content: `# SONA AI — Native Android App (Kotlin + Jetpack Compose)

A futuristic black and neon blue Android AI assistant featuring:
- **Wake word ("Hello Sona")** via an explicitly started Android Foreground Service (\`WakeWordForegroundService\`) with persistent notification and **Start Listening** / **Stop Listening** actions
- **Single microphone session lock** (\`MicrophoneSessionLock\`) preventing duplicate \`SpeechRecognizer\` instances across foreground service, conversation capture, and restarts
- **Local preference & UI state persistence** (\`AssistantPreferences\`) restoring language, mute, speech rate, listening preference, and last UI state on app restart
- **Safe reboot behavior** (\`BootCompletedReceiver\` + \`BOOT_COUNT\` check): never silently starts the microphone after reboot; marks assistant inactive and asks the user to re-enable listening
- **Battery optimization & permission guidance** (\`BatteryOptimizationHelper\`) opening Android settings safely without privileged permissions
- **Screen-lock & background transition tracking** inside \`WakeWordForegroundService\` obeying Android 12–15 microphone privacy restrictions
- **On-device wake-word fallback** (\`SpeechRecognizerWakeWordDetector\`) — clearly labelled Speech-Recognition Fallback for **"Hello Sona"**. Audio is **never** continuously streamed to Gemini just to detect the wake phrase.
- **Dedicated SDK options** (not bundled here because no license key/model file is provided):
  - **Picovoice Porcupine**: dependency \`ai.picovoice:porcupine-android\`, requires a custom \`hello_sona_android.ppn\` model trained in Picovoice Console and a \`PORCUPINE_ACCESS_KEY\`.
  - **Vosk Offline ASR**: dependency \`com.alphacephei:vosk-android\`, requires bundled offline Hindi/English acoustic model assets in \`src/main/assets/\`.
- **Secure Gemini backend proxy** (\`POST {BACKEND_BASE_URL}/api/chat\`) — \`GEMINI_API_KEY\` is never embedded in the APK
- **Female-preferred Android \`TextToSpeech\`** (says *"Ji Babu, main sun rahi hoon. Boliye jaan."* on wake)
- **Bilingual Hindi & English** UI, speech recognition, and replies
- **6 explicit states**: \`WAKE_WORD_OFF\`, \`WAITING_FOR_HELLO_SONA\`, \`HELLO_SONA_DETECTED\`, \`LISTENING_TO_USER\`, \`PROCESSING\`, \`SPEAKING\`
- **Intent-based \`PhoneControlManager\`** (flashlight, alarm, dialer, volume, app launch)

## Compatibility
- \`minSdk = 26\` (Android 8.0)
- \`targetSdk = 35\` / \`compileSdk = 35\` (Android 15)
- Uses \`foregroundServiceType="microphone"\`, \`START_NOT_STICKY\`, \`POST_NOTIFICATIONS\`, and \`BOOT_COMPLETED\` (never auto-starts mic after reboot).

## Required Setup Steps
1. Open this folder in **Android Studio** (Ladybug 2024.2 or newer) with **JDK 17**.
2. Deploy your secure SONA AI backend (\`server.ts\`) with \`GEMINI_API_KEY\` in server environment secrets.
3. Add to \`local.properties\` (never commit to Git):
   \`\`\`properties
   BACKEND_BASE_URL=https://your-sona-backend.example.com
   \`\`\`
4. Sync Gradle and run on a **physical Android device**.
5. Grant **Microphone** (\`RECORD_AUDIO\`) and **Notifications** (\`POST_NOTIFICATIONS\`, Android 13+) when prompted, and review **Battery Optimization Guidance** in Settings.
6. Test Step 5 flow on device: tap **Start Wake Word** → lock screen → test *"Hello Sona"* where OEM/Android permits → tap **Stop Listening** on the persistent notification → reopen app → confirm no duplicate microphone session and reboot stays inactive.

## Android Permissions Explained
- \`INTERNET\`: Connects to your secure HTTPS Gemini backend proxy.
- \`RECORD_AUDIO\`: Runtime permission for wake-word detection and voice input.
- \`FOREGROUND_SERVICE\` & \`FOREGROUND_SERVICE_MICROPHONE\`: Required on Android 14+ for an explicitly user-started listening session with a visible notification.
- \`POST_NOTIFICATIONS\`: Required on Android 13+ to display the persistent listening notification and **Start Listening** / **Stop Listening** actions.
- \`RECEIVE_BOOT_COMPLETED\`: Marks the assistant inactive after device reboot so the mic is never silently restarted.
- \`CAMERA\`: Optional hardware flashlight control via \`CameraManager.setTorchMode\`.
- \`com.android.alarm.permission.SET_ALARM\`: Opens the Clock app to set alarms by voice.

## Known Android Background Limitations
- Android 12–15 blocks apps from starting a microphone foreground service silently from the background or after reboot.
- Some OEMs (Xiaomi, Oppo, Vivo, Samsung) throttle \`SpeechRecognizer\` while the screen is locked even with a foreground service; disabling battery optimization helps, and a dedicated offline engine (Porcupine/Vosk) is recommended for reliable screen-off hotwording.
`,
  },
  {
    path: 'settings.gradle.kts',
    language: 'kotlin',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "SONAAI"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'kotlin',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'properties',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'properties',
    content: `# Keep Kotlin/JSON models and foreground service entry points intact
-keepattributes *Annotation*
-keep class com.sonaai.app.service.** { *; }
-keep class com.sonaai.app.model.** { *; }
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    language: 'toml',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.1.0"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
navigationCompose = "2.8.5"
coroutines = "1.9.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'kotlin',
    content: `import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

// Read secure backend proxy URL from local.properties (never put GEMINI_API_KEY in APK).
val localProps = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) file.inputStream().use(::load)
}
val backendBaseUrl = (localProps.getProperty("BACKEND_BASE_URL") ?: "")
    .trim()
    .trimEnd('/')

android {
    namespace = "com.sonaai.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.sonaai.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 3
        versionName = "1.2.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        buildConfigField("String", "BACKEND_BASE_URL", "\\"$backendBaseUrl\\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.kotlinx.coroutines.android)
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Required to reach your secure HTTPS Gemini backend proxy -->
    <uses-permission android:name="android.permission.INTERNET" />
    <!-- Requested at runtime before listening or wake-word detection -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <!-- Required on Android 9+ / 14+ for explicitly started microphone foreground service -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <!-- Required on Android 13+ to display the persistent listening notification -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <!-- Used only to mark assistant inactive after reboot (never auto-starts mic) -->
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <!-- Optional: flashlight control via CameraManager.setTorchMode -->
    <uses-permission android:name="android.permission.CAMERA" />
    <!-- Optional: create alarms via AlarmClock.ACTION_SET_ALARM -->
    <uses-permission android:name="com.android.alarm.permission.SET_ALARM" />

    <uses-feature
        android:name="android.hardware.camera.flash"
        android:required="false" />
    <uses-feature
        android:name="android.hardware.microphone"
        android:required="false" />

    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
    </queries>

    <application
        android:name=".SonaApp"
        android:allowBackup="false"
        android:label="@string/app_name"
        android:networkSecurityConfig="@xml/network_security_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.SonaAI">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize"
            android:theme="@style/Theme.SonaAI">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Android 14+ compliant foreground microphone service for explicit wake-word sessions -->
        <service
            android:name=".service.WakeWordForegroundService"
            android:enabled="true"
            android:exported="false"
            android:foregroundServiceType="microphone" />

        <!-- Marks listening state inactive after reboot; never secretly starts microphone -->
        <receiver
            android:name=".service.BootCompletedReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/xml/network_security_config.xml',
    language: 'xml',
    content: `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="false">10.0.2.2</domain>
    </domain-config>
</network-security-config>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SonaAI" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#02050A</item>
        <item name="android:statusBarColor">#02050A</item>
        <item name="android:navigationBarColor">#02050A</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    content: `<resources>
    <string name="app_name">SONA AI</string>
    <string name="splash_subtitle">Your intelligent voice companion</string>
    <string name="nav_home">Home</string>
    <string name="nav_chat">Chat</string>
    <string name="nav_voice">Voice</string>
    <string name="nav_settings">Settings</string>
    <string name="status_wake_off">Wake Word OFF</string>
    <string name="status_waiting_for_wake">Waiting for Hello Sona</string>
    <string name="status_wake_detected">Hello Sona Detected</string>
    <string name="status_listening_to_user">Listening to User</string>
    <string name="status_processing">Processing</string>
    <string name="status_speaking">Speaking</string>
    <string name="wake_greeting">Ji Babu, main sun rahi hoon. Boliye jaan.</string>
    <string name="start_wake_word">Start Wake Word</string>
    <string name="stop_wake_word">Stop Wake Word</string>
    <string name="notif_channel_name">SONA AI Wake Word</string>
    <string name="notif_listening_title">Listening Active · Waiting for Hello Sona</string>
    <string name="notif_listening_body">Microphone session active (Speech-Recognition Fallback).</string>
    <string name="notif_locked_body">Screen locked. Wake word continues only where Android permits.</string>
    <string name="notif_paused_title">SONA AI Assistant Paused</string>
    <string name="notif_paused_body">Microphone released. Tap Start Listening to resume.</string>
    <string name="input_placeholder">Message SONA AI…</string>
    <string name="start_listening">Start Listening</string>
    <string name="stop_listening">Stop Listening</string>
    <string name="mute_voice">Mute Voice</string>
    <string name="unmute_voice">Unmute Voice</string>
    <string name="reboot_inactive_notice">Device restarted. For privacy, the microphone stayed off. Tap Start Wake Word to resume.</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-hi/strings.xml',
    language: 'xml',
    content: `<resources>
    <string name="app_name">SONA AI</string>
    <string name="splash_subtitle">आपकी स्मार्ट वॉइस असिस्टेंट</string>
    <string name="nav_home">होम</string>
    <string name="nav_chat">चैट</string>
    <string name="nav_voice">वॉइस</string>
    <string name="nav_settings">सेटिंग्स</string>
    <string name="status_wake_off">Wake Word OFF</string>
    <string name="status_waiting_for_wake">Waiting for Hello Sona</string>
    <string name="status_wake_detected">Hello Sona Detected</string>
    <string name="status_listening_to_user">Listening to User</string>
    <string name="status_processing">Processing</string>
    <string name="status_speaking">Speaking</string>
    <string name="wake_greeting">जी बाबू, मैं सुन रही हूँ। बोलिए जान।</string>
    <string name="start_wake_word">Start Wake Word</string>
    <string name="stop_wake_word">Stop Wake Word</string>
    <string name="notif_channel_name">SONA AI Wake Word</string>
    <string name="notif_listening_title">Listening Active · Waiting for Hello Sona</string>
    <string name="notif_listening_body">माइक्रोफ़ोन सत्र सक्रिय है (Speech-Recognition Fallback)।</string>
    <string name="notif_locked_body">स्क्रीन लॉक है। Android अनुमति देने पर ही वेक वर्ड चलेगा।</string>
    <string name="notif_paused_title">SONA AI असिस्टेंट रुका हुआ है</string>
    <string name="notif_paused_body">माइक्रोफ़ोन बंद है। जारी रखने के लिए Start Listening दबाएँ।</string>
    <string name="input_placeholder">SONA AI को संदेश लिखें…</string>
    <string name="start_listening">सुनना शुरू करें</string>
    <string name="stop_listening">सुनना बंद करें</string>
    <string name="mute_voice">आवाज़ म्यूट करें</string>
    <string name="unmute_voice">आवाज़ चालू करें</string>
    <string name="reboot_inactive_notice">फ़ोन रीस्टार्ट हुआ है। गोपनीयता के लिए माइक्रोफ़ोन बंद है। फिर से चालू करने के लिए Start Wake Word दबाएँ।</string>
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/model/SonaModels.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.model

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/WakeWordEventBus.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import com.sonaai.app.model.MicSessionOwner
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow

sealed interface WakeWordEvent {
    data object Detected : WakeWordEvent
    data class Partial(val text: String) : WakeWordEvent
    data class AudioLevel(val level: Float) : WakeWordEvent
    data class ScreenStateChanged(val isLocked: Boolean) : WakeWordEvent
    data class Error(val message: String) : WakeWordEvent
}

object WakeWordEventBus {
    private val _events = MutableSharedFlow<WakeWordEvent>(extraBufferCapacity = 16)
    val events: SharedFlow<WakeWordEvent> = _events.asSharedFlow()

    private val _isRunning = MutableStateFlow(false)
    val isRunning: StateFlow<Boolean> = _isRunning.asStateFlow()

    private val _activeOwner = MutableStateFlow(MicSessionOwner.NONE)
    val activeOwner: StateFlow<MicSessionOwner> = _activeOwner.asStateFlow()

    fun setRunning(running: Boolean) {
        _isRunning.value = running
    }

    fun setActiveOwner(owner: MicSessionOwner) {
        _activeOwner.value = owner
    }

    fun emit(event: WakeWordEvent) {
        _events.tryEmit(event)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/MicrophoneSessionLock.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import com.sonaai.app.model.MicSessionOwner
import java.util.concurrent.atomic.AtomicReference

/**
 * Process-wide single microphone session lock preventing duplicate SpeechRecognizer
 * instances between WakeWordForegroundService and active conversation capture.
 */
object MicrophoneSessionLock {
    private val ownerRef = AtomicReference(MicSessionOwner.NONE)

    val currentOwner: MicSessionOwner
        get() = ownerRef.get()

    fun acquire(owner: MicSessionOwner): Boolean {
        if (owner == MicSessionOwner.NONE) return false
        val acquired = ownerRef.compareAndSet(MicSessionOwner.NONE, owner) || ownerRef.get() == owner
        if (acquired) {
            WakeWordEventBus.setActiveOwner(owner)
        }
        return acquired
    }

    fun release(owner: MicSessionOwner) {
        if (ownerRef.compareAndSet(owner, MicSessionOwner.NONE)) {
            WakeWordEventBus.setActiveOwner(MicSessionOwner.NONE)
        }
    }

    fun releaseAll() {
        ownerRef.set(MicSessionOwner.NONE)
        WakeWordEventBus.setActiveOwner(MicSessionOwner.NONE)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/data/AssistantPreferences.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.data

import android.content.Context
import android.provider.Settings
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.AssistantState

/**
 * Stores user listening preferences and UI state locally via SharedPreferences.
 * Tracks Settings.Global.BOOT_COUNT so a device reboot never silently resumes the mic.
 */
class AssistantPreferences(private val context: Context) {

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var listeningPreferenceEnabled: Boolean
        get() = prefs.getBoolean(KEY_LISTENING_PREF, false)
        set(value) = prefs.edit().putBoolean(KEY_LISTENING_PREF, value).apply()

    var wasSessionActiveBeforeExit: Boolean
        get() = prefs.getBoolean(KEY_SESSION_ACTIVE, false)
        set(value) = prefs.edit().putBoolean(KEY_SESSION_ACTIVE, value).apply()

    var rebootNoticePending: Boolean
        get() = prefs.getBoolean(KEY_REBOOT_NOTICE, false)
        set(value) = prefs.edit().putBoolean(KEY_REBOOT_NOTICE, value).apply()

    var preferredLanguage: AppLanguage
        get() {
            val code = prefs.getString(KEY_LANGUAGE, AppLanguage.ENGLISH.code)
            return if (code == AppLanguage.HINDI.code) AppLanguage.HINDI else AppLanguage.ENGLISH
        }
        set(value) = prefs.edit().putString(KEY_LANGUAGE, value.code).apply()

    var isVoiceMuted: Boolean
        get() = prefs.getBoolean(KEY_VOICE_MUTED, false)
        set(value) = prefs.edit().putBoolean(KEY_VOICE_MUTED, value).apply()

    var speechRate: Float
        get() = prefs.getFloat(KEY_SPEECH_RATE, 1.0f).coerceIn(0.7f, 1.4f)
        set(value) = prefs.edit().putFloat(KEY_SPEECH_RATE, value.coerceIn(0.7f, 1.4f)).apply()

    var lastUiState: AssistantState
        get() {
            val raw = prefs.getString(KEY_LAST_STATE, AssistantState.WAKE_WORD_OFF.name)
            return runCatching { AssistantState.valueOf(raw ?: AssistantState.WAKE_WORD_OFF.name) }
                .getOrDefault(AssistantState.WAKE_WORD_OFF)
        }
        set(value) = prefs.edit().putString(KEY_LAST_STATE, value.name).apply()

    fun currentBootCount(): Int = runCatching {
        Settings.Global.getInt(context.contentResolver, Settings.Global.BOOT_COUNT, -1)
    }.getOrDefault(-1)

    fun recordCurrentBootCount() {
        val count = currentBootCount()
        if (count >= 0) {
            prefs.edit().putInt(KEY_LAST_BOOT_COUNT, count).apply()
        }
    }

    /**
     * Detects whether the device rebooted since the previous session.
     * Clears any stale active session flag and prevents silent mic restart.
     */
    fun consumeRebootDetection(): Boolean {
        val savedBoot = prefs.getInt(KEY_LAST_BOOT_COUNT, -1)
        val nowBoot = currentBootCount()
        val bootCountChanged = savedBoot >= 0 && nowBoot >= 0 && savedBoot != nowBoot
        val flaggedByReceiver = rebootNoticePending

        if (nowBoot >= 0) {
            prefs.edit().putInt(KEY_LAST_BOOT_COUNT, nowBoot).apply()
        }

        if (bootCountChanged || flaggedByReceiver) {
            prefs.edit()
                .putBoolean(KEY_SESSION_ACTIVE, false)
                .putString(KEY_LAST_STATE, AssistantState.WAKE_WORD_OFF.name)
                .putBoolean(KEY_REBOOT_NOTICE, false)
                .apply()
            return true
        }
        return false
    }

    fun markInactiveAfterReboot() {
        prefs.edit()
            .putBoolean(KEY_SESSION_ACTIVE, false)
            .putString(KEY_LAST_STATE, AssistantState.WAKE_WORD_OFF.name)
            .putBoolean(KEY_REBOOT_NOTICE, true)
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "sona_ai_assistant_prefs"
        private const val KEY_LISTENING_PREF = "listening_pref_enabled"
        private const val KEY_SESSION_ACTIVE = "session_active"
        private const val KEY_REBOOT_NOTICE = "reboot_notice_pending"
        private const val KEY_LAST_BOOT_COUNT = "last_boot_count"
        private const val KEY_LANGUAGE = "preferred_language"
        private const val KEY_VOICE_MUTED = "voice_muted"
        private const val KEY_SPEECH_RATE = "speech_rate"
        private const val KEY_LAST_STATE = "last_ui_state"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/BootCompletedReceiver.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.sonaai.app.data.AssistantPreferences

/**
 * Runs after device reboot or app update.
 * NEVER starts the microphone or foreground service silently — marks the assistant inactive
 * so the user explicitly re-enables listening on next launch.
 */
class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        if (action == Intent.ACTION_BOOT_COMPLETED || action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            MicrophoneSessionLock.releaseAll()
            WakeWordEventBus.setRunning(false)
            val prefs = AssistantPreferences(context.applicationContext)
            prefs.markInactiveAfterReboot()
            prefs.recordCurrentBootCount()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/BatteryOptimizationHelper.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.PowerManager
import android.provider.Settings

/**
 * Helps users review battery optimization and microphone permission settings safely
 * without requesting privileged REQUEST_IGNORE_BATTERY_OPTIMIZATIONS permission.
 */
object BatteryOptimizationHelper {

    fun isIgnoringBatteryOptimizations(context: Context): Boolean {
        val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager ?: return false
        return pm.isIgnoringBatteryOptimizations(context.packageName)
    }

    fun openBatteryOptimizationSettings(context: Context) {
        val intent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            context.startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            openAppDetailsSettings(context)
        }
    }

    fun openAppDetailsSettings(context: Context) {
        val intent = Intent(
            Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.fromParts("package", context.packageName, null)
        ).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        runCatching { context.startActivity(intent) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/WakeWordDetector.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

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
            .replace(Regex("\\\\s+"), " ")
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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/WakeWordForegroundService.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.sonaai.app.MainActivity
import com.sonaai.app.R
import com.sonaai.app.data.AssistantPreferences
import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.AssistantState
import com.sonaai.app.model.MicSessionOwner

/**
 * Android 14/15-compliant foreground microphone service for explicit "Hello Sona" sessions.
 * - Uses START_NOT_STICKY so the OS never secretly restarts the microphone after reboot/kill.
 * - Holds MicrophoneSessionLock so duplicate microphone sessions cannot run simultaneously.
 * - Shows persistent notification with both Start Listening and Stop Listening actions.
 * - Tracks screen-lock transitions honestly and immediately releases the mic on Stop Listening.
 */
class WakeWordForegroundService : Service() {

    private lateinit var detector: WakeWordDetector
    private lateinit var preferences: AssistantPreferences
    private var isScreenReceiverRegistered = false
    private var isSessionActive = false
    private var isScreenLocked = false

    private val screenReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent?) {
            when (intent?.action) {
                Intent.ACTION_SCREEN_OFF -> {
                    isScreenLocked = true
                    WakeWordEventBus.emit(WakeWordEvent.ScreenStateChanged(true))
                    if (isSessionActive) updateNotification(active = true, screenLocked = true)
                }
                Intent.ACTION_SCREEN_ON -> {
                    isScreenLocked = false
                    WakeWordEventBus.emit(WakeWordEvent.ScreenStateChanged(false))
                    if (isSessionActive) updateNotification(active = true, screenLocked = false)
                }
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        preferences = AssistantPreferences(applicationContext)
        detector = SpeechRecognizerWakeWordDetector(this)
        ensureChannel()
        registerScreenReceiver()
        val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
        isScreenLocked = pm?.isInteractive == false
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopListeningSession(clearPreference = false, removeNotification = true)
            return START_NOT_STICKY
        }

        val hasMicPermission = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

        if (!hasMicPermission) {
            WakeWordEventBus.emit(WakeWordEvent.Error("Microphone permission is required for listening."))
            stopListeningSession(clearPreference = false, removeNotification = true)
            return START_NOT_STICKY
        }

        // Prevent duplicate microphone sessions across restarts or concurrent triggers.
        if (isSessionActive && MicrophoneSessionLock.currentOwner == MicSessionOwner.WAKE_WORD) {
            updateNotification(active = true, screenLocked = isScreenLocked)
            return START_NOT_STICKY
        }

        if (!MicrophoneSessionLock.acquire(MicSessionOwner.WAKE_WORD)) {
            WakeWordEventBus.emit(WakeWordEvent.Error("Another microphone session is already active."))
            stopSelf()
            return START_NOT_STICKY
        }

        val notification = buildNotification(active = true, screenLocked = isScreenLocked)
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
                )
            } else {
                startForeground(NOTIFICATION_ID, notification)
            }
        } catch (e: SecurityException) {
            MicrophoneSessionLock.release(MicSessionOwner.WAKE_WORD)
            WakeWordEventBus.emit(WakeWordEvent.Error("Android blocked background microphone service start."))
            stopSelf()
            return START_NOT_STICKY
        } catch (e: Exception) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
                e.javaClass.name == "android.app.ForegroundServiceStartNotAllowedException"
            ) {
                MicrophoneSessionLock.release(MicSessionOwner.WAKE_WORD)
                WakeWordEventBus.emit(WakeWordEvent.Error("Open SONA AI to start listening (Android 12+ restriction)."))
                stopSelf()
                return START_NOT_STICKY
            }
            MicrophoneSessionLock.release(MicSessionOwner.WAKE_WORD)
            WakeWordEventBus.emit(WakeWordEvent.Error("Could not start foreground listening service."))
            stopSelf()
            return START_NOT_STICKY
        }

        val langCode = intent?.getStringExtra(EXTRA_LANGUAGE) ?: preferences.preferredLanguage.code
        val language = if (langCode == AppLanguage.HINDI.code) AppLanguage.HINDI else AppLanguage.ENGLISH

        isSessionActive = true
        preferences.wasSessionActiveBeforeExit = true
        preferences.lastUiState = AssistantState.WAITING_FOR_HELLO_SONA
        preferences.recordCurrentBootCount()
        WakeWordEventBus.setRunning(true)

        try {
            detector.start(language) { event ->
                WakeWordEventBus.emit(event)
                if (event is WakeWordEvent.Detected) {
                    // Release wake microphone immediately so conversation capture has exclusive access.
                    stopListeningSession(clearPreference = false, removeNotification = true)
                } else if (event is WakeWordEvent.Error) {
                    stopListeningSession(clearPreference = false, removeNotification = true)
                }
            }
        } catch (t: Throwable) {
            WakeWordEventBus.emit(WakeWordEvent.Error("Wake-word service crashed safely and released the mic."))
            stopListeningSession(clearPreference = false, removeNotification = true)
        }

        return START_NOT_STICKY
    }

    private fun stopListeningSession(clearPreference: Boolean, removeNotification: Boolean) {
        isSessionActive = false
        runCatching { detector.stop() }
        MicrophoneSessionLock.release(MicSessionOwner.WAKE_WORD)
        WakeWordEventBus.setRunning(false)
        preferences.wasSessionActiveBeforeExit = false
        if (clearPreference) {
            preferences.listeningPreferenceEnabled = false
        }
        preferences.lastUiState = AssistantState.WAKE_WORD_OFF

        if (removeNotification) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            updateNotification(active = false, screenLocked = isScreenLocked)
        }
        stopSelf()
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        if (!isSessionActive) {
            MicrophoneSessionLock.releaseAll()
            WakeWordEventBus.setRunning(false)
        }
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        isSessionActive = false
        runCatching { detector.stop() }
        MicrophoneSessionLock.release(MicSessionOwner.WAKE_WORD)
        WakeWordEventBus.setRunning(false)
        preferences.wasSessionActiveBeforeExit = false
        unregisterScreenReceiver()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun registerScreenReceiver() {
        if (isScreenReceiverRegistered) return
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_SCREEN_OFF)
            addAction(Intent.ACTION_SCREEN_ON)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(screenReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(screenReceiver, filter)
        }
        isScreenReceiverRegistered = true
    }

    private fun unregisterScreenReceiver() {
        if (!isScreenReceiverRegistered) return
        runCatching { unregisterReceiver(screenReceiver) }
        isScreenReceiverRegistered = false
    }

    private fun ensureChannel() {
        val manager = getSystemService(NotificationManager::class.java) ?: return
        val channel = NotificationChannel(
            CHANNEL_ID,
            getString(R.string.notif_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            setSound(null, null)
            enableVibration(false)
            setShowBadge(false)
        }
        manager.createNotificationChannel(channel)
    }

    private fun updateNotification(active: Boolean, screenLocked: Boolean) {
        val manager = getSystemService(NotificationManager::class.java) ?: return
        manager.notify(NOTIFICATION_ID, buildNotification(active, screenLocked))
    }

    private fun buildNotification(active: Boolean, screenLocked: Boolean): Notification {
        val openIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val startActionIntent = PendingIntent.getForegroundService(
            this,
            1,
            Intent(this, WakeWordForegroundService::class.java).apply {
                action = ACTION_START
                putExtra(EXTRA_LANGUAGE, preferences.preferredLanguage.code)
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        val stopActionIntent = PendingIntent.getService(
            this,
            2,
            Intent(this, WakeWordForegroundService::class.java).apply {
                action = ACTION_STOP
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val title = if (active) {
            getString(R.string.notif_listening_title)
        } else {
            getString(R.string.notif_paused_title)
        }
        val body = when {
            active && screenLocked -> getString(R.string.notif_locked_body)
            active -> getString(R.string.notif_listening_body)
            else -> getString(R.string.notif_paused_body)
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle(title)
            .setContentText(body)
            .setOngoing(active)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setContentIntent(openIntent)
            .addAction(0, getString(R.string.start_listening), startActionIntent)
            .addAction(0, getString(R.string.stop_listening), stopActionIntent)
            .build()
    }

    companion object {
        private const val CHANNEL_ID = "sona_wake_channel"
        private const val NOTIFICATION_ID = 4001
        const val ACTION_START = "com.sonaai.app.action.START_WAKE"
        const val ACTION_STOP = "com.sonaai.app.action.STOP_WAKE"
        const val EXTRA_LANGUAGE = "extra_language"

        fun start(context: Context, language: AppLanguage) {
            val intent = Intent(context, WakeWordForegroundService::class.java).apply {
                action = ACTION_START
                putExtra(EXTRA_LANGUAGE, language.code)
            }
            ContextCompat.startForegroundService(context, intent)
        }

        fun stop(context: Context) {
            val intent = Intent(context, WakeWordForegroundService::class.java).apply {
                action = ACTION_STOP
            }
            runCatching { context.startService(intent) }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/SonaApp.kt',
    language: 'kotlin',
    content: `package com.sonaai.app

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/MainActivity.kt',
    language: 'kotlin',
    content: `package com.sonaai.app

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/viewmodel/SonaViewModel.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.viewmodel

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/data/repository/AiRepository.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.data.repository

import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.ChatMessage
import com.sonaai.app.model.PhoneAction

data class AiReply(
    val text: String,
    val spokenText: String,
    val phoneAction: PhoneAction? = null
)

interface AiRepository {
    suspend fun sendMessage(
        prompt: String,
        history: List<ChatMessage>,
        language: AppLanguage
    ): Result<AiReply>
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/data/repository/GeminiAiService.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.data.repository

import com.sonaai.app.model.AppLanguage
import com.sonaai.app.model.ChatMessage
import com.sonaai.app.model.PhoneAction
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/**
 * Calls your secure SONA AI backend proxy (POST /api/chat).
 * GEMINI_API_KEY stays strictly on the backend server.
 */
class GeminiAiService(
    private val backendBaseUrl: String
) : AiRepository {

    override suspend fun sendMessage(
        prompt: String,
        history: List<ChatMessage>,
        language: AppLanguage
    ): Result<AiReply> = withContext(Dispatchers.IO) {
        val cleanPrompt = prompt.trim()
        if (cleanPrompt.isBlank()) {
            return@withContext Result.failure(IllegalArgumentException("Please enter or speak a message first."))
        }
        if (backendBaseUrl.isBlank()) {
            return@withContext Result.failure(IllegalStateException("BACKEND_BASE_URL is not set in local.properties."))
        }

        var connection: HttpURLConnection? = null
        try {
            val endpoint = URL("\${backendBaseUrl.trimEnd('/')}/api/chat")
            connection = (endpoint.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 15_000
                readTimeout = 30_000
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                setRequestProperty("Accept", "application/json")
            }

            val historyArray = JSONArray()
            history.filter { !it.isError }.takeLast(16).forEach { msg ->
                historyArray.put(JSONObject().apply {
                    put("role", if (msg.isUser) "user" else "assistant")
                    put("text", msg.text)
                })
            }

            val payload = JSONObject().apply {
                put("message", cleanPrompt)
                put("language", language.code)
                put("tone", "warm")
                put("history", historyArray)
            }

            connection.outputStream.bufferedWriter(Charsets.UTF_8).use { it.write(payload.toString()) }

            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val body = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()

            if (code !in 200..299) {
                val errMsg = runCatching { JSONObject(body).optString("error") }
                    .getOrNull()?.takeIf { it.isNotBlank() }
                    ?: "Server error ($code). Please try again."
                return@withContext Result.failure(IOException(errMsg))
            }

            val json = JSONObject(body)
            val reply = json.optString("reply").trim()
            if (reply.isBlank()) return@withContext Result.failure(IOException("Empty reply from SONA AI."))
            val spokenText = json.optString("spokenText", reply).ifBlank { reply }

            val actionObj = json.optJSONObject("phoneAction")
            val phoneAction = if (actionObj != null && actionObj.optString("type", "none") != "none") {
                PhoneAction(
                    type = actionObj.optString("type"),
                    label = actionObj.optString("label"),
                    androidIntent = actionObj.optString("androidIntent"),
                    detail = actionObj.optString("detail")
                )
            } else null

            Result.success(AiReply(text = reply, spokenText = spokenText, phoneAction = phoneAction))
        } catch (e: IOException) {
            Result.failure(IOException("Network error. Check internet connection and backend URL.", e))
        } finally {
            connection?.disconnect()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/SonaSpeechRecognizer.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/SonaTextToSpeech.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/service/PhoneControlManager.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.service

import android.content.Context
import android.content.Intent
import android.hardware.camera2.CameraManager
import android.media.AudioManager
import android.net.Uri
import android.provider.AlarmClock
import com.sonaai.app.model.PhoneAction

class PhoneControlManager(private val context: Context) {
    fun execute(action: PhoneAction): Boolean {
        return when (action.type) {
            "flashlight" -> toggleFlashlight(enabled = action.detail.equals("ON", ignoreCase = true))
            "alarm" -> openAlarmIntent(hour = 7, minute = 0, label = "SONA AI Alarm")
            "call" -> openDialer(action.detail)
            "volume" -> adjustVolume(raise = !action.detail.contains("down", ignoreCase = true))
            "open_app" -> launchPackage(action.detail)
            else -> false
        }
    }

    fun toggleFlashlight(enabled: Boolean): Boolean = runCatching {
        val manager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
        val cameraId = manager.cameraIdList.firstOrNull() ?: return false
        manager.setTorchMode(cameraId, enabled)
        true
    }.getOrDefault(false)

    fun openAlarmIntent(hour: Int, minute: Int, label: String): Boolean = runCatching {
        context.startActivity(Intent(AlarmClock.ACTION_SET_ALARM).apply {
            putExtra(AlarmClock.EXTRA_HOUR, hour)
            putExtra(AlarmClock.EXTRA_MINUTES, minute)
            putExtra(AlarmClock.EXTRA_MESSAGE, label)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        })
        true
    }.getOrDefault(false)

    fun openDialer(phoneNumber: String): Boolean = runCatching {
        val cleaned = phoneNumber.filter { it.isDigit() || it == '+' }
        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:$cleaned")).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        })
        true
    }.getOrDefault(false)

    fun adjustVolume(raise: Boolean): Boolean {
        val audio = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        audio.adjustStreamVolume(
            AudioManager.STREAM_MUSIC,
            if (raise) AudioManager.ADJUST_RAISE else AudioManager.ADJUST_LOWER,
            AudioManager.FLAG_SHOW_UI
        )
        return true
    }

    fun launchPackage(packageName: String): Boolean = runCatching {
        val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        true
    }.getOrDefault(false)
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/theme/Color.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.theme

import androidx.compose.ui.graphics.Color

val Obsidian = Color(0xFF02050A)
val SurfaceDark = Color(0xFF070E18)
val SurfaceElevated = Color(0xFF0C1626)
val NeonBlue = Color(0xFF00D4FF)
val DeepElectricBlue = Color(0xFF0077FF)
val SoftIceText = Color(0xFFE6F4FF)
val MutedBlueText = Color(0xFF7BA8CC)
val NeonBorder = Color(0x2E00D4FF)
val ErrorRose = Color(0xFFFF6B81)
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/theme/Theme.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val SonaColorScheme = darkColorScheme(
    primary = NeonBlue,
    onPrimary = Obsidian,
    secondary = DeepElectricBlue,
    onSecondary = SoftIceText,
    background = Obsidian,
    onBackground = SoftIceText,
    surface = SurfaceDark,
    onSurface = SoftIceText,
    surfaceVariant = SurfaceElevated,
    onSurfaceVariant = MutedBlueText,
    outline = NeonBorder,
    error = ErrorRose
)

@Composable
fun SonaAITheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = SonaColorScheme, content = content)
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/components/SonaAvatar.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.sonaai.app.R
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.theme.DeepElectricBlue
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.Obsidian

@Composable
fun SonaAvatar(
    state: AssistantState,
    size: Dp = 260.dp,
    modifier: Modifier = Modifier
) {
    val infinite = rememberInfiniteTransition(label = "sonaRings")
    val outerAngle by infinite.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            tween(
                durationMillis = if (state == AssistantState.PROCESSING || state == AssistantState.HELLO_SONA_DETECTED) 4200 else 14000,
                easing = LinearEasing
            ),
            RepeatMode.Restart
        ),
        label = "outerAngle"
    )
    val innerAngle by infinite.animateFloat(
        initialValue = 360f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            tween(
                durationMillis = if (
                    state == AssistantState.WAITING_FOR_HELLO_SONA ||
                    state == AssistantState.LISTENING_TO_USER ||
                    state == AssistantState.SPEAKING ||
                    state == AssistantState.HELLO_SONA_DETECTED
                ) 3600 else 9500,
                easing = LinearEasing
            ),
            RepeatMode.Restart
        ),
        label = "innerAngle"
    )
    val pulse by infinite.animateFloat(
        initialValue = 0.94f,
        targetValue = if (state != AssistantState.WAKE_WORD_OFF) 1.09f else 1.0f,
        animationSpec = infiniteRepeatable(tween(850), RepeatMode.Reverse),
        label = "pulse"
    )

    Box(modifier = modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.matchParentSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        NeonBlue.copy(alpha = if (state == AssistantState.HELLO_SONA_DETECTED) 0.45f else 0.25f),
                        DeepElectricBlue.copy(alpha = 0.1f),
                        Color.Transparent
                    )
                ),
                radius = (this.size.minDimension / 2f) * pulse
            )
            rotate(outerAngle) {
                drawArc(
                    color = NeonBlue.copy(alpha = 0.9f),
                    startAngle = 0f,
                    sweepAngle = 110f,
                    useCenter = false,
                    style = Stroke(width = 5f, cap = StrokeCap.Round)
                )
                drawArc(
                    color = DeepElectricBlue.copy(alpha = 0.7f),
                    startAngle = 160f,
                    sweepAngle = 130f,
                    useCenter = false,
                    style = Stroke(width = 4f, cap = StrokeCap.Round)
                )
            }
            rotate(innerAngle) {
                drawArc(
                    color = NeonBlue.copy(alpha = 0.55f),
                    startAngle = 40f,
                    sweepAngle = 80f,
                    useCenter = false,
                    style = Stroke(width = 3f, cap = StrokeCap.Round),
                    size = this.size * 0.86f,
                    topLeft = Offset(this.size.width * 0.07f, this.size.height * 0.07f)
                )
            }
        }

        Image(
            painter = painterResource(id = R.drawable.sona_avatar),
            contentDescription = "SONA AI Avatar",
            contentScale = ContentScale.Crop,
            modifier = Modifier
                .size(size * 0.72f)
                .clip(CircleShape)
                .background(Obsidian)
                .border(1.5.dp, NeonBlue.copy(alpha = 0.65f), CircleShape)
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/components/VoiceVisualizer.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.unit.dp
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.theme.NeonBlue
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.sin

@Composable
fun VoiceVisualizer(
    state: AssistantState,
    audioLevel: Float,
    barCount: Int = 27,
    modifier: Modifier = Modifier
) {
    val transition = rememberInfiniteTransition(label = "visualizer")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2f * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(1400, easing = LinearEasing), RepeatMode.Restart),
        label = "phase"
    )

    Canvas(modifier = modifier.fillMaxWidth().height(48.dp)) {
        val step = size.width / barCount
        val barWidth = (step * 0.42f).coerceAtLeast(4f)
        val half = (barCount - 1) / 2f

        for (i in 0 until barCount) {
            val dist = abs(i - half) / half
            val envelope = (1f - dist * 0.78f).coerceAtLeast(0.18f)
            val wave = (sin(phase + i * 0.55f) + 1f) * 0.5f

            val heightFraction = when (state) {
                AssistantState.HELLO_SONA_DETECTED -> (0.55f + wave * 0.45f) * envelope
                AssistantState.LISTENING_TO_USER -> (0.20f + (audioLevel.coerceIn(0.2f, 1f) * wave * 0.80f)) * envelope
                AssistantState.WAITING_FOR_HELLO_SONA -> (0.16f + (audioLevel.coerceIn(0.12f, 0.7f) * wave * 0.50f)) * envelope
                AssistantState.SPEAKING -> (0.22f + wave * 0.78f) * envelope
                AssistantState.PROCESSING -> (0.16f + wave * 0.48f) * envelope
                AssistantState.WAKE_WORD_OFF -> 0.14f + wave * 0.14f * envelope
            }

            val barHeight = (size.height * heightFraction).coerceAtLeast(6f)
            val x = i * step + (step - barWidth) / 2f
            val y = (size.height - barHeight) / 2f

            drawRoundRect(
                color = NeonBlue.copy(alpha = if (state == AssistantState.WAKE_WORD_OFF) 0.45f else 0.92f),
                topLeft = Offset(x, y),
                size = Size(barWidth, barHeight),
                cornerRadius = CornerRadius(barWidth / 2f, barWidth / 2f)
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/navigation/SonaNavHost.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChatBubble
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.sonaai.app.ui.screens.ChatScreen
import com.sonaai.app.ui.screens.HomeScreen
import com.sonaai.app.ui.screens.SettingsScreen
import com.sonaai.app.ui.screens.SplashScreen
import com.sonaai.app.ui.screens.VoiceScreen
import com.sonaai.app.ui.theme.NeonBlue
import com.sonaai.app.ui.theme.Obsidian
import com.sonaai.app.ui.theme.SurfaceDark
import com.sonaai.app.viewmodel.SonaViewModel

enum class SonaTab(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Default.Home),
    CHAT("Chat", Icons.Default.ChatBubble),
    VOICE("Voice", Icons.Default.GraphicEq),
    SETTINGS("Settings", Icons.Default.Settings)
}

@Composable
fun SonaNavHost(
    viewModel: SonaViewModel,
    onStartWakeListening: () -> Unit,
    onStopWakeListening: () -> Unit,
    onOpenBatterySettings: () -> Unit,
    onOpenAppSettings: () -> Unit
) {
    val state by viewModel.uiState.collectAsState()
    var showSplash by remember { mutableStateOf(true) }
    var currentTab by remember { mutableStateOf(SonaTab.HOME) }

    if (showSplash) {
        SplashScreen(onFinished = { showSplash = false })
        return
    }

    Scaffold(
        containerColor = Obsidian,
        bottomBar = {
            NavigationBar(containerColor = SurfaceDark) {
                SonaTab.entries.forEach { tab ->
                    NavigationBarItem(
                        selected = currentTab == tab,
                        onClick = { currentTab = tab },
                        icon = {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label,
                                tint = if (currentTab == tab) NeonBlue else Color.Gray
                            )
                        },
                        label = { Text(tab.label) }
                    )
                }
            }
        }
    ) { padding ->
        val mod = Modifier.padding(padding)
        when (currentTab) {
            SonaTab.HOME -> HomeScreen(
                state = state,
                onStartListening = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onStopListening = viewModel::stopAllListening,
                onStartWakeWord = {
                    viewModel.stopAllListening()
                    onStartWakeListening()
                },
                onStopWakeWord = {
                    onStopWakeListening()
                    viewModel.stopAllListening()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onStopSpeaking = viewModel::stopSpeaking,
                onSendMessage = viewModel::sendMessage,
                modifier = mod
            )
            SonaTab.CHAT -> ChatScreen(
                state = state,
                onMicClick = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onSendMessage = viewModel::sendMessage,
                onClearHistory = viewModel::clearHistory,
                modifier = mod
            )
            SonaTab.VOICE -> VoiceScreen(
                state = state,
                onStartListening = {
                    onStopWakeListening()
                    com.sonaai.app.service.MicrophoneSessionLock.release(
                        com.sonaai.app.model.MicSessionOwner.WAKE_WORD
                    )
                    viewModel.startVoiceCommandCapture()
                },
                onStopListening = viewModel::stopAllListening,
                onStartWakeWord = {
                    viewModel.stopAllListening()
                    onStartWakeListening()
                },
                onStopWakeWord = {
                    onStopWakeListening()
                    viewModel.stopAllListening()
                },
                onToggleMute = viewModel::toggleMuteVoice,
                onStopSpeaking = viewModel::stopSpeaking,
                onLanguageChange = viewModel::setLanguage,
                modifier = mod
            )
            SonaTab.SETTINGS -> SettingsScreen(
                state = state,
                onLanguageChange = viewModel::setLanguage,
                onToggleMute = viewModel::toggleMuteVoice,
                onSpeechRateChange = viewModel::setSpeechRate,
                onToggleListeningPreference = viewModel::setListeningPreference,
                onOpenBatterySettings = onOpenBatterySettings,
                onOpenAppSettings = onOpenAppSettings,
                onClearHistory = viewModel::clearHistory,
                modifier = mod
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/screens/SplashScreen.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sonaai.app.model.AssistantState
import com.sonaai.app.ui.components.SonaAvatar
import com.sonaai.app.ui.theme.MutedBlueText
import com.sonaai.app.ui.theme.Obsidian
import com.sonaai.app.ui.theme.SoftIceText
import kotlinx.coroutines.delay

@Composable
fun SplashScreen(onFinished: () -> Unit) {
    LaunchedEffect(Unit) {
        delay(1900)
        onFinished()
    }

    Column(
        modifier = Modifier.fillMaxSize().background(Obsidian),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        SonaAvatar(state = AssistantState.SPEAKING, size = 220.dp)
        Spacer(Modifier.height(28.dp))
        Text(text = "SONA AI", fontSize = 36.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 6.sp, color = SoftIceText)
        Spacer(Modifier.height(8.dp))
        Text(text = "Your intelligent voice companion", fontSize = 14.sp, color = MutedBlueText)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/screens/HomeScreen.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.screens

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
                    else -> state.interimTranscript.ifBlank { latestReply ?: "Say \\"Hello Sona\\" or tap Start Listening." }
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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/screens/ChatScreen.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.screens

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
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/screens/VoiceScreen.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.sonaai.app.model.AppLanguage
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
fun VoiceScreen(
    state: SonaUiState,
    onStartListening: () -> Unit,
    onStopListening: () -> Unit,
    onStartWakeWord: () -> Unit,
    onStopWakeWord: () -> Unit,
    onToggleMute: () -> Unit,
    onStopSpeaking: () -> Unit,
    onLanguageChange: (AppLanguage) -> Unit,
    modifier: Modifier = Modifier
) {
    val isWakeArmed = state.assistantState == AssistantState.WAITING_FOR_HELLO_SONA || state.isWakeServiceRunning
    val isCommandListening = state.assistantState == AssistantState.LISTENING_TO_USER
    val statusText = when (state.assistantState) {
        AssistantState.WAKE_WORD_OFF -> "Wake Word OFF"
        AssistantState.WAITING_FOR_HELLO_SONA -> "Waiting for Hello Sona"
        AssistantState.HELLO_SONA_DETECTED -> "Hello Sona Detected"
        AssistantState.LISTENING_TO_USER -> "Listening to User"
        AssistantState.PROCESSING -> "Processing"
        AssistantState.SPEAKING -> "Speaking"
    }

    Column(
        modifier = modifier.fillMaxSize().padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(text = statusText, color = NeonBlue, fontWeight = FontWeight.SemiBold)
            Text(
                text = if (state.isWakeServiceRunning) {
                    if (state.isScreenLocked) "Foreground service active · Screen locked" else "Microphone active · Single session lock"
                } else {
                    "Speech-Recognition Fallback (foreground service)"
                },
                color = MutedBlueText
            )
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

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            SonaAvatar(state = state.assistantState, size = 270.dp)
            Spacer(Modifier.height(16.dp))
            VoiceVisualizer(state = state.assistantState, audioLevel = state.audioLevel, barCount = 33)
            Spacer(Modifier.height(14.dp))
            if (state.rebootedSinceLastSession) {
                Text(
                    text = "Device restarted. Microphone stayed off for privacy. Tap Start Wake Word to resume.",
                    color = MutedBlueText,
                    textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(8.dp))
            }
            Text(
                text = when (state.assistantState) {
                    AssistantState.HELLO_SONA_DETECTED -> "Ji Babu, main sun rahi hoon. Boliye jaan."
                    AssistantState.WAITING_FOR_HELLO_SONA -> state.interimTranscript.ifBlank { "Waiting for \\"Hello Sona\\"…" }
                    AssistantState.LISTENING_TO_USER -> state.interimTranscript.ifBlank { "Listening to User…" }
                    else -> state.messages.lastOrNull { !it.isUser }?.text ?: "Tap Start Wake Word for \\"Hello Sona\\" or use Start Listening below."
                },
                color = SoftIceText,
                textAlign = TextAlign.Center
            )
            state.errorMessage?.let { err ->
                Spacer(Modifier.height(8.dp))
                Text(text = err, color = ErrorRose, textAlign = TextAlign.Center)
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                Button(
                    onClick = onStartWakeWord,
                    enabled = !isWakeArmed,
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = NeonBlue, contentColor = Obsidian),
                    modifier = Modifier.weight(1f).height(52.dp)
                ) {
                    Text("Start Wake Word")
                }

                OutlinedButton(
                    onClick = onStopWakeWord,
                    enabled = isWakeArmed || state.assistantState == AssistantState.HELLO_SONA_DETECTED,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.weight(1f).height(52.dp)
                ) {
                    Text("Stop Wake Word", color = SoftIceText)
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = { if (isCommandListening) onStopListening() else onStartListening() },
                    modifier = Modifier.weight(1f)
                ) {
                    Text(if (isCommandListening) "Stop Listening" else "Start Listening", color = NeonBlue)
                }
                OutlinedButton(onClick = onToggleMute, modifier = Modifier.weight(1f)) {
                    Text(if (state.isVoiceMuted) "Unmute Voice" else "Mute Voice", color = MutedBlueText)
                }
                OutlinedButton(
                    onClick = onStopSpeaking,
                    enabled = state.assistantState == AssistantState.SPEAKING,
                    modifier = Modifier.weight(1f)
                ) {
                    Text("Stop Voice", color = MutedBlueText)
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/sonaai/app/ui/screens/SettingsScreen.kt',
    language: 'kotlin',
    content: `package com.sonaai.app.ui.screens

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
            Text("Speech rate: \${String.format("%.1f", state.speechRate)}x", color = SoftIceText)
            Slider(value = state.speechRate, onValueChange = onSpeechRateChange, valueRange = 0.7f..1.4f)
        }

        HorizontalDivider(color = NeonBlue.copy(alpha = 0.16f))

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Background Assistant & Session", color = SoftIceText, fontWeight = FontWeight.Medium)
            Text(
                text = "Active mic session: \${state.activeSessionOwner.name} · Service running: \${state.isWakeServiceRunning}",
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
                text = "Microphone permission: \${if (state.micPermissionGranted) "Granted" else "Not granted"}",
                color = MutedBlueText,
                fontSize = 12.sp
            )
            Text(
                text = "Battery optimization: \${if (state.batteryOptimizationIgnored) "Unrestricted" else "Restricted (may pause listening)"}",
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
`,
  },
];
