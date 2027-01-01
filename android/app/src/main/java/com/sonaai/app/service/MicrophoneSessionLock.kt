package com.sonaai.app.service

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
