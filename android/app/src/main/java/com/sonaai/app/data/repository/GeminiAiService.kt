package com.sonaai.app.data.repository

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
            val endpoint = URL("${backendBaseUrl.trimEnd('/')}/api/chat")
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
