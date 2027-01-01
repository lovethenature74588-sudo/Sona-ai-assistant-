# SONA AI — Native Android App (Kotlin + Jetpack Compose)

A futuristic black and neon blue Android AI assistant featuring:
- **Wake word ("Hello Sona")** via an explicitly started Android Foreground Service (`WakeWordForegroundService`) with persistent notification and **Start Listening** / **Stop Listening** actions
- **Single microphone session lock** (`MicrophoneSessionLock`) preventing duplicate `SpeechRecognizer` instances across foreground service, conversation capture, and restarts
- **Local preference & UI state persistence** (`AssistantPreferences`) restoring language, mute, speech rate, listening preference, and last UI state on app restart
- **Safe reboot behavior** (`BootCompletedReceiver` + `BOOT_COUNT` check): never silently starts the microphone after reboot; marks assistant inactive and asks the user to re-enable listening
- **Battery optimization & permission guidance** (`BatteryOptimizationHelper`) opening Android settings safely without privileged permissions
- **Screen-lock & background transition tracking** inside `WakeWordForegroundService` obeying Android 12–15 microphone privacy restrictions
- **On-device wake-word fallback** (`SpeechRecognizerWakeWordDetector`) — clearly labelled Speech-Recognition Fallback for **"Hello Sona"**. Audio is **never** continuously streamed to Gemini just to detect the wake phrase.
- **Dedicated SDK options** (not bundled here because no license key/model file is provided):
  - **Picovoice Porcupine**: dependency `ai.picovoice:porcupine-android`, requires a custom `hello_sona_android.ppn` model trained in Picovoice Console and a `PORCUPINE_ACCESS_KEY`.
  - **Vosk Offline ASR**: dependency `com.alphacephei:vosk-android`, requires bundled offline Hindi/English acoustic model assets in `src/main/assets/`.
- **Secure Gemini backend proxy** (`POST {BACKEND_BASE_URL}/api/chat`) — `GEMINI_API_KEY` is never embedded in the APK
- **Female-preferred Android `TextToSpeech`** (says *"Ji Babu, main sun rahi hoon. Boliye jaan."* on wake)
- **Bilingual Hindi & English** UI, speech recognition, and replies
- **6 explicit states**: `WAKE_WORD_OFF`, `WAITING_FOR_HELLO_SONA`, `HELLO_SONA_DETECTED`, `LISTENING_TO_USER`, `PROCESSING`, `SPEAKING`
- **Intent-based `PhoneControlManager`** (flashlight, alarm, dialer, volume, app launch)

## Compatibility
- `minSdk = 26` (Android 8.0)
- `targetSdk = 35` / `compileSdk = 35` (Android 15)
- Uses `foregroundServiceType="microphone"`, `START_NOT_STICKY`, `POST_NOTIFICATIONS`, and `BOOT_COMPLETED` (never auto-starts mic after reboot).

## Required Setup Steps
1. Open this folder in **Android Studio** (Ladybug 2024.2 or newer) with **JDK 17**.
2. Deploy your secure SONA AI backend (`server.ts`) with `GEMINI_API_KEY` in server environment secrets.
3. Add to `local.properties` (never commit to Git):
   ```properties
   BACKEND_BASE_URL=https://your-sona-backend.example.com
   ```
4. Sync Gradle and run on a **physical Android device**.
5. Grant **Microphone** (`RECORD_AUDIO`) and **Notifications** (`POST_NOTIFICATIONS`, Android 13+) when prompted, and review **Battery Optimization Guidance** in Settings.
6. Test Step 5 flow on device: tap **Start Wake Word** → lock screen → test *"Hello Sona"* where OEM/Android permits → tap **Stop Listening** on the persistent notification → reopen app → confirm no duplicate microphone session and reboot stays inactive.

## Android Permissions Explained
- `INTERNET`: Connects to your secure HTTPS Gemini backend proxy.
- `RECORD_AUDIO`: Runtime permission for wake-word detection and voice input.
- `FOREGROUND_SERVICE` & `FOREGROUND_SERVICE_MICROPHONE`: Required on Android 14+ for an explicitly user-started listening session with a visible notification.
- `POST_NOTIFICATIONS`: Required on Android 13+ to display the persistent listening notification and **Start Listening** / **Stop Listening** actions.
- `RECEIVE_BOOT_COMPLETED`: Marks the assistant inactive after device reboot so the mic is never silently restarted.
- `CAMERA`: Optional hardware flashlight control via `CameraManager.setTorchMode`.
- `com.android.alarm.permission.SET_ALARM`: Opens the Clock app to set alarms by voice.

## Known Android Background Limitations
- Android 12–15 blocks apps from starting a microphone foreground service silently from the background or after reboot.
- Some OEMs (Xiaomi, Oppo, Vivo, Samsung) throttle `SpeechRecognizer` while the screen is locked even with a foreground service; disabling battery optimization helps, and a dedicated offline engine (Porcupine/Vosk) is recommended for reliable screen-off hotwording.
