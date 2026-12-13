import type { SpeechRecognitionProvider, TextToSpeechProvider, VoiceInfo } from './types.ts';

export interface VoiceCapabilities {
  tts: boolean;
  /** Voces de inglés de EE. UU. (o cualquier inglés si no hay en-US). */
  englishVoices: VoiceInfo[];
  /** Voces por idioma de la interfaz (S23: cinco idiomas cuando existan). */
  voicesByLang: Record<string, number>;
  asr: boolean;
  /** Estado del permiso del micrófono si el navegador lo informa. */
  micPermission: 'granted' | 'denied' | 'prompt' | 'unknown';
  online: boolean;
  /** PWA instalada (puede comportarse distinto que el navegador, S24). */
  standalone: boolean;
}

/** Las voces llegan de forma asíncrona en algunos navegadores: espera un momento a `voiceschanged`. */
async function loadVoices(tts: TextToSpeechProvider, waitMs: number): Promise<VoiceInfo[]> {
  const now = tts.voices();
  if (now.length || typeof globalThis.speechSynthesis !== 'object') return now;
  return new Promise((resolve) => {
    const s = globalThis.speechSynthesis;
    const done = () => {
      s.removeEventListener?.('voiceschanged', done);
      resolve(tts.voices());
    };
    s.addEventListener?.('voiceschanged', done);
    setTimeout(done, waitMs);
  });
}

/** Detección real de capacidades (S24-R03): nunca por el nombre del navegador. */
export async function detectVoiceCapabilities(
  asr: SpeechRecognitionProvider,
  tts: TextToSpeechProvider,
  waitMs = 800,
): Promise<VoiceCapabilities> {
  const voices = tts.isSupported() ? await loadVoices(tts, waitMs) : [];
  const us = voices.filter((v) => v.lang.replace('_', '-').toLowerCase() === 'en-us');
  const english = us.length ? us : voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const voicesByLang: Record<string, number> = {};
  for (const v of voices) {
    const l = v.lang.slice(0, 2).toLowerCase();
    voicesByLang[l] = (voicesByLang[l] ?? 0) + 1;
  }
  let micPermission: VoiceCapabilities['micPermission'] = 'unknown';
  try {
    const st = await navigator.permissions?.query({ name: 'microphone' as PermissionName });
    if (st) micPermission = st.state;
  } catch {
    /* Safari y Firefox pueden no admitir esta consulta */
  }
  return {
    tts: tts.isSupported() && english.length > 0,
    englishVoices: english,
    voicesByLang,
    asr: asr.isSupported(),
    micPermission,
    online: navigator.onLine,
    standalone: globalThis.matchMedia?.('(display-mode: standalone)').matches ?? false,
  };
}
