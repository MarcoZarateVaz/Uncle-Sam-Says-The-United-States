/**
 * Reglas de recomendación (S26): ocho reglas locales, documentadas y configurables, sin IA externa.
 * Cada regla mira señales ya registradas y devuelve una sugerencia; ninguna bloquea contenido.
 */
import { retrievability } from './fsrs.ts';
import { masteryOf } from './mastery.ts';
import type { QuestionStats } from './stats.ts';

export type RuleId =
  | 'weakCategory'
  | 'recognitionNotRecall'
  | 'listeningBehind'
  | 'speakingBehind'
  | 'tooManyHints'
  | 'forgotten'
  | 'masteredTopic'
  | 'hardWords';

export interface RecommendConfig {
  enabled: Record<RuleId, boolean>;
  /** Mínimo de respuestas para que una señal cuente. */
  minAnswers: number;
  weakCategoryBelow: number;
  recognitionAbove: number;
  recallBelow: number;
  skillBehindBelow: number;
  hintRateAbove: number;
  forgottenRetentionBelow: number;
  masteredCategoryAbove: number;
  hardWordsAtLeast: number;
}

export const recommendConfig: RecommendConfig = {
  enabled: {
    weakCategory: true,
    recognitionNotRecall: true,
    listeningBehind: true,
    speakingBehind: true,
    tooManyHints: true,
    forgotten: true,
    masteredTopic: true,
    hardWords: true,
  },
  minAnswers: 5,
  weakCategoryBelow: 0.6,
  recognitionAbove: 0.8,
  recallBelow: 0.5,
  skillBehindBelow: 0.6,
  hintRateAbove: 0.3,
  forgottenRetentionBelow: 0.6,
  masteredCategoryAbove: 90,
  hardWordsAtLeast: 3,
};

export interface Recommendation {
  rule: RuleId;
  params: Record<string, string | number>;
  /** Dónde se actúa: ids de pregunta o categoría. */
  questionIds?: string[];
}

const ratio = (c: number, n: number) => (n ? c / n : 0);

export function recommend(
  stats: readonly QuestionStats[],
  now: number,
  hardWords: number,
  cfg: RecommendConfig = recommendConfig,
): Recommendation[] {
  const out: Recommendation[] = [];
  const on = (r: RuleId) => cfg.enabled[r];

  const cats = new Map<string, { n: number; ok: number; mastery: number[] }>();
  for (const s of stats) {
    const c = cats.get(s.category) ?? { n: 0, ok: 0, mastery: [] };
    c.n += s.appearances;
    c.ok += s.correct;
    const m = masteryOf(s, now);
    if (m !== null) c.mastery.push(m);
    cats.set(s.category, c);
  }
  if (on('weakCategory')) {
    const weak = [...cats.entries()]
      .filter(([, c]) => c.n >= cfg.minAnswers && ratio(c.ok, c.n) < cfg.weakCategoryBelow)
      .sort((a, b) => ratio(a[1].ok, a[1].n) - ratio(b[1].ok, b[1].n))[0];
    if (weak) out.push({ rule: 'weakCategory', params: { category: weak[0] } });
  }
  if (on('masteredTopic')) {
    for (const [category, c] of cats) {
      if (
        c.mastery.length >= 3 &&
        c.mastery.reduce((a, b) => a + b, 0) / c.mastery.length >= cfg.masteredCategoryAbove
      ) {
        out.push({ rule: 'masteredTopic', params: { category } });
      }
    }
  }

  let choiceN = 0;
  let choiceOk = 0;
  let freeN = 0;
  let freeOk = 0;
  const skill = { listening: { n: 0, ok: 0 }, speaking: { n: 0, ok: 0 }, civic: { n: 0, ok: 0 } };
  let hints = 0;
  let answered = 0;
  for (const s of stats) {
    freeN += s.free.n;
    freeOk += s.free.correct;
    choiceN += s.appearances - s.free.n;
    choiceOk += s.correct - s.free.correct;
    for (const k of ['listening', 'speaking', 'civic'] as const) {
      const t = s.bySkill[k];
      if (t) {
        skill[k].n += t.n;
        skill[k].ok += t.correct;
      }
    }
    hints += s.hintsUsed;
    answered += s.appearances;
  }
  if (on('recognitionNotRecall') && choiceN >= cfg.minAnswers && freeN >= cfg.minAnswers) {
    if (ratio(choiceOk, choiceN) >= cfg.recognitionAbove && ratio(freeOk, freeN) < cfg.recallBelow) {
      out.push({ rule: 'recognitionNotRecall', params: {} });
    }
  }
  const civic = ratio(skill.civic.ok, skill.civic.n);
  if (on('listeningBehind') && skill.listening.n >= cfg.minAnswers && skill.civic.n >= cfg.minAnswers) {
    if (ratio(skill.listening.ok, skill.listening.n) < cfg.skillBehindBelow && civic >= cfg.skillBehindBelow) {
      out.push({ rule: 'listeningBehind', params: {} });
    }
  }
  if (on('speakingBehind') && skill.speaking.n >= cfg.minAnswers && skill.civic.n >= cfg.minAnswers) {
    if (ratio(skill.speaking.ok, skill.speaking.n) < cfg.skillBehindBelow && civic >= cfg.skillBehindBelow) {
      out.push({ rule: 'speakingBehind', params: {} });
    }
  }
  if (on('tooManyHints') && answered >= cfg.minAnswers && hints / answered > cfg.hintRateAbove) {
    out.push({ rule: 'tooManyHints', params: {} });
  }
  if (on('forgotten')) {
    const ids = stats
      .filter((s) => {
        const best = Math.max(0, ...s.card.history.map((h) => h.rating));
        return s.card.state === 'review' && best >= 3 && retrievability(s.card, now) < cfg.forgottenRetentionBelow;
      })
      .map((s) => s.questionId);
    if (ids.length) out.push({ rule: 'forgotten', params: { count: ids.length }, questionIds: ids });
  }
  if (on('hardWords') && hardWords >= cfg.hardWordsAtLeast)
    out.push({ rule: 'hardWords', params: { count: hardWords } });
  return out;
}
