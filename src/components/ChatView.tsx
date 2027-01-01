import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  Trash2,
  Smartphone,
  RotateCcw,
  AlertCircle,
  VolumeX,
  Loader2,
} from 'lucide-react';
import { AVATAR_SRC, type AssistantState, type ChatMessage, type Language } from '../types/sona';
import { STRINGS } from '../data/i18n';

interface ChatViewProps {
  language: Language;
  messages: ChatMessage[];
  assistantState: AssistantState;
  speakingMessageId: string | null;
  interimTranscript: string;
  voiceError: string | null;
  isVoiceMuted: boolean;
  onDismissVoiceError: () => void;
  onSendMessage: (text: string) => void;
  onToggleMic: () => void;
  onToggleMuteVoice: () => void;
  onSpeakMessage: (msg: ChatMessage) => void;
  onStopSpeaking: () => void;
  onClearHistory: () => void;
  onRetryLast: () => void;
}

function formatTime(ts: number, language: Language): string {
  return new Date(ts).toLocaleTimeString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ChatView({
  language,
  messages,
  assistantState,
  speakingMessageId,
  interimTranscript,
  voiceError,
  isVoiceMuted,
  onDismissVoiceError,
  onSendMessage,
  onToggleMic,
  onToggleMuteVoice,
  onSpeakMessage,
  onStopSpeaking,
  onClearHistory,
  onRetryLast,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const t = STRINGS[language];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, assistantState, interimTranscript]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) {
      setInputError(t.emptyInputWarning);
      window.setTimeout(() => setInputError(null), 2400);
      return;
    }
    setInputError(null);
    setDraft('');
    onSendMessage(cleaned);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto">
      {/* Sub-header action row */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-[#00D4FF]/12 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={AVATAR_SRC}
            alt="SONA AI"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover object-top ring-1 ring-[#00D4FF]/45 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-white truncate">
              {t.nav.chat}
            </h2>
            <p className="text-xs text-[#78A6CC] truncate tabular-nums">
              {t.status[assistantState]} · {messages.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleMuteVoice}
            aria-label={isVoiceMuted ? t.unmuteVoice : t.muteVoice}
            title={isVoiceMuted ? t.unmuteVoice : t.muteVoice}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
              isVoiceMuted
                ? 'text-[#FF9EB0] hover:bg-[#1E121A]'
                : 'text-[#88B4D8] hover:text-white hover:bg-[#0B192E]'
            }`}
          >
            {isVoiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl text-xs text-[#88B4D8] hover:text-white hover:bg-[#0B192E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearChat}</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages feed */}
      <div className="flex-1 overflow-y-auto sona-scroll px-4 sm:px-6 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
            <div className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-[#00D4FF]/40 sona-glow-ring mb-5">
              <img
                src={AVATAR_SRC}
                alt="SONA AI"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <h3 className="font-display text-xl font-semibold text-white">
              {t.emptyChatTitle}
            </h3>
            <p className="text-sm text-[#7FA9CE] max-w-sm mt-2 leading-relaxed">
              {t.emptyChatSubtitle}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-6 w-full max-w-md">
              {t.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(prompt)}
                  className="text-left rounded-2xl bg-[#07111F] hover:bg-[#0D1E36] border border-[#00D4FF]/18 hover:border-[#00D4FF]/42 px-4 py-3 text-xs text-[#C4E7FF] hover:text-white transition-colors min-h-[44px] cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isThisSpeaking = speakingMessageId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 ${
                    isUser
                      ? 'bg-gradient-to-br from-[#0082E6] to-[#0059B8] text-white rounded-br-md'
                      : msg.isError
                      ? 'bg-[#1A1014] border border-[#FF6B81]/35 text-[#FFD1D9] rounded-bl-md'
                      : 'bg-[#081322] border border-[#00D4FF]/18 text-[#E6F4FF] rounded-bl-md'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-1.5 text-xs text-[#FF8C9F] mb-1.5 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Error</span>
                    </div>
                  )}

                  <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.text}
                  </p>

                  {/* Android Phone Action Intent Preview */}
                  {!isUser && msg.phoneAction && msg.phoneAction.type !== 'none' && (
                    <div className="mt-3 pt-2.5 border-t border-[#00D4FF]/16 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[#5CE1FF]">
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.androidActionTitle}</span>
                      </div>
                      <p className="text-xs text-[#D2ECFF]">
                        {msg.phoneAction.label}
                        {msg.phoneAction.detail ? ` · ${msg.phoneAction.detail}` : ''}
                      </p>
                      <p className="font-mono text-[11px] text-[#73A7CF] break-all">
                        {msg.phoneAction.androidIntent}
                      </p>
                      <p className="text-[11px] text-[#5B83A6]">{t.androidActionNote}</p>
                    </div>
                  )}
                </div>

                {/* Unboxed metadata row */}
                <div className="flex items-center gap-2.5 mt-1.5 px-1 text-[11px] text-[#6089AD] tabular-nums">
                  <span>{formatTime(msg.timestamp, language)}</span>
                  {!isUser && !msg.isError && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => (isThisSpeaking ? onStopSpeaking() : onSpeakMessage(msg))}
                        className="flex items-center gap-1 text-[#6CCFF5] hover:text-white transition-colors min-h-[28px] cursor-pointer"
                      >
                        {isThisSpeaking ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            <span>{t.stopSpeaking}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{t.listenAgain}</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                  {msg.isError && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={onRetryLast}
                        className="flex items-center gap-1 text-[#00D4FF] hover:text-white transition-colors min-h-[28px] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Retry</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Live listening transcript preview */}
        {assistantState === 'listening_to_user' && (
          <div className="flex flex-col items-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#00D4FF]/14 border border-[#00D4FF]/45 px-4 py-2.5 text-sm text-[#A5F0FF]">
              {interimTranscript || t.status.listening_to_user}
            </div>
          </div>
        )}

        {/* Processing indicator */}
        {assistantState === 'processing' && (
          <div className="flex items-start">
            <div className="rounded-2xl rounded-bl-md bg-[#081322] border border-[#00D4FF]/18 px-4 py-3 flex items-center gap-2 text-xs text-[#8AD8FF]">
              <span className="flex gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#00D4FF] animate-bounce [animation-delay:300ms]" />
              </span>
              <span>{t.status.processing}</span>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Voice error banner */}
      {voiceError && (
        <div className="mx-4 sm:mx-6 mb-2 rounded-xl bg-[#1A1014] border border-[#FF6B81]/35 px-3.5 py-2 text-xs text-[#FFB3BF] flex items-center justify-between gap-2">
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={onDismissVoiceError}
            className="text-white font-medium min-h-[32px] px-1 shrink-0 cursor-pointer"
          >
            OK
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="px-4 sm:px-6 py-3 border-t border-[#00D4FF]/12 bg-[#030811]/90 backdrop-blur-md flex flex-col gap-1.5 shrink-0"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMic}
            aria-label={
              assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn
            }
            className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer ${
              assistantState === 'listening_to_user'
                ? 'bg-[#00D4FF] text-[#02050A] shadow-[0_0_20px_rgba(0,212,255,0.55)]'
                : 'bg-[#0A1628] border border-[#00D4FF]/25 text-[#00D4FF] hover:bg-[#102440]'
            }`}
          >
            {assistantState === 'listening_to_user' ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          <input
            type="text"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (inputError) setInputError(null);
            }}
            placeholder={t.inputPlaceholder}
            aria-label={t.inputPlaceholder}
            className="flex-1 h-11 rounded-2xl bg-[#07101D] border border-[#00D4FF]/22 focus:border-[#00D4FF]/65 px-4 text-sm text-white placeholder-[#5B83A6] focus:outline-none transition-colors"
          />

          <button
            type="submit"
            disabled={assistantState === 'processing'}
            aria-label={t.sendLabel}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-b from-[#00C8FF] to-[#0077FF] text-[#02050A] disabled:opacity-45 transition-opacity active:scale-95 cursor-pointer disabled:cursor-not-allowed"
          >
            {assistantState === 'processing' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
        {inputError && <p className="text-xs text-[#FF9EB0] px-1">{inputError}</p>}
      </form>
    </div>
  );
}
