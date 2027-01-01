import { useState } from 'react';
import { Volume2, Trash2, Code2, ChevronRight, Smartphone, Globe, ShieldCheck } from 'lucide-react';
import type { AssistantTone, Language, SonaSettings } from '../types/sona';
import { STRINGS } from '../data/i18n';
import { ANDROID_PROJECT_FILES } from '../data/androidProject';
import { AndroidProjectViewer } from './AndroidProjectViewer';

interface SettingsViewProps {
  settings: SonaSettings;
  messageCount: number;
  sessionOwner: 'none' | 'command' | 'wake';
  onUpdateSettings: (patch: Partial<SonaSettings>) => void;
  onTestVoice: () => void;
  onClearHistory: () => void;
}

export function SettingsView({
  settings,
  messageCount,
  sessionOwner,
  onUpdateSettings,
  onTestVoice,
  onClearHistory,
}: SettingsViewProps) {
  const [showProjectViewer, setShowProjectViewer] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);
  const t = STRINGS[settings.language];
  const s = t.settings;

  const handleClear = () => {
    onClearHistory();
    setClearedNotice(true);
    window.setTimeout(() => setClearedNotice(false), 2000);
  };

  const tones: { value: AssistantTone; label: string }[] = [
    { value: 'warm', label: s.toneWarm },
    { value: 'concise', label: s.toneConcise },
    { value: 'formal', label: s.toneFormal },
  ];

  return (
    <div className="h-full overflow-y-auto sona-scroll px-4 sm:px-6 py-4">
      <div className="max-w-2xl mx-auto space-y-6 pb-8">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{s.title}</h2>
        </div>

        {/* Language Section */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/15 p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-[#00D4FF] mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-white">{s.language}</h3>
              <p className="text-xs text-[#79A6CC] mt-1 leading-relaxed">{s.languageDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(['en', 'hi'] as Language[]).map((lang) => {
              const active = settings.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateSettings({ language: lang })}
                  className={`min-h-[44px] rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00D4FF] text-[#02050A] border-[#00D4FF]'
                      : 'bg-[#0B1728] text-[#B6D9F5] border-[#00D4FF]/18 hover:border-[#00D4FF]/45 hover:text-white'
                  }`}
                >
                  {lang === 'en' ? 'English' : 'हिन्दी (Hindi)'}
                </button>
              );
            })}
          </div>
        </section>

        {/* Voice & Speech Section */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/15 p-4 sm:p-5 space-y-5">
          <h3 className="text-sm font-semibold text-white">{s.voiceSection}</h3>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-sm text-[#E2F3FF]">{s.autoSpeak}</p>
              <p className="text-xs text-[#76A3C9] mt-0.5">{s.autoSpeakDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoSpeak}
              onClick={() => onUpdateSettings({ autoSpeak: !settings.autoSpeak })}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                settings.autoSpeak ? 'bg-[#00D4FF]' : 'bg-[#172840]'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-[#02050A] transition-transform ${
                  settings.autoSpeak ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#00D4FF]/10">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#C8E4F8]">{s.speechRate}</span>
              <span className="text-[#00D4FF] tabular-nums">{settings.speechRate.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
              className="w-full accent-[#00D4FF] cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#C8E4F8]">{s.speechPitch}</span>
              <span className="text-[#00D4FF] tabular-nums">{settings.speechPitch.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="1.35"
              step="0.05"
              value={settings.speechPitch}
              onChange={(e) => onUpdateSettings({ speechPitch: Number(e.target.value) })}
              className="w-full accent-[#00D4FF] cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={onTestVoice}
            className="w-full min-h-[44px] rounded-xl bg-[#0B192E] hover:bg-[#112542] border border-[#00D4FF]/25 text-sm text-[#8FE6FF] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{s.testVoice}</span>
          </button>
        </section>

        {/* Assistant Behavior Section */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/15 p-4 sm:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">{s.assistantSection}</h3>

          <div className="space-y-2">
            <p className="text-xs text-[#9CC7E8]">{s.tone}</p>
            <div className="grid grid-cols-3 gap-2">
              {tones.map((tone) => (
                <button
                  key={tone.value}
                  type="button"
                  onClick={() => onUpdateSettings({ tone: tone.value })}
                  className={`min-h-[40px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    settings.tone === tone.value
                      ? 'bg-[#00D4FF]/18 text-white border-[#00D4FF]/60'
                      : 'bg-[#0B1728] text-[#8EB7D6] border-[#00D4FF]/14 hover:text-white'
                  }`}
                >
                  {tone.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#00D4FF]/10">
            <div className="flex items-start gap-3 min-w-0">
              <Smartphone className="w-4 h-4 text-[#00D4FF] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm text-[#E2F3FF]">{s.phoneControl}</p>
                <p className="text-xs text-[#76A3C9] mt-0.5">{s.phoneControlDesc}</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.phoneControlIntents}
              onClick={() => onUpdateSettings({ phoneControlIntents: !settings.phoneControlIntents })}
              className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                settings.phoneControlIntents ? 'bg-[#00D4FF]' : 'bg-[#172840]'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-[#02050A] transition-transform ${
                  settings.phoneControlIntents ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Background Assistant & Session Management */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/15 p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#00D4FF] mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-white">{s.backgroundSection}</h3>
              <p className="text-xs text-[#6AE9FF] mt-1 tabular-nums">
                {s.sessionOwnerLabel}:{' '}
                {sessionOwner === 'wake'
                  ? 'WAKE_WORD'
                  : sessionOwner === 'command'
                  ? 'CONVERSATION'
                  : 'NONE'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#00D4FF]/10">
            <div className="min-w-0">
              <p className="text-sm text-[#E2F3FF]">{s.rememberListeningPref}</p>
              <p className="text-xs text-[#76A3C9] mt-0.5">{s.rememberListeningPrefDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.continuousListening}
              onClick={() =>
                onUpdateSettings({ continuousListening: !settings.continuousListening })
              }
              className={`w-12 h-7 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                settings.continuousListening ? 'bg-[#00D4FF]' : 'bg-[#172840]'
              }`}
            >
              <span
                className={`block w-6 h-6 rounded-full bg-[#02050A] transition-transform ${
                  settings.continuousListening ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-[#7BA8CC] leading-relaxed">{s.backgroundNote}</p>
        </section>

        {/* Downloadable Kotlin / Jetpack Compose Android Studio Project */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/25 p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Code2 className="w-5 h-5 text-[#00D4FF] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white">{s.androidProjectTitle}</h3>
              <p className="text-xs text-[#89B5D8] mt-1 leading-relaxed">{s.androidProjectDesc}</p>
              <p className="text-[11px] text-[#5E8BB0] mt-1.5 tabular-nums">
                {ANDROID_PROJECT_FILES.length} {s.filesLabel} · Kotlin · Jetpack Compose · Gradle
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowProjectViewer(true)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#0082E6] to-[#00C8FF] text-[#02050A] text-sm font-semibold flex items-center justify-between hover:brightness-110 transition-all cursor-pointer"
          >
            <span>{s.openProject}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>

          <div className="pt-3 border-t border-[#00D4FF]/10 space-y-2">
            <p className="text-xs font-medium text-[#C5E6FF]">{s.apkGuideTitle}</p>
            <ol className="space-y-1.5 text-xs text-[#7BA8CC] list-decimal list-inside leading-relaxed">
              {s.apkGuideSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* History Section */}
        <section className="rounded-2xl bg-[#07101D] border border-[#00D4FF]/15 p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">{s.clearHistory}</h3>
            <p className="text-xs text-[#76A3C9] mt-0.5 tabular-nums">
              {clearedNotice ? t.clearChatConfirm : `${messageCount} ${s.messagesSaved}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={messageCount === 0}
            className="px-4 min-h-[42px] rounded-xl bg-[#1A1014] hover:bg-[#27151C] border border-[#FF6B81]/30 text-xs font-medium text-[#FFA6B5] disabled:opacity-35 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearChat}</span>
          </button>
        </section>
      </div>

      {showProjectViewer && (
        <AndroidProjectViewer
          language={settings.language}
          onClose={() => setShowProjectViewer(false)}
        />
      )}
    </div>
  );
}
