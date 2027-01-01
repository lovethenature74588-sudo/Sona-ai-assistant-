import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home, MessageSquare, AudioLines, Settings, RotateCcw } from 'lucide-react';
import { SplashScreen } from './components/SplashScreen';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { VoiceView } from './components/VoiceView';
import { SettingsView } from './components/SettingsView';
import { useSpeechAssistant } from './hooks/useSpeechAssistant';
import { STRINGS } from './data/i18n';
import {
  DEFAULT_SETTINGS,
  WAKE_GREETING,
  type AppTab,
  type AssistantState,
  type ChatMessage,
  type Language,
  type PhoneAction,
  type SonaSettings,
} from './types/sona';

const MESSAGES_KEY = 'sona_ai_messages_v1';
const SETTINGS_KEY = 'sona_ai_settings_v1';

function loadStoredMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is ChatMessage =>
        Boolean(m) &&
        typeof m === 'object' &&
        typeof m.id === 'string' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        typeof m.timestamp === 'number'
    );
  } catch {
    return [];
  }
}

function loadStoredSettings(): SonaSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_SETTINGS;
    }
    const merged = { ...DEFAULT_SETTINGS, ...parsed } as Partial<SonaSettings>;
    return {
      language: merged.language === 'hi' ? 'hi' : 'en',
      autoSpeak: typeof merged.autoSpeak === 'boolean' ? merged.autoSpeak : DEFAULT_SETTINGS.autoSpeak,
      speechRate:
        typeof merged.speechRate === 'number' && Number.isFinite(merged.speechRate)
          ? Math.max(0.7, Math.min(1.4, merged.speechRate))
          : DEFAULT_SETTINGS.speechRate,
      speechPitch:
        typeof merged.speechPitch === 'number' && Number.isFinite(merged.speechPitch)
          ? Math.max(0.8, Math.min(1.35, merged.speechPitch))
          : DEFAULT_SETTINGS.speechPitch,
      tone:
        merged.tone === 'concise' || merged.tone === 'formal' || merged.tone === 'warm'
          ? merged.tone
          : DEFAULT_SETTINGS.tone,
      phoneControlIntents:
        typeof merged.phoneControlIntents === 'boolean'
          ? merged.phoneControlIntents
          : DEFAULT_SETTINGS.phoneControlIntents,
      continuousListening:
        typeof merged.continuousListening === 'boolean'
          ? merged.continuousListening
          : DEFAULT_SETTINGS.continuousListening,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function createId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [messages, setMessages] = useState<ChatMessage[]>(loadStoredMessages);
  const [settings, setSettings] = useState<SonaSettings>(loadStoredSettings);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isWakeDetected, setIsWakeDetected] = useState(false);
  const resumeWakeAfterReplyRef = useRef(false);

  const lastUserPromptRef = useRef<string>('');
  const settingsRef = useRef(settings);
  const messagesRef = useRef(messages);

  useEffect(() => {
    settingsRef.current = settings;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues
    }
  }, [settings]);

  useEffect(() => {
    messagesRef.current = messages;
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages.slice(-100)));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  const sendToGemini = useCallback(
    async (rawText: string, speakFn?: (text: string, id?: string) => void) => {
      const text = rawText.trim();
      if (!text) return;

      lastUserPromptRef.current = text;
      const currentSettings = settingsRef.current;

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text,
        timestamp: Date.now(),
        language: currentSettings.language,
      };

      const historyPayload = messagesRef.current
        .filter((m) => !m.isError)
        .slice(-16)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      setIsProcessing(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            language: currentSettings.language,
            tone: currentSettings.tone,
            history: historyPayload,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || 'Unable to reach SONA AI right now.');
        }

        const phoneAction: PhoneAction | undefined =
          currentSettings.phoneControlIntents && data?.phoneAction && data.phoneAction.type !== 'none'
            ? data.phoneAction
            : undefined;

        const assistantMsg: ChatMessage = {
          id: createId(),
          role: 'assistant',
          text: String(data.reply || ''),
          spokenText: String(data.spokenText || data.reply || ''),
          timestamp: Date.now(),
          language: currentSettings.language,
          phoneAction,
        };

        setMessages((prev) => [...prev, assistantMsg]);

        if (currentSettings.autoSpeak && speakFn && assistantMsg.spokenText) {
          speakFn(assistantMsg.spokenText, assistantMsg.id);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Network error. Please try again.';
        setMessages((prev) => [
          ...prev,
          {
            id: createId(),
            role: 'assistant',
            text: message,
            timestamp: Date.now(),
            language: currentSettings.language,
            isError: true,
          },
        ]);
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const speakCallbackRef = useRef<(text: string, id?: string, onDone?: () => void) => void>(() => {});
  const startCommandRef = useRef<() => void>(() => {});
  const startWakeRef = useRef<() => void>(() => {});

  const handleWakeWordDetected = useCallback(() => {
    setIsWakeDetected(true);
    resumeWakeAfterReplyRef.current = true;
    const greetingText =
      settingsRef.current.language === 'hi'
        ? STRINGS.hi.wakeGreetingText
        : WAKE_GREETING;

    const triggerCommandCapture = () => {
      setIsWakeDetected(false);
      startCommandRef.current();
    };

    if (!settingsRef.current.autoSpeak) {
      window.setTimeout(triggerCommandCapture, 650);
      return;
    }

    speakCallbackRef.current(greetingText, undefined, () => {
      triggerCommandCapture();
    });
  }, []);

  const speech = useSpeechAssistant({
    language: settings.language,
    rate: settings.speechRate,
    pitch: settings.speechPitch,
    onFinalTranscript: (transcript) => {
      const shouldResumeWake = resumeWakeAfterReplyRef.current;
      resumeWakeAfterReplyRef.current = false;
      void sendToGemini(transcript, (spoken, id) => {
        speakCallbackRef.current(spoken, id, () => {
          if (shouldResumeWake) {
            startWakeRef.current();
          }
        });
      });
    },
    onWakeWordDetected: handleWakeWordDetected,
  });

  useEffect(() => {
    speakCallbackRef.current = speech.speak;
    startCommandRef.current = speech.startCommandListening;
    startWakeRef.current = speech.startWakeWord;
  }, [speech.speak, speech.startCommandListening, speech.startWakeWord]);

  const handleSendMessage = useCallback(
    (text: string) => {
      speech.stopSpeaking();
      void sendToGemini(text, speech.speak);
    },
    [sendToGemini, speech.speak, speech.stopSpeaking]
  );

  const handleRetryLast = useCallback(() => {
    if (lastUserPromptRef.current) {
      void sendToGemini(lastUserPromptRef.current, speech.speak);
    }
  }, [sendToGemini, speech.speak]);

  const handleUpdateSettings = useCallback((patch: Partial<SonaSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleChangeLanguage = useCallback(
    (lang: Language) => {
      speech.stopSpeaking();
      setSettings((prev) => ({ ...prev, language: lang }));
    },
    [speech.stopSpeaking]
  );

  const handleToggleMuteVoice = useCallback(() => {
    setSettings((prev) => {
      const nextAutoSpeak = !prev.autoSpeak;
      if (!nextAutoSpeak) {
        speech.stopSpeaking();
      }
      return { ...prev, autoSpeak: nextAutoSpeak };
    });
  }, [speech.stopSpeaking]);

  const handleClearHistory = useCallback(() => {
    speech.stopSpeaking();
    setMessages([]);
    try {
      localStorage.removeItem(MESSAGES_KEY);
    } catch {
      // Ignore
    }
  }, [speech.stopSpeaking]);

  const assistantState: AssistantState = isWakeDetected
    ? 'wake_detected'
    : isProcessing
    ? 'processing'
    : speech.isSpeaking
    ? 'speaking'
    : speech.isCommandListening
    ? 'listening_to_user'
    : speech.isWakeArmed || speech.isWakeListening
    ? 'waiting_for_wake'
    : 'wake_off';

  const lastAssistantMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return messages[i];
    }
    return null;
  }, [messages]);

  const lastUserMessage = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return messages[i];
    }
    return null;
  }, [messages]);

  const t = STRINGS[settings.language];

  const navItems: { id: AppTab; label: string; Icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'chat', label: t.nav.chat, Icon: MessageSquare },
    { id: 'voice', label: t.nav.voice, Icon: AudioLines },
    { id: 'settings', label: t.nav.settings, Icon: Settings },
  ];

  return (
    <div className="h-[100dvh] w-full flex flex-col lg:flex-row bg-[#02050A] sona-bg-mesh overflow-hidden">
      {showSplash && (
        <SplashScreen
          language={settings.language}
          onFinish={() => setShowSplash(false)}
        />
      )}

      {/* Desktop Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 shrink-0 border-r border-[#00D4FF]/14 bg-[#030710]/90 p-5 justify-between">
        <div>
          <div className="px-2 pb-7">
            <h1 className="font-display text-xl font-semibold tracking-[0.16em] text-white whitespace-nowrap">
              {t.appName}
            </h1>
            <p className="text-xs text-[#6B97BC] mt-1">{t.splashSubtitle}</p>
          </div>

          <nav className="space-y-1.5" aria-label="Primary navigation">
            {navItems.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center gap-3 px-3.5 min-h-[46px] rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00D4FF]/14 text-[#7BEBFF] border border-[#00D4FF]/35'
                      : 'text-[#84B0D4] hover:text-white hover:bg-[#081322] border border-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          {/* Quick Language Switch */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#07101D] border border-[#00D4FF]/15">
            <button
              type="button"
              onClick={() => handleChangeLanguage('en')}
              className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                settings.language === 'en'
                  ? 'bg-[#00D4FF] text-[#02050A]'
                  : 'text-[#84B0D4] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleChangeLanguage('hi')}
              className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                settings.language === 'hi'
                  ? 'bg-[#00D4FF] text-[#02050A]'
                  : 'text-[#84B0D4] hover:text-white'
              }`}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSplash(true)}
            className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-xl text-xs text-[#6B97BC] hover:text-white hover:bg-[#081322] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.replaySplash}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar (compact <= 52px) */}
      <header className="lg:hidden h-12 shrink-0 flex items-center justify-between px-4 border-b border-[#00D4FF]/12 bg-[#02060D]/90 backdrop-blur-md">
        <span className="font-display text-base font-semibold tracking-[0.16em] text-white whitespace-nowrap">
          {t.appName}
        </span>

        <button
          type="button"
          onClick={() => handleChangeLanguage(settings.language === 'en' ? 'hi' : 'en')}
          className="px-3 min-h-[36px] rounded-lg bg-[#081322] border border-[#00D4FF]/22 text-xs font-medium text-[#8DE8FF] active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
        >
          {settings.language === 'en' ? 'हिन्दी' : 'English'}
        </button>
      </header>

      {/* Main Active Screen */}
      <main className="flex-1 min-h-0 overflow-hidden relative">
        {activeTab === 'home' && (
          <HomeView
            language={settings.language}
            assistantState={assistantState}
            audioLevel={speech.audioLevel}
            interimTranscript={speech.interimTranscript}
            lastAssistantMessage={lastAssistantMessage}
            voiceError={speech.voiceError}
            isVoiceMuted={!settings.autoSpeak}
            isWakeArmed={speech.isWakeArmed}
            onDismissVoiceError={speech.clearVoiceError}
            onToggleCommandMic={speech.toggleCommandListening}
            onStartWakeWord={speech.startWakeWord}
            onStopWakeWord={speech.stopWakeWord}
            onToggleMuteVoice={handleToggleMuteVoice}
            onStopSpeaking={speech.stopSpeaking}
            onSendMessage={handleSendMessage}
            onOpenChat={() => setActiveTab('chat')}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            language={settings.language}
            messages={messages}
            assistantState={assistantState}
            speakingMessageId={speech.speakingMessageId}
            interimTranscript={speech.interimTranscript}
            voiceError={speech.voiceError}
            isVoiceMuted={!settings.autoSpeak}
            onDismissVoiceError={speech.clearVoiceError}
            onSendMessage={handleSendMessage}
            onToggleMic={speech.toggleCommandListening}
            onToggleMuteVoice={handleToggleMuteVoice}
            onSpeakMessage={(msg) => speech.speak(msg.spokenText || msg.text, msg.id)}
            onStopSpeaking={speech.stopSpeaking}
            onClearHistory={handleClearHistory}
            onRetryLast={handleRetryLast}
          />
        )}

        {activeTab === 'voice' && (
          <VoiceView
            language={settings.language}
            assistantState={assistantState}
            audioLevel={speech.audioLevel}
            interimTranscript={speech.interimTranscript}
            lastUserMessage={lastUserMessage}
            lastAssistantMessage={lastAssistantMessage}
            voiceError={speech.voiceError}
            isSpeechSupported={speech.isSupported}
            isVoiceMuted={!settings.autoSpeak}
            isWakeArmed={speech.isWakeArmed}
            onDismissVoiceError={speech.clearVoiceError}
            onToggleCommandMic={speech.toggleCommandListening}
            onStartWakeWord={speech.startWakeWord}
            onStopWakeWord={speech.stopWakeWord}
            onToggleMuteVoice={handleToggleMuteVoice}
            onStopSpeaking={speech.stopSpeaking}
            onChangeLanguage={handleChangeLanguage}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            messageCount={messages.length}
            sessionOwner={speech.sessionOwner}
            onUpdateSettings={handleUpdateSettings}
            onTestVoice={() => speech.speak(t.settings.testVoiceSample)}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Home, Chat, Voice, Settings) */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden shrink-0 grid grid-cols-4 items-center border-t border-[#00D4FF]/15 bg-[#030710]/95 backdrop-blur-md pb-safe h-[62px]"
      >
        {navItems.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center min-h-[48px] transition-colors cursor-pointer ${
                active ? 'text-[#00D4FF]' : 'text-[#6A92B4] hover:text-[#B5D7F2]'
              }`}
            >
              <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.3 : 1.8} />
              <span className="text-[11px] font-medium mt-0.5 leading-none whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
