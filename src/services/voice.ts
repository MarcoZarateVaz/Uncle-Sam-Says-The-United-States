import { detectVoiceCapabilities, type VoiceCapabilities } from '../adapters/speech/capabilities.ts';
import type {
  RecognitionHandlers,
  RecognitionSession,
  SpeechRecognitionProvider,
  TextToSpeechProvider,
} from '../adapters/speech/types.ts';
import { webSpeechRecognition, webSpeechSynthesis } from '../adapters/speech/webSpeech.ts';
import type { Preferences } from '../database/db.ts';
import type { Capabilities } from '../engines/learning/exercises.ts';

/** Velocidades de S23: normal, lenta y configurable (preferencia ttsRate). */
export const SLOW_RATE = 0.7;
export const PRACTICE_LANG = 'en-US';

interface Providers {
  asr: SpeechRecognitionProvider;
  tts: TextToSpeechProvider;
}

const providers: Providers = { asr: webSpeechRecognition, tts: webSpeechSynthesis };

/** Permite cambiar de proveedor sin tocar la interfaz (S24-R01). */
export function setVoiceProviders(p: Partial<Providers>): void {
  Object.assign(providers, p);
}

interface QueueItem {
  text: string;
  rate: number;
  prefs: Pick<Preferences, 'ttsVoiceUri' | 'ttsVolume'> | null | undefined;
  done: (ok: boolean) => void;
}

let queue: QueueItem[] = [];
let speaking = false;
let current: QueueItem | null = null;
let listening: RecognitionSession | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function onVoiceChange(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function voiceStatus() {
  return { speaking, listening: listening !== null };
}

function next() {
  const item = queue.shift();
  current = item ?? null;
  if (!item) {
    speaking = false;
    notify();
    return;
  }
  speaking = true;
  notify();
  providers.tts.speak(
    item.text,
    {
      lang: PRACTICE_LANG,
      rate: item.rate,
      volume: item.prefs?.ttsVolume ?? 1,
      voiceUri: item.prefs?.ttsVoiceUri ?? null,
    },
    (ok) => {
      // Una frase cancelada ya se resolvió como no reproducida; su aviso tardío se ignora.
      if (current !== item) return;
      item.done(ok);
      next();
    },
  );
}

/**
 * Pone una frase en la cola de síntesis. Mientras el micrófono escucha no se reproduce nada,
 * para no capturar la voz de la propia app (S23-R03).
 */
export function speak(
  text: string,
  opts: { slow?: boolean; prefs?: Pick<Preferences, 'ttsVoiceUri' | 'ttsVolume' | 'ttsRate'> | null } = {},
): Promise<boolean> {
  if (!providers.tts.isSupported() || listening) return Promise.resolve(false);
  const base = opts.prefs?.ttsRate ?? 1;
  return new Promise((resolve) => {
    queue.push({ text, rate: opts.slow ? Math.min(base, SLOW_RATE) : base, prefs: opts.prefs, done: resolve });
    if (!speaking) next();
  });
}

export function cancelSpeech(): void {
  const pending = current ? [current, ...queue] : queue;
  queue = [];
  current = null;
  pending.forEach((q) => q.done(false));
  if (speaking) providers.tts.cancel();
  speaking = false;
  notify();
}

/** Abre el micrófono una sola vez; calla la síntesis antes de escuchar (exclusión mutua). */
export function listen(handlers: RecognitionHandlers): RecognitionSession {
  cancelSpeech();
  listening?.abort();
  const session = providers.asr.start(
    { lang: PRACTICE_LANG, interim: true },
    {
      ...handlers,
      onEnd: () => {
        if (listening === session) listening = null;
        notify();
        handlers.onEnd();
      },
    },
  );
  listening = session;
  notify();
  return session;
}

/** Corta voz y micrófono: al cambiar de pantalla, de ejercicio o al salir (S21, S23). */
export function stopAllVoice(): void {
  cancelSpeech();
  listening?.abort();
  listening = null;
  notify();
}

export function asrSupported(): boolean {
  return providers.asr.isSupported();
}

export function ttsSupported(): boolean {
  return providers.tts.isSupported();
}

export function detectCapabilities(waitMs?: number): Promise<VoiceCapabilities> {
  return detectVoiceCapabilities(providers.asr, providers.tts, waitMs);
}

/** Qué formatos de audio puede generar una lección en este dispositivo y con estas preferencias. */
export async function lessonCapabilities(
  prefs: Pick<Preferences, 'voicePractice'> | null | undefined,
): Promise<Capabilities> {
  const c = await detectCapabilities();
  return { tts: c.tts, asr: c.asr && c.online && prefs?.voicePractice !== false && c.micPermission !== 'denied' };
}

export type { VoiceCapabilities };
