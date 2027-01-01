export type Language = 'en' | 'hi';

export type AppTab = 'home' | 'chat' | 'voice' | 'settings';

export type AssistantState =
  | 'wake_off'
  | 'waiting_for_wake'
  | 'wake_detected'
  | 'listening_to_user'
  | 'processing'
  | 'speaking';

export type AssistantTone = 'warm' | 'concise' | 'formal';

export interface PhoneAction {
  type: 'flashlight' | 'alarm' | 'call' | 'open_app' | 'timer' | 'volume' | 'reminder' | 'none';
  label: string;
  androidIntent: string;
  detail: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spokenText?: string;
  timestamp: number;
  language: Language;
  phoneAction?: PhoneAction;
  isError?: boolean;
}

export interface SonaSettings {
  language: Language;
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  tone: AssistantTone;
  phoneControlIntents: boolean;
  continuousListening: boolean;
}

export const AVATAR_SRC = '/src/assets/images/sona_ai_avatar_1798724109947.jpg';

export const WAKE_GREETING = 'Ji Babu, main sun rahi hoon. Boliye jaan.';

export const DEFAULT_SETTINGS: SonaSettings = {
  language: 'en',
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.05,
  tone: 'warm',
  phoneControlIntents: true,
  continuousListening: false,
};
