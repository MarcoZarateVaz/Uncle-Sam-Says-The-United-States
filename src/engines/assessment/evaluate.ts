import { NEGATIONS, normalizeStrict, tokenize } from './normalize.ts';
import type { ConceptSpec, EvaluationInput, EvaluationResult } from './types.ts';

interface Match {
  conceptId: string;
  start: number;
  end: number;
}

/** Busca una variante como secuencia ordenada de tokens (con huecos de hasta 2 palabras). */
function findVariant(answer: string[], variant: string[]): { start: number; end: number } | null {
  if (variant.length === 0) return null;
  for (let s = 0; s < answer.length; s++) {
    if (answer[s] !== variant[0]) continue;
    let pos = s;
    let ok = true;
    for (let v = 1; v < variant.length; v++) {
      let found = -1;
      for (let k = pos + 1; k <= Math.min(answer.length - 1, pos + 3); k++) {
        if (answer[k] === variant[v]) {
          found = k;
          break;
        }
      }
      if (found < 0) {
        ok = false;
        break;
      }
      pos = found;
    }
    if (ok) return { start: s, end: pos };
  }
  return null;
}

function overlapRatio(answer: string[], variant: string[]): number {
  if (variant.length === 0) return 0;
  const set = new Set(answer);
  return variant.filter((t) => set.has(t)).length / variant.length;
}

function matchConcepts(answerTokens: string[], concepts: ConceptSpec[]): Match[] {
  const out: Match[] = [];
  for (const c of concepts) {
    for (const a of c.answers) {
      const hit = findVariant(answerTokens, tokenize(a));
      if (hit) {
        out.push({ conceptId: c.id, ...hit });
        break;
      }
    }
  }
  return out;
}

/**
 * Evaluación de respuestas abiertas (S12, S20). Nunca convierte una coincidencia parcial en acierto:
 * una variante cuenta solo si aparecen todas sus palabras significativas en orden, sin negación delante.
 */
export function evaluate(input: EvaluationInput): EvaluationResult {
  const raw = input.answer.trim();
  if (!raw) return { outcome: 'not_evaluable', matchedConceptIds: [], reason: 'empty' };

  if (input.policy === 'writing' || input.policy === 'dictation') {
    const target = input.concepts.flatMap((c) => c.answers.map((a) => ({ id: c.id, a: normalizeStrict(a) })));
    const hit = target.find((t) => t.a === normalizeStrict(raw));
    return hit
      ? { outcome: 'correct', matchedConceptIds: [hit.id] }
      : { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
  }

  const all = tokenize(raw, { keepStopwords: true });
  const tokens = all.filter((t) => !['the', 'a', 'an'].includes(t));
  const matches = matchConcepts(tokens, input.concepts);

  // Negación justo antes de una coincidencia: «not the Constitution» (S12: contemplar negaciones).
  const negated = matches.some((m) => tokens.slice(Math.max(0, m.start - 3), m.start).some((t) => NEGATIONS.has(t)));
  if (negated) return { outcome: 'incorrect', matchedConceptIds: [], reason: 'negation' };
  // Negación lejana («I don't think it is…»): no se puede afirmar un acierto; se pide otro intento.
  const distantNegation = matches.some((m) => tokens.slice(0, m.start).some((t) => NEGATIONS.has(t)));
  if (distantNegation) return { outcome: 'ambiguous', matchedConceptIds: [], reason: 'negation' };

  const distinct = [...new Set(matches.map((m) => m.conceptId))];
  const wrong = (input.knownWrong ?? []).some((w) => findVariant(tokens, tokenize(w)) !== null);

  if (distinct.length > 0 && wrong) {
    // Mezcla una respuesta válida con una incorrecta conocida: pedir aclaración, no dar un falso acierto.
    return { outcome: 'ambiguous', matchedConceptIds: distinct, reason: 'contains_wrong_answer' };
  }
  if (distinct.length >= input.requiredCount) return { outcome: 'correct', matchedConceptIds: distinct };
  if (distinct.length > 0) return { outcome: 'incomplete', matchedConceptIds: distinct, reason: 'too_few_concepts' };

  const best = Math.max(
    0,
    ...input.concepts.flatMap((c) => c.answers.map((a) => overlapRatio(tokenize(raw), tokenize(a)))),
  );
  if (best >= 0.5) return { outcome: 'partial', matchedConceptIds: [], reason: 'partial_overlap' };
  return { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
}

/** Selección múltiple (S12): las elegidas deben ser todas válidas y de conceptos distintos. */
export function evaluateSelection(
  selected: string[],
  correctOptionConcepts: Record<string, string>,
  requiredCount: number,
): EvaluationResult {
  if (selected.length === 0) return { outcome: 'not_evaluable', matchedConceptIds: [], reason: 'empty' };
  const wrong = selected.filter((s) => !(s in correctOptionConcepts));
  const concepts = [
    ...new Set(selected.filter((s) => s in correctOptionConcepts).map((s) => correctOptionConcepts[s] as string)),
  ];
  if (wrong.length > 0) return { outcome: 'incorrect', matchedConceptIds: concepts, reason: 'contains_wrong_answer' };
  if (concepts.length >= requiredCount) return { outcome: 'correct', matchedConceptIds: concepts };
  return { outcome: 'incomplete', matchedConceptIds: concepts, reason: 'too_few_concepts' };
}

export function isPassing(outcome: EvaluationResult['outcome']): boolean {
  return outcome === 'correct';
}

/** Un resultado técnico o no evaluable nunca cuenta como fallo académico (S21, S24, S32). */
export function countsAsAcademicError(outcome: EvaluationResult['outcome']): boolean {
  return outcome === 'incorrect' || outcome === 'partial' || outcome === 'incomplete';
}
