import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AVATAR_SRC, type AssistantState } from '../types/sona';

interface SonaAvatarProps {
  state?: AssistantState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: () => void;
  ariaLabel?: string;
}

const SIZE_MAP = {
  sm: { outer: 'w-28 h-28', avatar: 'w-[76px] h-[76px]' },
  md: { outer: 'w-56 h-56', avatar: 'w-[156px] h-[156px]' },
  lg: { outer: 'w-68 h-68 sm:w-76 sm:h-76', avatar: 'w-[186px] h-[186px] sm:w-[210px] sm:h-[210px]' },
  xl: { outer: 'w-72 h-72 sm:w-84 sm:h-84', avatar: 'w-[200px] h-[200px] sm:w-[232px] sm:h-[232px]' },
};

export function SonaAvatar({ state = 'wake_off', size = 'lg', onClick, ariaLabel }: SonaAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const dims = SIZE_MAP[size];
  const isActive = state !== 'wake_off';
  const showRipples =
    state === 'waiting_for_wake' ||
    state === 'listening_to_user' ||
    state === 'wake_detected' ||
    state === 'speaking';

  const outerSpeed =
    state === 'wake_detected' || state === 'processing'
      ? 'animate-orbit-fast'
      : state === 'listening_to_user' || state === 'speaking' || state === 'waiting_for_wake'
      ? 'animate-orbit-medium'
      : 'animate-orbit-slow';
  const innerSpeed =
    state === 'listening_to_user' || state === 'speaking' || state === 'wake_detected'
      ? 'animate-orbit-fast'
      : 'animate-orbit-medium';

  const strokePrimary =
    state === 'wake_detected'
      ? '#8BF9FF'
      : state === 'listening_to_user'
      ? '#33E6FF'
      : state === 'waiting_for_wake'
      ? '#00C8FF'
      : state === 'processing'
      ? '#3B82F6'
      : '#00D4FF';
  const strokeSecondary =
    state === 'wake_detected' || state === 'speaking' ? '#5CE1FF' : '#0077FF';

  const content = (
    <div className={`relative flex items-center justify-center ${dims.outer} select-none`}>
      <div
        className={`absolute inset-4 rounded-full pointer-events-none transition-opacity duration-300 ${
          isActive ? 'opacity-95 animate-breathe' : 'opacity-60 animate-breathe'
        }`}
        style={{
          background:
            state === 'wake_detected'
              ? 'radial-gradient(circle, rgba(139,249,255,0.5) 0%, rgba(0,212,255,0.28) 46%, rgba(2,5,10,0) 74%)'
              : state === 'listening_to_user' || state === 'waiting_for_wake'
              ? 'radial-gradient(circle, rgba(0,229,255,0.34) 0%, rgba(0,119,255,0.18) 46%, rgba(2,5,10,0) 72%)'
              : state === 'speaking'
              ? 'radial-gradient(circle, rgba(56,214,255,0.36) 0%, rgba(0,102,255,0.2) 48%, rgba(2,5,10,0) 74%)'
              : 'radial-gradient(circle, rgba(0,196,255,0.22) 0%, rgba(0,95,255,0.1) 50%, rgba(2,5,10,0) 72%)',
        }}
      />

      {showRipples && (
        <>
          <div className="absolute inset-3 rounded-full border border-[#00D4FF]/50 animate-ripple pointer-events-none" />
          <div className="absolute inset-3 rounded-full border border-[#0088FF]/38 animate-ripple-delayed pointer-events-none" />
        </>
      )}

      <svg
        viewBox="0 0 320 320"
        className={`absolute inset-0 w-full h-full pointer-events-none ${outerSpeed}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sonaRingGradA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={strokePrimary} stopOpacity="0.95" />
            <stop offset="45%" stopColor={strokeSecondary} stopOpacity="0.22" />
            <stop offset="75%" stopColor={strokePrimary} stopOpacity="0.82" />
            <stop offset="100%" stopColor={strokeSecondary} stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <circle cx="160" cy="160" r="152" fill="none" stroke="rgba(0, 212, 255, 0.14)" strokeWidth="1" />
        <circle
          cx="160"
          cy="160"
          r="148"
          fill="none"
          stroke="url(#sonaRingGradA)"
          strokeWidth="2.2"
          strokeDasharray="195 90 120 110 85 95"
          strokeLinecap="round"
        />
        <circle cx="160" cy="12" r="3.5" fill={strokePrimary} opacity="0.95" />
        <circle cx="308" cy="160" r="2.5" fill={strokeSecondary} opacity="0.85" />
        <circle cx="160" cy="308" r="2.5" fill={strokePrimary} opacity="0.7" />
      </svg>

      <svg
        viewBox="0 0 320 320"
        className={`absolute inset-[6%] w-[88%] h-[88%] pointer-events-none ${innerSpeed}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sonaRingGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={strokeSecondary} stopOpacity="0.9" />
            <stop offset="50%" stopColor={strokePrimary} stopOpacity="0.16" />
            <stop offset="100%" stopColor={strokePrimary} stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <circle
          cx="160"
          cy="160"
          r="142"
          fill="none"
          stroke="url(#sonaRingGradB)"
          strokeWidth="1.8"
          strokeDasharray="14 14 70 18 14 14 110 22"
          strokeLinecap="round"
        />
      </svg>

      <div
        className={`absolute inset-[13%] rounded-full border transition-all duration-300 pointer-events-none ${
          isActive
            ? 'border-[#00E5FF]/80 sona-glow-ring-active'
            : 'border-[#00D4FF]/45 sona-glow-ring'
        }`}
      />

      <div className={`relative ${dims.avatar} rounded-full overflow-hidden bg-[#040a14] ring-1 ring-[#00D4FF]/40`}>
        {!imgFailed ? (
          <img
            src={AVATAR_SRC}
            alt="SONA AI female assistant portrait"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover object-top transition-transform duration-500 ${
              state === 'speaking' || state === 'wake_detected'
                ? 'scale-[1.03]'
                : state === 'listening_to_user'
                ? 'scale-[1.02]'
                : 'scale-100'
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#07182d] via-[#040c1a] to-[#02050a] text-[#00D4FF]">
            <Sparkles className="w-10 h-10 mb-2 opacity-80" />
            <span className="font-display text-sm tracking-widest text-[#E6F4FF]">SONA</span>
          </div>
        )}
        <div
          className="absolute inset-0 pointer-events-none rounded-full"
          style={{
            boxShadow: 'inset 0 -20px 32px rgba(2, 5, 10, 0.55), inset 0 0 18px rgba(0, 212, 255, 0.16)',
          }}
        />
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel || 'Interact with SONA AI'}
        className="group rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#02050A] active:scale-[0.98] transition-transform cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return content;
}
