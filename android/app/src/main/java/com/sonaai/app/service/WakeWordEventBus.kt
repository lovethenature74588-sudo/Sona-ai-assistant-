package com.sonaai.app.service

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
