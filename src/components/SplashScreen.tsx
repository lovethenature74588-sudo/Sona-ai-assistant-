import { useEffect } from 'react';
import { SonaAvatar } from './SonaAvatar';
import { STRINGS } from '../data/i18n';
import type { Language } from '../types/sona';

interface SplashScreenProps {
  language: Language;
  onFinish: () => void;
}

export function SplashScreen({ language, onFinish }: SplashScreenProps) {
  const t = STRINGS[language];

  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1950);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <button
      type="button"
      onClick={onFinish}
      aria-label={t.splashTap}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center sona-bg-mesh bg-[#02050A] px-6 text-center cursor-pointer focus-visible:outline-none"
    >
      <div className="animate-splash-in flex flex-col items-center">
        <SonaAvatar state="speaking" size="md" />

        <div className="mt-8 space-y-2">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[0.22em] text-white pl-[0.22em]">
            {t.appName}
          </h1>
          <p className="text-sm text-[#8EB7D6] tracking-wide">
            {t.splashSubtitle}
          </p>
        </div>

        <div className="mt-10 w-36 h-[2px] rounded-full bg-[#0C1D33] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0077FF] via-[#00D4FF] to-[#80F0FF] rounded-full"
            style={{
              width: '100%',
              animation: 'sona-splash-bar 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        </div>

        <p className="mt-5 text-xs text-[#4D7496]">
          {t.splashTap}
        </p>
      </div>

      <style>{`
        @keyframes sona-splash-bar {
          from { transform: translateX(-100%); }
          to { transform: translateX(0%); }
        }
      `}</style>
    </button>
  );
}
