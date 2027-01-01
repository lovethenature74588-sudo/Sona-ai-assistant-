package com.sonaai.app.service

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
