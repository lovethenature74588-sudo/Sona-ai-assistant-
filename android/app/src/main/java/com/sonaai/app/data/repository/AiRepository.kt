package com.sonaai.app.data.repository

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
