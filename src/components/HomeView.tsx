import { FormEvent, useState } from 'react';
import { Mic, MicOff, Send, Square, Smartphone, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { SonaAvatar } from './SonaAvatar';
import { VoiceVisualizer } from './VoiceVisualizer';
import { getGreeting, STRINGS } from '../data/i18n';
import type { AssistantState, ChatMessage, Language } from '../types/sona';

interface HomeViewProps {
  language: Language;
  assistantState: AssistantState;
  audioLevel: number;
  interimTranscript: string;
  lastAssistantMessage: ChatMessage | null;
  voiceError: string | null;
  isVoiceMuted: boolean;
  isWakeArmed: boolean;
  onDismissVoiceError: () => void;
  onToggleCommandMic: () => void;
  onStartWakeWord: () => void;
  onStopWakeWord: () => void;
  onToggleMuteVoice: () => void;
  onStopSpeaking: () => void;
  onSendMessage: (text: string) => void;
  onOpenChat: () => void;
}

export function HomeView({
  language,
  assistantState,
  audioLevel,
  interimTranscript,
  lastAssistantMessage,
  voiceError,
  isVoiceMuted,
  isWakeArmed,
  onDismissVoiceError,
  onToggleCommandMic,
  onStartWakeWord,
  onStopWakeWord,
  onToggleMuteVoice,
  onStopSpeaking,
  onSendMessage,
  onOpenChat,
}: HomeViewProps) {
  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const t = STRINGS[language];
  const greeting = getGreeting(language);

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

  const isListeningNow =
    assistantState === 'listening_to_user' || assistantState === 'waiting_for_wake';

  const activeCaption =
    assistantState === 'wake_detected'
      ? t.wakeGreetingText
      : assistantState === 'waiting_for_wake'
      ? interimTranscript || t.wakeWordActiveNote
      : assistantState === 'listening_to_user'
      ? interimTranscript || t.status.listening_to_user
      : assistantState === 'processing'
      ? t.status.processing
      : lastAssistantMessage && !lastAssistantMessage.isError
      ? lastAssistantMessage.text
      : t.homePrompt;

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto px-4 sm:px-6 pt-3 pb-4 justify-between">
      <div className="text-center pt-1 sm:pt-3 shrink-0">
        <p className="text-xs tracking-wide text-[#7BA8CC] inline-flex items-center gap-1.5">
          {assistantState === 'processing' && <Loader2 className="w-3 h-3 animate-spin text-[#00D4FF]" />}
          <span>
            {greeting} · {t.status[assistantState]}
            {isVoiceMuted ? ` · ${t.voiceMutedLabel}` : ''}
          </span>
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1 text-balance">
          {t.appName}
        </h2>
      </div>

      <div className="flex flex-col items-center justify-center my-auto py-2 min-h-0">
        <SonaAvatar
          state={assistantState}
          size="lg"
          onClick={
            assistantState === 'speaking'
              ? onStopSpeaking
              : assistantState === 'listening_to_user'
              ? onToggleCommandMic
              : onToggleCommandMic
          }
          ariaLabel={
            assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn
          }
        />

        <div className="w-full max-w-xs sm:max-w-sm mt-2 sm:mt-4">
          <VoiceVisualizer state={assistantState} audioLevel={audioLevel} barCount={29} height={44} />
        </div>

        <div className="mt-3 sm:mt-4 max-w-lg text-center px-2 min-h-[48px] flex flex-col items-center justify-center">
          <p
            onClick={lastAssistantMessage ? onOpenChat : undefined}
            className={`text-sm sm:text-[15px] leading-relaxed line-clamp-3 transition-colors ${
              assistantState === 'wake_detected' || isListeningNow
                ? 'text-[#7BEBFF]'
                : lastAssistantMessage && assistantState === 'wake_off'
                ? 'text-[#C8E4F8] cursor-pointer hover:text-white'
                : 'text-[#8EB7D6]'
            }`}
          >
            {activeCaption}
          </p>

          {lastAssistantMessage?.phoneAction &&
            lastAssistantMessage.phoneAction.type !== 'none' &&
            !isListeningNow && (
              <div className="mt-2.5 flex items-center gap-2 text-xs text-[#69E1FF]">
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {lastAssistantMessage.phoneAction.label}
                  {lastAssistantMessage.phoneAction.detail ? ` · ${lastAssistantMessage.phoneAction.detail}` : ''}
                </span>
              </div>
            )}
        </div>

        {voiceError && (
          <div className="mt-3 max-w-md w-full rounded-2xl bg-[#1A1014] border border-[#FF6B81]/35 px-4 py-2.5 text-xs text-[#FFB3BF] flex items-center justify-between gap-3">
            <span>{voiceError}</span>
            <button
              type="button"
              onClick={onDismissVoiceError}
              className="text-[#FFD6DC] hover:text-white whitespace-nowrap shrink-0 font-medium min-h-[32px] px-1 cursor-pointer"
            >
              OK
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3 shrink-0">
        {/* Quick actions including separate Start/Stop Wake Word button */}
        <div className="flex gap-2 overflow-x-auto sona-scroll pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={isWakeArmed ? onStopWakeWord : onStartWakeWord}
            className={`shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors min-h-[40px] cursor-pointer ${
              isWakeArmed
                ? 'bg-[#00D4FF]/18 border-[#00D4FF]/60 text-[#8FF2FF]'
                : 'bg-[#07111F] hover:bg-[#0D1E36] border-[#00D4FF]/28 text-[#8EDFFF]'
            }`}
          >
            {isWakeArmed ? t.stopWakeWordBtn : t.startWakeWordBtn}
          </button>
          {t.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSendMessage(prompt)}
              className="shrink-0 whitespace-nowrap rounded-xl bg-[#07111F] hover:bg-[#0D1E36] border border-[#00D4FF]/20 hover:border-[#00D4FF]/45 px-3.5 py-2.5 text-xs text-[#BFE5FF] hover:text-white transition-colors min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Normal single-turn Mic Listening button + Mute Voice + Stop Voice */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onToggleMuteVoice}
            aria-label={isVoiceMuted ? t.unmuteVoice : t.muteVoice}
            title={isVoiceMuted ? t.unmuteVoice : t.muteVoice}
            className={`min-w-[48px] min-h-[48px] rounded-full border flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
              isVoiceMuted
                ? 'bg-[#1A1320] border-[#FF6B81]/45 text-[#FF9EB0]'
                : 'bg-[#081322] border-[#00D4FF]/28 text-[#8DE8FF] hover:bg-[#102440]'
            }`}
          >
            {isVoiceMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleCommandMic}
            aria-label={
              assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn
            }
            title={
              assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn
            }
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] focus-visible:ring-offset-4 focus-visible:ring-offset-[#02050A] ${
              assistantState === 'listening_to_user'
                ? 'bg-[#00D4FF] text-[#02050A] shadow-[0_0_32px_rgba(0,212,255,0.65)]'
                : 'bg-gradient-to-b from-[#00C8FF] to-[#0077FF] text-[#02050A] shadow-[0_0_24px_rgba(0,180,255,0.42)] hover:shadow-[0_0_34px_rgba(0,212,255,0.58)]'
            }`}
          >
            {assistantState === 'listening_to_user' ? (
              <MicOff className="w-7 h-7" strokeWidth={2.2} />
            ) : (
              <Mic className="w-7 h-7" strokeWidth={2.2} />
            )}
          </button>

          <button
            type="button"
            onClick={onStopSpeaking}
            disabled={assistantState !== 'speaking'}
            aria-label={t.stopSpeaking}
            title={t.stopSpeaking}
            className="min-w-[48px] min-h-[48px] rounded-full bg-[#081322] border border-[#00D4FF]/28 flex items-center justify-center text-[#8DE8FF] hover:bg-[#102440] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative flex flex-col gap-1">
          <div className="relative flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder={t.inputPlaceholder}
              aria-label={t.inputPlaceholder}
              className="w-full h-12 rounded-2xl bg-[#07101D] border border-[#00D4FF]/22 focus:border-[#00D4FF]/65 pl-4 pr-14 text-sm text-white placeholder-[#5B83A6] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={assistantState === 'processing'}
              aria-label={t.sendLabel}
              className="absolute right-1.5 w-9 h-9 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#00D4FF] hover:bg-[#00D4FF]/15 disabled:text-[#3A5A78] disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {assistantState === 'processing' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          {inputError && <p className="text-xs text-[#FF9EB0] px-2">{inputError}</p>}
        </form>
      </div>
    </div>
  );
}
