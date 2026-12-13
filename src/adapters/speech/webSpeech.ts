import type {
  AudioRecorderProvider,
  ConversationProvider,
  PronunciationAssessmentProvider,
  RecognitionErrorKind,
  SpeechRecognitionProvider,
  TextToSpeechProvider,
  VoiceInfo,
} from './types.ts';

/* Tipos mínimos de Web Speech: no todos los navegadores los declaran. */
interface SRAlternative {
  transcript: string;
  confidence: number;
}
interface SRResult {
  isFinal: boolean;
  length: number;
  [i: number]: SRAlternative;
}
interface SREvent {
  resultIndex: number;
  results: { length: number; [i: number]: SRResult };
}
interface SRInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: SREvent) => void) | null;
  onspeechend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SRConstructor = new () => SRInstance;

function recognitionCtor(): SRConstructor | null {
  const w = globalThis as { SpeechRecognition?: SRConstructor; webkitSpeechRecognition?: SRConstructor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const ERRORS: Record<string, RecognitionErrorKind> = {
  'not-allowed': 'denied',
  'service-not-allowed': 'denied',
  'no-speech': 'no-speech',
  network: 'network',
  aborted: 'aborted',
  'audio-capture': 'audio-capture',
};

/** Reconocimiento con Web Speech, detectado por la existencia real de la API (S24-R03). */
export const webSpeechRecognition: SpeechRecognitionProvider = {
  id: 'web-speech',
  isSupported: () => recognitionCtor() !== null,
  start(opts, h) {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      queueMicrotask(() => {
        h.onError('other');
        h.onEnd();
      });
      return { stop() {}, abort() {} };
    }
    const rec = new Ctor();
    rec.lang = opts.lang;
    rec.interimResults = opts.interim;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => h.onStart?.();
    rec.onresult = (e) => {
      let transcript = '';
      let confidence: number | null = null;
      let final = true;
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const alt = r?.[0];
        if (!r || !alt) continue;
        transcript += alt.transcript;
        if (!r.isFinal) final = false;
        // Algunos navegadores devuelven 0 cuando no estiman la confianza: se trata como desconocida.
        if (r.isFinal && alt.confidence > 0) confidence = alt.confidence;
      }
      h.onResult({ transcript: transcript.trim(), confidence, final });
    };
    rec.onspeechend = () => h.onSpeechEnd?.();
    rec.onerror = (e) => h.onError(ERRORS[e.error] ?? 'other');
    rec.onend = () => h.onEnd();
    try {
      rec.start();
    } catch {
      queueMicrotask(() => {
        h.onError('other');
        h.onEnd();
      });
    }
    return { stop: () => rec.stop(), abort: () => rec.abort() };
  },
};

const synth = (): SpeechSynthesis | null =>
  typeof globalThis.speechSynthesis === 'object' ? globalThis.speechSynthesis : null;

export const webSpeechSynthesis: TextToSpeechProvider = {
  id: 'web-speech',
  isSupported: () => synth() !== null && typeof globalThis.SpeechSynthesisUtterance === 'function',
  voices(): VoiceInfo[] {
    return (synth()?.getVoices() ?? []).map((v) => ({
      uri: v.voiceURI,
      name: v.name,
      lang: v.lang,
      local: v.localService,
    }));
  },
  speak(text, opts, done) {
    const s = synth();
    if (!s) return done(false);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = opts.lang;
    u.rate = opts.rate;
    u.volume = opts.volume;
    const all = s.getVoices();
    const chosen =
      all.find((v) => v.voiceURI === opts.voiceUri) ??
      all.find((v) => v.lang === opts.lang && v.localService) ??
      all.find((v) => v.lang === opts.lang) ??
      all.find((v) => v.lang.startsWith(opts.lang.slice(0, 2)));
    if (chosen) u.voice = chosen;
    let settled = false;
    const finish = (ok: boolean) => {
      if (!settled) {
        settled = true;
        done(ok);
      }
    };
    u.onend = () => finish(true);
    u.onerror = () => finish(false);
    s.speak(u);
  },
  cancel: () => synth()?.cancel(),
  pause: () => synth()?.pause(),
  resume: () => synth()?.resume(),
};

/** Sin proveedor fonético: devuelve null y la interfaz no muestra puntuaciones inventadas. */
export const noPronunciationAssessment: PronunciationAssessmentProvider = {
  id: 'none',
  isSupported: () => false,
  assess: () => Promise.resolve(null),
};

export const noAudioRecorder: AudioRecorderProvider = { id: 'none', isSupported: () => false };
export const noConversation: ConversationProvider = { id: 'none', isSupported: () => false };
