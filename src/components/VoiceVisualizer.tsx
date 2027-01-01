import { useEffect, useRef } from 'react';
import type { AssistantState } from '../types/sona';

interface VoiceVisualizerProps {
  state: AssistantState;
  audioLevel: number;
  barCount?: number;
  height?: number;
  className?: string;
}

export function VoiceVisualizer({
  state,
  audioLevel,
  barCount = 29,
  height = 48,
  className = '',
}: VoiceVisualizerProps) {
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const phaseRef = useRef(0);
  const levelRef = useRef(audioLevel);

  useEffect(() => {
    levelRef.current = audioLevel;
  }, [audioLevel]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    if (prefersReduced) {
      barRefs.current.forEach((el, idx) => {
        if (!el) return;
        const centerDist = Math.abs(idx - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const h = state === 'wake_off' ? 0.16 : 0.45 * (1 - centerDist * 0.5);
        el.style.transform = `scaleY(${Math.max(0.12, h)})`;
      });
      return;
    }

    let rafId = 0;

    const animate = () => {
      phaseRef.current +=
        state === 'wake_detected'
          ? 0.24
          : state === 'processing'
          ? 0.14
          : state === 'speaking'
          ? 0.18
          : state === 'listening_to_user' || state === 'waiting_for_wake'
          ? 0.16
          : 0.045;
      const t = phaseRef.current;
      const half = (barCount - 1) / 2;

      for (let i = 0; i < barCount; i++) {
        const el = barRefs.current[i];
        if (!el) continue;

        const dist = Math.abs(i - half) / half;
        const envelope = Math.pow(1 - dist * 0.82, 1.35);

        let scale = 0.14;
        if (state === 'wake_detected') {
          const burst = 0.65 + 0.35 * Math.sin(t * 1.6 + i * 0.38);
          scale = burst * envelope;
        } else if (state === 'listening_to_user' || state === 'waiting_for_wake') {
          const baseBoost = state === 'waiting_for_wake' ? 0.12 : 0.16;
          const liveBoost = Math.max(baseBoost, Math.min(1, levelRef.current * 2.4));
          const wave = 0.55 + 0.45 * Math.sin(t + i * 0.55) * Math.cos(t * 0.47 - i * 0.28);
          scale = (0.14 + liveBoost * wave * 0.92) * envelope;
        } else if (state === 'speaking') {
          const speechPulse =
            0.52 +
            0.3 * Math.sin(t * 1.15 + i * 0.48) +
            0.22 * Math.sin(t * 2.1 - i * 0.72);
          scale = (0.16 + speechPulse * 0.86) * envelope;
        } else if (state === 'processing') {
          const sweep = (Math.sin(t * 1.4 - i * 0.42) + 1) * 0.5;
          scale = (0.14 + sweep * 0.56) * (0.45 + envelope * 0.55);
        } else {
          const calm = (Math.sin(t + i * 0.35) + 1) * 0.5;
          scale = 0.12 + calm * 0.16 * envelope;
        }

        el.style.transform = `scaleY(${Math.max(0.1, Math.min(1, scale)).toFixed(3)})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [state, barCount]);

  return (
    <div
      className={`flex items-center justify-center gap-[3px] sm:gap-[4px] ${className}`}
      style={{ height }}
      role="img"
      aria-label={`Voice visualizer (${state})`}
    >
      {Array.from({ length: barCount }).map((_, idx) => {
        const dist = Math.abs(idx - (barCount - 1) / 2) / ((barCount - 1) / 2);
        const opacity = state === 'wake_off' ? 0.35 + (1 - dist) * 0.3 : 0.5 + (1 - dist) * 0.5;
        return (
          <span
            key={idx}
            ref={(el) => {
              barRefs.current[idx] = el;
            }}
            className="block w-[3px] rounded-full origin-center will-change-transform transition-colors duration-200"
            style={{
              height: '100%',
              opacity,
              transform: 'scaleY(0.16)',
              background:
                state === 'wake_detected'
                  ? 'linear-gradient(180deg, #C4FBFF 0%, #33EEFF 55%, #00A6FF 100%)'
                  : state === 'listening_to_user' || state === 'waiting_for_wake'
                  ? 'linear-gradient(180deg, #6CEEFF 0%, #00D4FF 55%, #0077FF 100%)'
                  : state === 'speaking'
                  ? 'linear-gradient(180deg, #A3F5FF 0%, #00D4FF 55%, #0066FF 100%)'
                  : state === 'processing'
                  ? 'linear-gradient(180deg, #60A5FA 0%, #00A8FF 60%, #1D4ED8 100%)'
                  : 'linear-gradient(180deg, rgba(0,212,255,0.65) 0%, rgba(0,119,255,0.45) 100%)',
            }}
          />
        );
      })}
    </div>
  );
}
