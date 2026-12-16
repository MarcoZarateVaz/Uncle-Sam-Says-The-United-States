/**
 * Repetición espaciada inspirada en FSRS (S27, ADR-029): cada tarjeta guarda estabilidad y dificultad,
 * y la recuperabilidad cae con el tiempo según (1 + F·t/S)^C. Los parámetros iniciales son propios y
 * configurables, sin optimizar con datos reales. Puro: el reloj llega por parámetro.
 */
export type Rating = 1 | 2 | 3 | 4; // 1 fallo · 2 difícil · 3 bien · 4 fácil
export type CardState = 'new' | 'learning' | 'review' | 'relearning';

export interface ReviewLog {
  at: number;
  rating: Rating;
  /** Intervalo programado a partir de esta revisión, en días. */
  scheduledDays: number;
}

/** Los 9 campos de S27: dificultad, facilidad, última y próxima revisión, repeticiones, fallos, intervalo, historial, estado. */
export interface Card {
  state: CardState;
  difficulty: number;
  stability: number;
  lastReview: number | null;
  due: number | null;
  reps: number;
  lapses: number;
  intervalDays: number;
  step: number;
  history: ReviewLog[];
}

export interface FsrsConfig {
  /** Probabilidad de recordar que se busca al programar el siguiente repaso. */
  desiredRetention: number;
  /** Pasos de aprendizaje, en minutos (ilustrativo en S27: 10 min, 1 día). */
  learningSteps: readonly number[];
  maxIntervalDays: number;
  /** Pesos: estabilidad inicial por valoración (0–3), dificultad (4–7), crecimiento (8–10), olvido (11–14), difícil/fácil (15–16). */
  w: readonly number[];
  historyLimit: number;
}

export const fsrsConfig: FsrsConfig = {
  desiredRetention: 0.9,
  learningSteps: [10, 1440],
  maxIntervalDays: 365,
  w: [0.4, 1.2, 3.2, 12, 5.2, 1.2, 0.9, 0.03, 1.6, 0.14, 1.0, 2.3, 0.09, 0.4, 2.5, 0.2, 2.9],
  historyLimit: 30,
};

const DAY = 86_400_000;
const MIN = 60_000;
const F = 19 / 81;
const C = -0.5;
/** Peso `i` de la lista; un peso ausente vale 0 en lugar de romper el cálculo. */
const at = (w: readonly number[], i: number): number => w[i] ?? 0;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function newCard(): Card {
  return {
    state: 'new',
    difficulty: 0,
    stability: 0,
    lastReview: null,
    due: null,
    reps: 0,
    lapses: 0,
    intervalDays: 0,
    step: 0,
    history: [],
  };
}

/** Probabilidad estimada de recordar ahora. Una tarjeta nueva no tiene ninguna. */
export function retrievability(card: Card, now: number): number {
  if (card.state === 'new' || card.lastReview === null || card.stability <= 0) return 0;
  const t = Math.max(0, (now - card.lastReview) / DAY);
  return Math.pow(1 + (F * t) / card.stability, C);
}

/** Intervalo en días que da `retention` con la estabilidad dada. */
export function intervalFor(stability: number, cfg: FsrsConfig): number {
  const i = (stability / F) * (Math.pow(cfg.desiredRetention, 1 / C) - 1);
  return clamp(Math.round(i), 1, cfg.maxIntervalDays);
}

function initDifficulty(r: Rating, w: readonly number[]): number {
  return clamp(at(w, 4) - Math.exp(at(w, 5) * (r - 1)) + 1, 1, 10);
}

function nextDifficulty(d: number, r: Rating, w: readonly number[]): number {
  const next = d - at(w, 6) * (r - 3);
  const reverted = at(w, 7) * initDifficulty(3, w) + (1 - at(w, 7)) * next;
  return clamp(reverted, 1, 10);
}

function recallStability(d: number, s: number, rv: number, r: Rating, w: readonly number[]): number {
  const hard = r === 2 ? at(w, 15) : 1;
  const easy = r === 4 ? at(w, 16) : 1;
  return (
    s *
    (1 + Math.exp(at(w, 8)) * (11 - d) * Math.pow(s, -at(w, 9)) * (Math.exp((1 - rv) * at(w, 10)) - 1) * hard * easy)
  );
}

function forgetStability(d: number, s: number, rv: number, w: readonly number[]): number {
  return Math.min(
    s,
    at(w, 11) * Math.pow(d, -at(w, 12)) * (Math.pow(s + 1, at(w, 13)) - 1) * Math.exp((1 - rv) * at(w, 14)),
  );
}

/**
 * Aplica una revisión. Un fallo reprograma pronto (S27-R02): baja la estabilidad, suma un lapso y vuelve al primer paso.
 */
export function review(card: Card, rating: Rating, now: number, cfg: FsrsConfig = fsrsConfig): Card {
  const w = cfg.w;
  const next: Card = { ...card, history: card.history.slice(-(cfg.historyLimit - 1)) };
  next.reps = card.reps + 1;
  next.lastReview = now;
  const steps = cfg.learningSteps;
  const stepDue = (i: number) => now + (steps[Math.min(i, steps.length - 1)] ?? 10) * MIN;

  if (card.state === 'new') {
    next.difficulty = initDifficulty(rating, w);
    next.stability = Math.max(0.1, at(w, rating - 1));
  } else {
    const rv = retrievability(card, now);
    next.difficulty = nextDifficulty(card.difficulty, rating, w);
    next.stability =
      rating === 1
        ? forgetStability(card.difficulty, card.stability, rv, w)
        : recallStability(card.difficulty, card.stability, rv, rating, w);
    next.stability = Math.max(0.1, next.stability);
  }

  const learning = card.state === 'new' || card.state === 'learning' || card.state === 'relearning';
  if (rating === 1) {
    if (card.state === 'review' || card.state === 'relearning') next.lapses = card.lapses + 1;
    next.state = card.state === 'new' || card.state === 'learning' ? 'learning' : 'relearning';
    next.step = 0;
    next.due = stepDue(0);
    next.intervalDays = 0;
  } else if (learning) {
    // Avanza un paso; «difícil» repite el actual; al pasar el último, la tarjeta se gradúa a repaso.
    const stepNow = card.state === 'new' ? 0 : card.step;
    const idx = rating === 2 ? stepNow : stepNow + 1;
    if (rating >= 3 && idx >= steps.length) {
      next.state = 'review';
      next.step = 0;
      next.intervalDays = Math.max(1, intervalFor(next.stability, cfg));
      next.due = now + next.intervalDays * DAY;
    } else {
      next.state = card.state === 'relearning' ? 'relearning' : 'learning';
      next.step = idx;
      next.due = stepDue(idx);
      next.intervalDays = 0;
    }
  } else {
    const base = intervalFor(next.stability, cfg);
    next.state = 'review';
    next.intervalDays = rating === 2 ? Math.max(1, Math.round(base * 0.8)) : base;
    next.due = now + next.intervalDays * DAY;
  }
  next.history = [...next.history, { at: now, rating, scheduledDays: next.intervalDays }];
  return next;
}

export const isDue = (card: Card, now: number): boolean => card.state !== 'new' && card.due !== null && card.due <= now;
