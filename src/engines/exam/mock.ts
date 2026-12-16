import type { Random } from '../random.ts';

/**
 * Reglas del simulacro de civismo según la versión del examen (listas oficiales de USCIS):
 *  - 2008: hasta 10 preguntas, 6 correctas para aprobar.
 *  - 2025: hasta 20 preguntas, 12 correctas para aprobar.
 *  - 65/20 (65 años o más y 20 o más de residencia): 10 preguntas de las 20 marcadas, 6 correctas, en ambas versiones.
 * Un examinador se detiene al llegar al mínimo de aciertos o cuando ya no se puede aprobar.
 */
/** Reglas de una versión del examen (la capa de motores no importa del contenido). */
export interface ExamRules {
  asked: number;
  passAt: number;
  asked6520: number;
  passAt6520: number;
}

export interface MockLimits {
  asked: number;
  passAt: number;
}

/** Reglas del examen que usa el simulacro (estructuralmente iguales a `ExamRules` del contenido). */
export interface MockRules {
  asked: number;
  passAt: number;
  asked6520: number;
  passAt6520: number;
}

export function mockLimits(rules: MockRules, study6520: boolean): MockLimits {
  return study6520
    ? { asked: rules.asked6520, passAt: rules.passAt6520 }
    : { asked: rules.asked, passAt: rules.passAt };
}

export type MockStatus = 'running' | 'passed' | 'failed';

export interface MockProgress {
  status: MockStatus;
  correct: number;
  incorrect: number;
  answered: number;
}

/** `results`: true = acierto académico; false = fallo. Los resultados no evaluables nunca llegan aquí. */
export function mockProgress(limits: MockLimits, results: boolean[]): MockProgress {
  const correct = results.filter(Boolean).length;
  const incorrect = results.length - correct;
  const status: MockStatus =
    correct >= limits.passAt
      ? 'passed'
      : incorrect > limits.asked - limits.passAt || results.length >= limits.asked
        ? 'failed'
        : 'running';
  return { status, correct, incorrect, answered: results.length };
}

/** Elige las preguntas del simulacro entre las que se pueden calificar; nunca repite una. */
export function pickMockQuestions<T extends { id: string }>(pool: T[], limits: MockLimits, rnd: Random): T[] {
  return rnd.shuffle(pool).slice(0, limits.asked);
}
