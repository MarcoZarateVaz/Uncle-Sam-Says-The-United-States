import type { Outcome } from '../assessment/types.ts';

/** Habilidades que mide S28. Cada formato de ejercicio aporta evidencia solo a las que de verdad ejercita. */
export const SKILLS = ['civic', 'listening', 'reading', 'writing', 'speaking'] as const;
export type Skill = (typeof SKILLS)[number];

export const KIND_SKILLS: Record<string, readonly Skill[]> = {
  multiple_choice: ['civic'],
  true_false: ['civic'],
  multi_select: ['civic'],
  fill_blank: ['civic', 'writing'],
  written_answer: ['civic', 'writing'],
  word_order: ['reading', 'writing'],
  listen_select: ['listening'],
  listen_write: ['listening', 'writing'],
  listen_repeat: ['listening', 'speaking'],
  read_aloud: ['reading', 'speaking'],
  speak_answer: ['civic', 'speaking'],
  listen_missing: ['listening', 'writing'],
  translate: ['reading'],
  pronunciation_pick: ['listening'],
  audio_match: ['listening'],
  /** Práctica escrita fuera de la lección y simulacro. */
  free_written: ['civic', 'writing'],
};

/** Formatos donde la persona produce la respuesta sin ver opciones (recuerdo libre, S28). */
export const FREE_RECALL = new Set(['written_answer', 'fill_blank', 'listen_write', 'speak_answer', 'free_written']);

export const skillsOf = (kind: string): readonly Skill[] => KIND_SKILLS[kind] ?? ['civic'];

/**
 * Qué resultados cuentan como evidencia. Los errores técnicos y lo no evaluable no se tratan como debilidad
 * ni como acierto (S26-R01); lo ambiguo tampoco hasta que se aclare.
 */
export type Evidence = 'correct' | 'error' | 'none';
export function evidenceOf(outcome: Outcome): Evidence {
  if (outcome === 'correct') return 'correct';
  if (outcome === 'incorrect' || outcome === 'partial' || outcome === 'incomplete') return 'error';
  return 'none';
}
