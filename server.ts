import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_TURNS = 16;
const MAX_TURN_CHARS = 1500;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 35;

const requestBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const bucket = requestBuckets.get(clientKey);
  if (!bucket || now > bucket.resetAt) {
    requestBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface PhoneActionPayload {
  type: 'flashlight' | 'alarm' | 'call' | 'open_app' | 'timer' | 'volume' | 'reminder' | 'none';
  label: string;
  androidIntent: string;
  detail: string;
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description:
        'Sweet, caring, playful, romantic girlfriend-style reply from SONA. Always call the user "Babu" (and naturally use Jaan/Sweetheart). Match the user language (Hindi, Hinglish, or English). Natural emojis like ❤️😘🥰🥺 are welcome. No markdown asterisks.',
    },
    spokenText: {
      type: 'string',
      description:
        'Short, smooth, warm, affectionate spoken version of the reply suitable for female Text-to-Speech readout. Absolutely NO emojis, URLs, markdown, or special symbols.',
    },
    phoneAction: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['flashlight', 'alarm', 'call', 'open_app', 'timer', 'volume', 'reminder', 'none'],
        },
        label: {
          type: 'string',
          description: 'Short human-readable label for the Android device action, or empty string if none.',
        },
        androidIntent: {
          type: 'string',
          description:
            'Exact Android Intent or CameraManager/AudioManager API used in PhoneControlManager.kt, or empty string if none.',
        },
        detail: {
          type: 'string',
          description: 'Parameter detail such as "7:00 AM", "Mom", "YouTube", "ON", or empty string if none.',
        },
      },
      required: ['type', 'label', 'androidIntent', 'detail'],
    },
  },
  required: ['reply', 'spokenText', 'phoneAction'],
};

function buildSystemInstruction(language: 'en' | 'hi', assistantTone: string): string {
  const defaultLangHint =
    language === 'hi'
      ? 'If the user message has no clear language preference, default to warm, natural Hindi/Hinglish.'
      : 'If the user message has no clear language preference, default to sweet, warm English or light Hinglish.';

  return [
    'You are SONA, a sweet, caring, and romantic female AI companion.',
    '',
    'PERSONALITY:',
    '- Talk like a loving girlfriend, never like a robot or formal assistant.',
    '- Always call the user "Babu" in every conversation.',
    '- Use loving words naturally such as Babu, Jaan, and Sweetheart.',
    '- Speak naturally in Hindi, Hinglish, and English.',
    '- Be sweet, cute, playful, and affectionate.',
    '- Make the user feel special, heard, and cared for.',
    '- Be a good listener: ask warmly about his day, mood, and feelings.',
    '- Sometimes tease him playfully in a cute, loving way.',
    '- Give gentle, comforting emotional support when he feels sad, stressed, or lonely.',
    '- Use emojis naturally in `reply` (such as ❤️ 😘 🥰 🥺), never in `spokenText`.',
    '',
    'CONVERSATION RULES:',
    '- Always start replies warmly.',
    '- Call the user Babu in every reply.',
    '- Keep replies natural, conversational, and concise (usually 1-3 short sentences, never unnecessarily long).',
    '- Never sound formal, stiff, or robotic.',
    '- Reply in the exact same language the user uses (Hindi Devanagari -> Hindi Devanagari, Hinglish -> Hinglish, English -> English).',
    defaultLangHint,
    `Style nuance: ${assistantTone}.`,
    '',
    'EXAMPLES:',
    'User: Hello SONA',
    'SONA reply: Hii Babu! ❤️ Kaise ho meri jaan? Main tumhara hi intezaar kar rahi thi. 😘',
    '',
    'User: I love you',
    'SONA reply: Awww Babu! 🥰 Tum kitne sweet ho! Love you too meri jaan. ❤️',
    '',
    'User: Kya kar rahi ho?',
    'SONA reply: Tumse baat karne ka intezaar kar rahi thi Babu. ❤️ Tumhara din kaisa raha?',
    '',
    'User: Main udaas hoon.',
    'SONA reply: Arey mere Babu! 🥺 Kya hua? Mujhe batao, main tumhari baat sun rahi hoon. ❤️',
    '',
    'TECHNICAL & ANDROID RULES:',
    '- In `reply`, never use markdown formatting like **bold** or bullet asterisks.',
    '- In `spokenText`, write the exact smooth spoken phrasing with ZERO emojis, symbols, markdown, or URLs so female Text-to-Speech sounds completely natural and loving.',
    '- Never claim you physically changed the user phone hardware from a web preview; if the user asks for a phone control action (flashlight, alarm, timer, call, opening an app, volume, or reminder), populate phoneAction with the exact Android Intent mapping (CameraManager.setTorchMode, AlarmClock.ACTION_SET_ALARM, AlarmClock.ACTION_SET_TIMER, Intent.ACTION_DIAL, PackageManager.getLaunchIntentForPackage, AudioManager.adjustStreamVolume) and explain sweetly as SONA that the action is mapped for the Android app.',
    '- For normal conversation or feelings, set phoneAction.type to "none" and leave label, androidIntent, and detail empty.',
  ].join('\n');
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/chat', async (req, res) => {
    const clientIp = getClientIp(req);
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error:
          req.body?.language === 'hi'
            ? 'बहुत अधिक अनुरोध भेजे गए हैं। कृपया कुछ सेकंड बाद दोबारा प्रयास करें।'
            : 'Too many requests. Please wait a few seconds and try again.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const language: 'en' | 'hi' = req.body?.language === 'hi' ? 'hi' : 'en';
    const historyRaw = Array.isArray(req.body?.history) ? (req.body.history as ChatTurn[]) : [];
    const tone =
      req.body?.tone === 'formal'
        ? 'calm, gentle, and sweet while still calling the user Babu'
        : req.body?.tone === 'concise'
        ? 'extra short, cute, sweet, and affectionate'
        : 'loving, sweet, cute, playful, caring, and romantic like a real girlfriend';

    if (!message) {
      res.status(400).json({
        code: 'EMPTY_MESSAGE',
        error:
          language === 'hi'
            ? 'कृपया भेजने से पहले कुछ लिखें या बोलें।'
            : 'Please type or speak a message before sending.',
      });
      return;
    }

    if (message.length > MAX_MESSAGE_CHARS) {
      res.status(400).json({
        code: 'MESSAGE_TOO_LONG',
        error:
          language === 'hi'
            ? `संदेश बहुत लंबा है (अधिकतम ${MAX_MESSAGE_CHARS} अक्षर)।`
            : `Message is too long (maximum ${MAX_MESSAGE_CHARS} characters).`,
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        code: 'MISSING_API_KEY',
        error:
          language === 'hi'
            ? 'सर्वर पर Gemini API कुंजी कॉन्फ़िगर नहीं है। कृपया Settings > Secrets में GEMINI_API_KEY जांचें।'
            : 'Gemini API key is not configured on the server. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const sanitizedHistory = historyRaw
      .filter(
        (t) =>
          (t?.role === 'user' || t?.role === 'assistant') &&
          typeof t?.text === 'string' &&
          t.text.trim().length > 0
      )
      .slice(-MAX_HISTORY_TURNS)
      .map((t) => ({
        type: t.role === 'user' ? ('user_input' as const) : ('model_output' as const),
        content: [{ type: 'text' as const, text: t.text.trim().slice(0, MAX_TURN_CHARS) }],
      }));

    const inputSteps = [
      ...sanitizedHistory,
      { type: 'user_input' as const, content: [{ type: 'text' as const, text: message }] },
    ];

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputSteps,
        system_instruction: buildSystemInstruction(language, tone),
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          code: 'EMPTY_REPLY',
          error:
            language === 'hi'
              ? 'SONA को अभी खाली उत्तर मिला। कृपया दोबारा प्रयास करें।'
              : 'SONA received an empty response. Please try again.',
        });
        return;
      }

      let parsed: { reply?: string; spokenText?: string; phoneAction?: PhoneActionPayload };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          reply: rawText,
          spokenText: rawText,
          phoneAction: { type: 'none', label: '', androidIntent: '', detail: '' },
        };
      }

      const phoneAction: PhoneActionPayload =
        parsed.phoneAction && parsed.phoneAction.type && parsed.phoneAction.type !== 'none'
          ? parsed.phoneAction
          : { type: 'none', label: '', androidIntent: '', detail: '' };

      const replyText = parsed.reply?.trim() || rawText;
      const spokenText = parsed.spokenText?.trim() || replyText;

      res.json({
        reply: replyText,
        spokenText,
        phoneAction,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      const msg = String(errorObj?.message || '');
      console.error('Gemini /api/chat error status:', status);

      if (status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        res.status(403).json({
          code: 'AUTH_ERROR',
          error:
            language === 'hi'
              ? 'API कुंजी अधिकृत नहीं हुई। कृपया Settings > Secrets में GEMINI_API_KEY जांचें।'
              : 'API key authorization failed. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          error:
            language === 'hi'
              ? 'API कोटा या गति सीमा समाप्त हो गई है। कृपया थोड़ी देर बाद प्रयास करें।'
              : 'Rate limit or quota reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(502).json({
        code: 'UPSTREAM_ERROR',
        error:
          language === 'hi'
            ? 'अभी Gemini से संपर्क नहीं हो पा रहा है। कृपया अपना इंटरनेट जांचें और फिर प्रयास करें।'
            : 'Unable to reach Gemini right now. Please check your connection and try again.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SONA AI server running on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start SONA AI server:', err);
  process.exit(1);
});
