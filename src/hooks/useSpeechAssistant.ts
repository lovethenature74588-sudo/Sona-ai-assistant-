import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/sona';
import { STRINGS } from '../data/i18n';
import { containsWakePhrase } from '../utils/wakePhrase';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function pickPreferredVoice(voices: SpeechSynthesisVoice[], language: Language): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const femaleHints = ['female', 'heera', 'swara', 'neerja', 'kalpana', 'aditi', 'raveena', 'aria', 'zira', 'samantha', 'karen', 'google'];
  const langMatch = (v: SpeechSynthesisVoice) =>
    language === 'hi'
      ? v.lang.toLowerCase().startsWith('hi')
      : v.lang.toLowerCase() === 'en-in' || v.lang.toLowerCase().startsWith('en-');

  const candidates = voices.filter(langMatch);
  if (candidates.length === 0) {
    return voices.find((v) => v.lang.toLowerCase().startsWith(language === 'hi' ? 'hi' : 'en')) || null;
  }

  const scored = candidates.map((voice) => {
    const name = voice.name.toLowerCase();
    const lang = voice.lang.toLowerCase();
    let score = 0;
    if (language === 'hi' && lang.includes('hi-in')) score += 10;
    if (language === 'en' && lang === 'en-in') score += 8;
    if (language === 'en' && (lang === 'en-us' || lang === 'en-gb')) score += 4;
    if (femaleHints.some((h) => name.includes(h))) score += 5;
    if (name.includes('google')) score += 2;
    return { voice, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.voice || null;
}

interface UseSpeechAssistantOptions {
  language: Language;
  rate: number;
  pitch: number;
  onFinalTranscript: (transcript: string) => void;
  onWakeWordDetected?: () => void;
}

export function useSpeechAssistant({
  language,
  rate,
  pitch,
  onFinalTranscript,
  onWakeWordDetected,
}: UseSpeechAssistantOptions) {
  const [isCommandListening, setIsCommandListening] = useState(false);
  const [isWakeListening, setIsWakeListening] = useState(false);
  const [isWakeArmed, setIsWakeArmed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [sessionOwner, setSessionOwner] = useState<'none' | 'command' | 'wake'>('none');
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [isSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const sessionActiveRef = useRef<'none' | 'command' | 'wake'>('none');
  const wakeRestartTimerRef = useRef<number | null>(null);
  const wantWakeRef = useRef(false);
  const lastWakeTriggerRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const levelRafRef = useRef<number | null>(null);
  const finalCallbackRef = useRef(onFinalTranscript);
  const wakeCallbackRef = useRef(onWakeWordDetected);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const finalBufferRef = useRef('');

  useEffect(() => {
    finalCallbackRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    wakeCallbackRef.current = onWakeWordDetected;
  }, [onWakeWordDetected]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const clearWakeRestartTimer = useCallback(() => {
    if (wakeRestartTimerRef.current !== null) {
      window.clearTimeout(wakeRestartTimerRef.current);
      wakeRestartTimerRef.current = null;
    }
  }, []);

  const stopAudioMeter = useCallback(() => {
    if (levelRafRef.current !== null) {
      cancelAnimationFrame(levelRafRef.current);
      levelRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
  }, []);

  const startAudioMeter = useCallback(async () => {
    if (micStreamRef.current) return; // Prevent duplicate mic streams
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const sample = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          sum += data[i];
        }
        const avg = sum / data.length / 255;
        setAudioLevel(Math.min(1, avg * 1.9));
        levelRafRef.current = requestAnimationFrame(sample);
      };
      sample();
    } catch {
      // SpeechRecognition handles permission messaging cleanly.
    }
  }, []);

  const abortActiveRecognition = useCallback(() => {
    clearWakeRestartTimer();
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      try {
        rec.onstart = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.abort();
      } catch {
        // Ignore
      }
    }
    sessionActiveRef.current = 'none';
    setSessionOwner('none');
    stopAudioMeter();
    setIsCommandListening(false);
    setIsWakeListening(false);
  }, [clearWakeRestartTimer, stopAudioMeter]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingMessageId(null);
  }, []);

  const speak = useCallback(
    (text: string, messageId?: string, onDone?: () => void) => {
      const cleanedText = text
        .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !cleanedText) {
        onDone?.();
        return;
      }
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = Math.max(0.7, Math.min(1.5, rate));
      utterance.pitch = Math.max(0.7, Math.min(1.4, pitch));

      const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
      const chosen = pickPreferredVoice(voices, language);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingMessageId(messageId || null);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
        onDone?.();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingMessageId(null);
        onDone?.();
      };

      window.speechSynthesis.speak(utterance);
    },
    [language, rate, pitch]
  );

  const stopWakeWord = useCallback(() => {
    wantWakeRef.current = false;
    setIsWakeArmed(false);
    if (sessionActiveRef.current === 'wake') {
      abortActiveRecognition();
    }
    setInterimTranscript('');
  }, [abortActiveRecognition]);

  const stopAllListening = useCallback(() => {
    wantWakeRef.current = false;
    setIsWakeArmed(false);
    setInterimTranscript('');
    abortActiveRecognition();
  }, [abortActiveRecognition]);

  const startCommandListening = useCallback(() => {
    setVoiceError(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(STRINGS[language].voiceUnsupported);
      return;
    }

    // Stop active TTS and any existing mic session to prevent simultaneous microphones
    stopSpeaking();
    abortActiveRecognition();

    const recognition = new Ctor();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    finalBufferRef.current = '';
    setInterimTranscript('');
    sessionActiveRef.current = 'command';
    setSessionOwner('command');

    recognition.onstart = () => {
      setIsCommandListening(true);
      void startAudioMeter();
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalText += chunk;
        } else {
          interim += chunk;
        }
      }
      if (finalText) {
        finalBufferRef.current = (finalBufferRef.current + ' ' + finalText).trim();
      }
      setInterimTranscript((finalBufferRef.current + ' ' + interim).trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        wantWakeRef.current = false;
        setIsWakeArmed(false);
        setVoiceError(STRINGS[language].micDenied);
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(
          language === 'hi'
            ? `वॉइस इनपुट त्रुटि (${event.error})। कृपया दोबारा प्रयास करें।`
            : `Voice input error (${event.error}). Please try again.`
        );
      }
      stopAudioMeter();
      setIsCommandListening(false);
      sessionActiveRef.current = 'none';
      setSessionOwner('none');
    };

    recognition.onend = () => {
      stopAudioMeter();
      setIsCommandListening(false);
      sessionActiveRef.current = 'none';
      setSessionOwner('none');
      const captured = finalBufferRef.current.trim();
      finalBufferRef.current = '';
      if (captured) {
        setInterimTranscript('');
        finalCallbackRef.current(captured);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setVoiceError(STRINGS[language].micDenied);
      stopAudioMeter();
      setIsCommandListening(false);
      sessionActiveRef.current = 'none';
      setSessionOwner('none');
    }
  }, [language, stopSpeaking, abortActiveRecognition, startAudioMeter, stopAudioMeter]);

  const startWakeWord = useCallback(() => {
    setVoiceError(null);
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(STRINGS[language].voiceUnsupported);
      return;
    }

    wantWakeRef.current = true;
    setIsWakeArmed(true);

    if (sessionActiveRef.current === 'wake') return; // Prevent duplicate wake sessions

    stopSpeaking();
    abortActiveRecognition();

    const recognition = new Ctor();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 2;
    setInterimTranscript('');
    sessionActiveRef.current = 'wake';
    setSessionOwner('wake');

    recognition.onstart = () => {
      setIsWakeListening(true);
      void startAudioMeter();
    };

    recognition.onresult = (event) => {
      // Rolling window covers previous 2 chunks so split "Hello" + "Sona" transcripts still match
      const startIdx = Math.max(0, event.resultIndex - 2);
      let rollingWindow = '';
      for (let i = startIdx; i < event.results.length; i++) {
        rollingWindow += ' ' + (event.results[i][0]?.transcript || '');
      }
      const trimmed = rollingWindow.trim();
      setInterimTranscript(trimmed);

      const now = Date.now();
      if (trimmed && containsWakePhrase(trimmed) && now - lastWakeTriggerRef.current > 2600) {
        lastWakeTriggerRef.current = now;
        // Stop wake session cleanly BEFORE speaking greeting & launching conversation session
        abortActiveRecognition();
        setInterimTranscript('');
        wakeCallbackRef.current?.();
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        wantWakeRef.current = false;
        setIsWakeArmed(false);
        setVoiceError(STRINGS[language].micDenied);
        abortActiveRecognition();
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceError(
          language === 'hi'
            ? `वेक वर्ड त्रुटि (${event.error})।`
            : `Wake word error (${event.error}).`
        );
      }
    };

    recognition.onend = () => {
      stopAudioMeter();
      setIsWakeListening(false);
      sessionActiveRef.current = 'none';
      setSessionOwner('none');
      // Resume only if user explicitly left Wake Word armed
      if (wantWakeRef.current) {
        clearWakeRestartTimer();
        wakeRestartTimerRef.current = window.setTimeout(() => {
          if (wantWakeRef.current && sessionActiveRef.current === 'none') {
            startWakeWord();
          }
        }, 450);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      wantWakeRef.current = false;
      setIsWakeArmed(false);
      setVoiceError(STRINGS[language].micDenied);
      stopAudioMeter();
      setIsWakeListening(false);
      sessionActiveRef.current = 'none';
      setSessionOwner('none');
    }
  }, [language, stopSpeaking, abortActiveRecognition, startAudioMeter, stopAudioMeter, clearWakeRestartTimer]);

  const toggleCommandListening = useCallback(() => {
    if (isCommandListening) {
      abortActiveRecognition();
    } else {
      startCommandListening();
    }
  }, [isCommandListening, abortActiveRecognition, startCommandListening]);

  const clearVoiceError = useCallback(() => setVoiceError(null), []);

  useEffect(() => {
    return () => {
      wantWakeRef.current = false;
      abortActiveRecognition();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [abortActiveRecognition]);

  return {
    isSupported,
    isCommandListening,
    isWakeListening,
    isWakeArmed,
    isSpeaking,
    speakingMessageId,
    interimTranscript,
    voiceError,
    audioLevel,
    sessionOwner,
    isTabHidden,
    startCommandListening,
    startWakeWord,
    stopWakeWord,
    stopAllListening,
    toggleCommandListening,
    speak,
    stopSpeaking,
    clearVoiceError,
  };
}
