/**
 * Interfaces de voz intercambiables (S24-R01). La app solo habla con estas interfaces;
 * Web Speech es el proveedor inicial y un servicio comercial llegaría tras un backend seguro (S24-R05).
 */
export type RecognitionErrorKind = 'denied' | 'no-speech' | 'network' | 'aborted' | 'audio-capture' | 'other';

export interface RecognitionHandlers {
  onStart?: () => void;
  onResult: (r: { transcript: string; confidence: number | null; final: boolean }) => void;
  onSpeechEnd?: () => void;
  onError: (kind: RecognitionErrorKind) => void;
  onEnd: () => void;
}

export interface RecognitionSession {
  /** Termina y entrega el resultado final. */
  stop(): void;
  /** Cancela sin resultado. */
  abort(): void;
}

export interface SpeechRecognitionProvider {
  readonly id: string;
  isSupported(): boolean;
  start(opts: { lang: string; interim: boolean }, handlers: RecognitionHandlers): RecognitionSession;
}

export interface VoiceInfo {
  uri: string;
  name: string;
  lang: string;
  local: boolean;
}

export interface SpeakOptions {
  lang: string;
  rate: number;
  volume: number;
  voiceUri: string | null;
}

export interface TextToSpeechProvider {
  readonly id: string;
  isSupported(): boolean;
  voices(): VoiceInfo[];
  speak(text: string, opts: SpeakOptions, done: (ok: boolean) => void): void;
  cancel(): void;
  pause(): void;
  resume(): void;
}

/** Evaluación fonética especializada (S22-R06). Sin proveedor no se inventan puntuaciones. */
export interface PronunciationAssessmentProvider {
  readonly id: string;
  isSupported(): boolean;
  assess(input: { expected: string; transcript: string }): Promise<{ pronunciation: number; fluency: number } | null>;
}

/** Grabación de audio. Desactivada: no se guarda audio por defecto (S53-R03). */
export interface AudioRecorderProvider {
  readonly id: string;
  isSupported(): boolean;
}

/** Conversación guiada con un servicio especializado (F5/F7). */
export interface ConversationProvider {
  readonly id: string;
  isSupported(): boolean;
}
