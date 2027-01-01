package com.sonaai.app.service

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
