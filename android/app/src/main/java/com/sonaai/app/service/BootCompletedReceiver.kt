package com.sonaai.app.service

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
