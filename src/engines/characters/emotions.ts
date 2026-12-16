/**
 * Motor de emociones del águila y los demás personajes (S07, S08).
 * Puro y sin reloj ni azar propios: el reloj llega por parámetro y el azar por semilla (C05).
 * No conoce la lógica educativa: solo traduce eventos de la app en estados con prioridad.
 */
import { createRandom } from '../random.ts';

export const EMOTIONS = [
  'idle',
  'neutral',
  'happy',
  'celebrating',
  'surprised',
  'thinking',
  'listening',
  'speaking',
  'focused',
  'teaching',
  'waving',
  'clapping',
  'motivating',
  'proud',
  'waiting',
  'resting',
  'understanding',
  'confused',
  'flying',
] as const;
export type Emotion = (typeof EMOTIONS)[number];

export const CHARACTER_EVENTS = [
  'welcome',
  'lesson_intro',
  'explain',
  'correct',
  'incorrect',
  'correct_streak',
  'level_up',
  'mic_on',
  'mic_off',
  'speech_start',
  'speech_end',
  'chest',
  'achievement',
  'interview_start',
  'return_after_absence',
  'idle_wait',
  'rest',
  'thinking',
] as const;
export type CharacterEvent = (typeof CHARACTER_EVENTS)[number];

/** Una variante de reacción. `ms: null` es un bucle: dura hasta que otro evento lo suelta o lo supera. */
export interface Reaction {
  emotion: Emotion;
  /** Animación de entrada y de salida (nombres de la hoja de estilos). */
  enter: 'pop' | 'fade' | 'none';
  exit: 'fade' | 'none';
  ms: number | null;
}

export interface EventRule {
  priority: number;
  /** Alternativas para el mismo evento; se elige una con semilla, sin repetir la anterior. */
  variants: readonly Reaction[];
}

const r = (emotion: Emotion, ms: number | null, enter: Reaction['enter'] = 'pop'): Reaction => ({
  emotion,
  enter,
  exit: 'fade',
  ms,
});

/** Mapa evento → reacción (S08). Prioridad mayor desplaza a menor; igual o mayor reemplaza, menor se ignora. */
export const EVENT_RULES: Record<CharacterEvent, EventRule> = {
  welcome: { priority: 5, variants: [r('waving', 2200), r('happy', 2200)] },
  lesson_intro: { priority: 3, variants: [r('teaching', 2600), r('focused', 2600)] },
  explain: { priority: 3, variants: [r('teaching', null)] },
  correct: { priority: 4, variants: [r('happy', 1600), r('clapping', 1600), r('proud', 1600)] },
  incorrect: { priority: 4, variants: [r('understanding', 2000, 'fade'), r('motivating', 2000, 'fade')] },
  correct_streak: { priority: 6, variants: [r('celebrating', 2400), r('clapping', 2400)] },
  level_up: { priority: 8, variants: [r('celebrating', 3200), r('flying', 3200)] },
  mic_on: { priority: 7, variants: [r('listening', null, 'fade')] },
  mic_off: { priority: 7, variants: [r('thinking', 900, 'fade')] },
  speech_start: { priority: 6, variants: [r('speaking', null, 'fade')] },
  speech_end: { priority: 6, variants: [r('neutral', 400, 'fade')] },
  chest: { priority: 7, variants: [r('surprised', 2200)] },
  achievement: { priority: 8, variants: [r('celebrating', 3000), r('proud', 3000)] },
  interview_start: { priority: 5, variants: [r('focused', null, 'fade')] },
  return_after_absence: { priority: 5, variants: [r('waving', 2600), r('happy', 2600)] },
  idle_wait: { priority: 1, variants: [r('waiting', null, 'fade'), r('idle', null, 'fade')] },
  rest: { priority: 1, variants: [r('resting', null, 'fade')] },
  thinking: { priority: 3, variants: [r('thinking', 1800, 'fade'), r('confused', 1800, 'fade')] },
};

/** Eventos que sueltan un bucle de mayor prioridad en lugar de competir con él. */
const RELEASES: Partial<Record<CharacterEvent, readonly Emotion[]>> = {
  mic_off: ['listening'],
  speech_end: ['speaking'],
};

export interface EmotionState {
  emotion: Emotion;
  priority: number;
  enter: Reaction['enter'];
  exit: Reaction['exit'];
  /** Instante en que termina; null = bucle. */
  until: number | null;
  /** Último evento que lo produjo y su variante, para no repetirla seguida. */
  event: CharacterEvent | null;
  variant: number;
  /** Contador de eventos: da una semilla distinta a cada decisión y hace reproducible la sesión. */
  seq: number;
}

export const initialEmotion = (): EmotionState => ({
  emotion: 'neutral',
  priority: 0,
  enter: 'none',
  exit: 'none',
  until: null,
  event: null,
  variant: 0,
  seq: 0,
});

/** Elige variante con semilla; con varias, evita la misma que la vez anterior para el mismo evento. */
export function pickVariant(event: CharacterEvent, seed: string, previous: number | null): number {
  const n = EVENT_RULES[event].variants.length;
  if (n === 1) return 0;
  const rnd = createRandom(seed);
  const pick = rnd.int(n);
  return previous !== null && pick === previous ? (pick + 1) % n : pick;
}

/** Si el estado temporal ya expiró, vuelve al reposo (neutral). */
export function settle(state: EmotionState, now: number): EmotionState {
  if (state.until !== null && now >= state.until) {
    // Recuerda el último evento y variante para no repetir la misma reacción dos veces seguidas.
    return { ...initialEmotion(), seq: state.seq, event: state.event, variant: state.variant };
  }
  return state;
}

/**
 * Aplica un evento. `reduced` (movimiento reducido) conserva el significado —la emoción cambia— pero
 * sin entradas animadas y sin bucles de movimiento (S08-R04).
 */
export function react(
  state: EmotionState,
  event: CharacterEvent,
  now: number,
  options: { seed?: string; reduced?: boolean } = {},
): EmotionState {
  const current = settle(state, now);
  const releases = RELEASES[event];
  if (releases?.includes(current.emotion)) {
    // Suelta el bucle y aplica la reacción de cierre.
    return start({ ...current, priority: 0, until: now }, event, now, options);
  }
  const rule = EVENT_RULES[event];
  if (current.until === null && current.priority > rule.priority && current.event !== null) return current;
  if (current.until !== null && current.priority > rule.priority) return current;
  return start(current, event, now, options);
}

function start(
  current: EmotionState,
  event: CharacterEvent,
  now: number,
  options: { seed?: string; reduced?: boolean },
): EmotionState {
  const rule = EVENT_RULES[event];
  const seq = current.seq + 1;
  const previous = current.event === event ? current.variant : null;
  const variant = pickVariant(event, `${options.seed ?? 'emotion'}:${event}:${seq}`, previous);
  const reaction = rule.variants[variant] ?? rule.variants[0];
  if (!reaction) return current;
  return {
    emotion: reaction.emotion,
    priority: rule.priority,
    enter: options.reduced ? 'none' : reaction.enter,
    exit: options.reduced ? 'none' : reaction.exit,
    until: reaction.ms === null ? null : now + reaction.ms,
    event,
    variant,
    seq,
  };
}

/** Racha de aciertos que dispara el entusiasmo (S08). */
export const CORRECT_STREAK_EVERY = 3;

/** Traduce el resultado de una respuesta en el evento que corresponde, sin tocar la lógica educativa. */
export function answerEvent(correct: boolean, consecutiveCorrect: number): CharacterEvent {
  if (!correct) return 'incorrect';
  return consecutiveCorrect > 0 && consecutiveCorrect % CORRECT_STREAK_EVERY === 0 ? 'correct_streak' : 'correct';
}

/** Sincronía básica con la voz (S08-R03): cada palabra reconocida o sintetizada mantiene "hablando". */
export function followSpeech(state: EmotionState, speaking: boolean, now: number, reduced = false): EmotionState {
  const speakingNow = settle(state, now).emotion === 'speaking';
  if (speaking === speakingNow) return state;
  return react(state, speaking ? 'speech_start' : 'speech_end', now, { reduced });
}
