# SONA AI

SONA AI is a futuristic black-and-neon-blue voice companion app featuring a glowing circular AI avatar, animated voice visualizer, bilingual Hindi/Hinglish/English conversations, female-preferred Text-to-Speech, Speech Recognition, `"Hello Sona"` wake-word detection (Speech-Recognition Fallback), Android phone-control intent mapping, and an exportable native Kotlin + Jetpack Compose Android Studio project.

## Features

- **Conversational AI Companion**: Powered by Gemini via a secure Express backend (`server.ts`). The API key is never exposed in the browser or Android APK.
- **Hindi, Hinglish & English Support**: Speaks naturally in the user's language with affectionate, caring replies and emoji-free `spokenText` for smooth Text-to-Speech readout.
- **Voice Interaction**: Web Speech Recognition for mic input and female-preferred Text-to-Speech output with mute, speed, and pitch controls.
- **Wake Word Detection**: `"Hello Sona"` wake phrase using a clearly labeled **Speech-Recognition Fallback** with 6 UI states (`Wake Word OFF`, `Waiting for Hello Sona`, `Hello Sona Detected`, `Listening to User`, `Processing`, `Speaking`).
- **Phone-Control Intent Mapping**: Detects flashlight, alarm, timer, dialer, volume, and app launch commands (previewed on web, executed natively in `PhoneControlManager.kt`).
- **Exportable Android Project (39 files)**: Download `SONA-AI-Android.zip` from **Settings → Android Kotlin Project** to build a native Android APK in Android Studio.

## Running the Web App Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your server-side key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```
3. Build and start the server:
   ```bash
   npm run build
   npm start
   ```
   The app runs on port `3000`.

## Building the Android APK

### Option 1: Automatic Build via GitHub Actions (No PC Needed)

The native Kotlin + Jetpack Compose project lives in `android/`, and `.github/workflows/build-android-apk.yml` automatically builds an installable debug APK on GitHub:

1. Push/sync this repository to GitHub (`main` branch).
2. Open the **Actions** tab → **Build Android APK** (starts automatically on push, or tap **Run workflow**).
3. Wait for the green checkmark (~3–5 minutes), then download **`SONA-AI-debug.apk`** from either:
   - **Releases → SONA AI Debug APK (`latest-debug`)**, or
   - The workflow run's **Artifacts → `SONA-AI-debug-apk`**.
4. Install it on your Android phone (enable *Install unknown apps* if prompted).

> **Note:** No `GEMINI_API_KEY` is ever placed in the APK. You can optionally override the backend URL via a GitHub Repository Variable named `BACKEND_BASE_URL` (Settings → Secrets and variables → Actions → Variables).

### Option 2: Build Locally in Android Studio

1. Open the **`android/`** folder (or download `SONA-AI-Android.zip` from **Settings → Android Kotlin Project** in the web app).
2. Open it in **Android Studio (Ladybug 2024.2+ with JDK 17)**.
3. Set `BACKEND_BASE_URL` in `local.properties` to your running `server.ts` URL (do **not** put `GEMINI_API_KEY` in the APK).
4. Let Gradle sync (Gradle 8.9), then choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
   - Output path: `app/build/outputs/apk/debug/app-debug.apk`
   - Application ID: `com.sonaai.app`
