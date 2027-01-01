package com.sonaai.app.data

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
