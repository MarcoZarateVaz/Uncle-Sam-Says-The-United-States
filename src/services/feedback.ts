import type { Preferences } from '../database/db.ts';

/** Sonido y vibración opcionales (S37, S44). Nunca transmiten información que no esté también en pantalla. */
export type Cue = 'correct' | 'incorrect' | 'reward' | 'levelUp';

const TONES: Record<Cue, number[]> = {
  correct: [660, 880],
  incorrect: [330],
  reward: [523, 659, 784],
  levelUp: [523, 659, 784, 1047],
};
const VIBRATION: Record<Cue, number[]> = {
  correct: [20],
  incorrect: [40, 40, 40],
  reward: [30, 30, 60],
  levelUp: [60, 40, 120],
};

let ctx: AudioContext | null = null;

export function cue(kind: Cue, prefs: Pick<Preferences, 'sound' | 'haptics'> | null | undefined): void {
  if (prefs?.haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(VIBRATION[kind]);
    } catch {
      /* algunos navegadores lo bloquean sin gesto */
    }
  }
  if (!prefs?.sound) return;
  const Ctor =
    globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  try {
    ctx ??= new Ctor();
    const audio = ctx;
    const start = audio.currentTime;
    TONES[kind].forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = start + i * 0.09;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(gain).connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });
  } catch {
    /* sin audio: la pantalla ya muestra el resultado */
  }
}
