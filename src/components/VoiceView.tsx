import { Mic, MicOff, Square, Smartphone, Volume2, VolumeX, Loader2, Radio } from 'lucide-react';
import { SonaAvatar } from './SonaAvatar';
import { VoiceVisualizer } from './VoiceVisualizer';
import { STRINGS } from '../data/i18n';
import type { AssistantState, ChatMessage, Language } from '../types/sona';

interface VoiceViewProps {
  language: Language;
  assistantState: AssistantState;
  audioLevel: number;
  interimTranscript: string;
  lastUserMessage: ChatMessage | null;
  lastAssistantMessage: ChatMessage | null;
  voiceError: string | null;
  isSpeechSupported: boolean;
  isVoiceMuted: boolean;
  isWakeArmed: boolean;
  onDismissVoiceError: () => void;
  onToggleCommandMic: () => void;
  onStartWakeWord: () => void;
  onStopWakeWord: () => void;
  onToggleMuteVoice: () => void;
  onStopSpeaking: () => void;
  onChangeLanguage: (lang: Language) => void;
}

const STATE_ORDER: AssistantState[] = [
  'wake_off',
  'waiting_for_wake',
  'wake_detected',
  'listening_to_user',
  'processing',
  'speaking',
];

export function VoiceView({
  language,
  assistantState,
  audioLevel,
  interimTranscript,
  lastUserMessage,
  lastAssistantMessage,
  voiceError,
  isSpeechSupported,
  isVoiceMuted,
  isWakeArmed,
  onDismissVoiceError,
  onToggleCommandMic,
  onStartWakeWord,
  onStopWakeWord,
  onToggleMuteVoice,
  onStopSpeaking,
  onChangeLanguage,
}: VoiceViewProps) {
  const t = STRINGS[language];

  return (
    <div className="flex flex-col h-full w-full max-w-2xl mx-auto px-4 sm:px-6 pt-3 pb-5 items-center justify-between">
      {/* Top title, explicit 6-state readout & language switch */}
      <div className="w-full flex flex-col items-center gap-2 shrink-0">
        <div className="text-center">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
            {t.voiceModeTitle}
          </h2>
          <p className="text-xs text-[#6AE9FF] font-medium mt-0.5 inline-flex items-center gap-1.5">
            {assistantState === 'processing' && <Loader2 className="w-3 h-3 animate-spin text-[#00D4FF]" />}
            <span>
              {t.status[assistantState]}
              {isVoiceMuted ? ` · ${t.voiceMutedLabel}` : ''}
            </span>
          </p>
          <p className="text-[11px] text-[#5B87AC] mt-0.5">{t.wakeFallbackBadge}</p>
        </div>

        {/* All 6 UI states as clean unboxed typographic sequence */}
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] max-w-lg">
          {STATE_ORDER.map((s, idx) => {
            const active = assistantState === s;
            return (
              <span key={s} className="inline-flex items-center gap-2">
                <span className={active ? 'text-[#7CF3FF] font-semibold' : 'text-[#486D8D]'}>
                  {t.status[s]}
                </span>
                {idx < STATE_ORDER.length - 1 && (
                  <span aria-hidden="true" className="text-[#203850]">·</span>
                )}
              </span>
            );
          })}
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[#07111F] border border-[#00D4FF]/18">
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-4 py-1 rounded-lg text-xs font-medium min-h-[32px] transition-colors whitespace-nowrap cursor-pointer ${
              language === 'en' ? 'bg-[#00D4FF] text-[#02050A]' : 'text-[#8CB8DA] hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('hi')}
            className={`px-4 py-1 rounded-lg text-xs font-medium min-h-[32px] transition-colors whitespace-nowrap cursor-pointer ${
              language === 'hi' ? 'bg-[#00D4FF] text-[#02050A]' : 'text-[#8CB8DA] hover:text-white'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {/* Main Avatar + Voice Visualizer */}
      <div className="flex flex-col items-center justify-center w-full my-auto py-1">
        <SonaAvatar
          state={assistantState}
          size="md"
          onClick={assistantState === 'speaking' ? onStopSpeaking : onToggleCommandMic}
          ariaLabel={
            assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn
          }
        />

        <div className="w-full max-w-md mt-3">
          <VoiceVisualizer state={assistantState} audioLevel={audioLevel} barCount={37} height={52} />
        </div>

        <div className="mt-3 max-w-lg text-center space-y-1.5 px-2 min-h-[64px]">
          {assistantState === 'wake_detected' ? (
            <p className="text-base sm:text-lg text-[#9CF8FF] font-medium leading-relaxed">
              {t.wakeGreetingText}
            </p>
          ) : assistantState === 'waiting_for_wake' ? (
            <>
              <p className="text-sm sm:text-base text-[#7BEBFF] leading-relaxed line-clamp-2">
                {interimTranscript || '“Hello Sona”'}
              </p>
              <p className="text-[11px] text-[#5B87AC]">{t.wakeWordActiveNote}</p>
            </>
          ) : assistantState === 'listening_to_user' ? (
            <p className="text-base sm:text-lg text-[#7BEBFF] leading-relaxed line-clamp-2">
              {interimTranscript || t.status.listening_to_user}
            </p>
          ) : (
            <>
              {lastUserMessage && (
                <p className="text-xs text-[#6B97BC] line-clamp-1">“{lastUserMessage.text}”</p>
              )}
              <p className="text-sm text-[#E2F3FF] leading-relaxed line-clamp-3">
                {assistantState === 'processing'
                  ? t.status.processing
                  : lastAssistantMessage?.text || t.wakeWordHint}
              </p>
              {lastAssistantMessage?.phoneAction &&
                lastAssistantMessage.phoneAction.type !== 'none' && (
                  <div className="inline-flex items-center gap-2 text-xs text-[#5CE1FF]">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>
                      {lastAssistantMessage.phoneAction.label}
                      {lastAssistantMessage.phoneAction.detail
                        ? ` · ${lastAssistantMessage.phoneAction.detail}`
                        : ''}
                    </span>
                  </div>
                )}
            </>
          )}
        </div>

        {!isSpeechSupported && (
          <div className="mt-2 max-w-md rounded-2xl bg-[#111722] border border-[#00D4FF]/22 px-4 py-2 text-xs text-[#9CC7E8] text-center">
            {t.voiceUnsupported}
          </div>
        )}

        {voiceError && isSpeechSupported && (
          <div className="mt-2 max-w-md w-full rounded-2xl bg-[#1A1014] border border-[#FF6B81]/35 px-4 py-2 text-xs text-[#FFB3BF] flex items-center justify-between gap-3">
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
      </div>

      {/* Explicit Wake Word Controls + Separate Normal Listening Button */}
      <div className="w-full max-w-md space-y-2.5 shrink-0">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onStartWakeWord}
            disabled={isWakeArmed || assistantState === 'processing'}
            className="min-h-[48px] rounded-2xl bg-gradient-to-b from-[#00C8FF] to-[#0077FF] text-[#02050A] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,180,255,0.38)] hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all cursor-pointer"
          >
            <Radio className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.startWakeWordBtn}</span>
          </button>

          <button
            type="button"
            onClick={onStopWakeWord}
            disabled={!isWakeArmed && assistantState !== 'wake_detected'}
            className="min-h-[48px] rounded-2xl bg-[#0B1728] border border-[#00D4FF]/30 text-[#C6E8FF] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#132642] disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.98] transition-all cursor-pointer"
          >
            <MicOff className="w-4 h-4 shrink-0" />
            <span className="truncate">{t.stopWakeWordBtn}</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onToggleCommandMic}
            className={`min-h-[40px] px-4 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
              assistantState === 'listening_to_user'
                ? 'bg-[#00D4FF] text-[#02050A] border-[#00D4FF]'
                : 'bg-[#081322] border-[#00D4FF]/25 text-[#8DE8FF] hover:bg-[#102440]'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>
              {assistantState === 'listening_to_user' ? t.stopListeningBtn : t.startListeningBtn}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMuteVoice}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              isVoiceMuted
                ? 'bg-[#1A1320] border-[#FF6B81]/40 text-[#FF9EB0]'
                : 'bg-[#081322] border-[#00D4FF]/22 text-[#8DE8FF] hover:bg-[#102440]'
            }`}
          >
            {isVoiceMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isVoiceMuted ? t.unmuteVoice : t.muteVoice}</span>
          </button>

          <button
            type="button"
            onClick={onStopSpeaking}
            disabled={assistantState !== 'speaking'}
            aria-label={t.stopSpeaking}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#081322] border border-[#00D4FF]/22 text-[#8DE8FF] flex items-center justify-center hover:bg-[#102440] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
