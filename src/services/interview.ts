import { activeBank, examVersions, questions } from '../content/index.ts';
import sentencesJson from '../engines/interview/sentences.data.json';
import {
  buildPlan,
  MODES,
  type CivicsPick,
  type Exemption,
  type ModeId,
  type PlanItem,
  type Sentences,
} from '../engines/interview/interview.ts';
import { mockLimits, type MockLimits } from '../engines/exam/mock.ts';
import { createRandom } from '../engines/random.ts';
import { gradableRefs, loadStats, selectForPractice } from './adaptive.ts';
import { resolveQuestion } from './questions.ts';
import { systemClock } from './clock.ts';

const sentences = sentencesJson as unknown as Sentences;

export interface Prepared {
  plan: PlanItem[];
  limits: MockLimits;
  versionId: string;
  versionName: string;
  /** Preguntas de civismo con respuesta verificada hoy; si son menos que las del examen, no se puede simular. */
  available: number;
  study6520: boolean;
  exemption: Exemption;
}

/**
 * Prepara una entrevista con las reglas verificadas de la versión activa (S40-R03). Solo entran preguntas que se
 * pueden calificar hoy (respuesta fija, de tu estado o con mandato vigente). Devuelve `null` si no hay versión elegida.
 */
export async function prepareInterview(
  mode: ModeId,
  ctx: { stateId: string | null; today?: string },
  seed: string,
  study6520 = false,
  exemption: Exemption = 'none',
): Promise<Prepared | null> {
  const exam = examVersions.find((v) => v.id === activeBank?.examVersionId);
  if (!exam?.rules) return null;
  const limits = mockLimits(exam.rules, study6520);
  const pool = questions
    .filter((q) => !study6520 || q.study6520)
    .map((q) => resolveQuestion(q, ctx))
    .filter((r) => !r.missingProfileData && r.concepts.length > 0);
  const byId = new Map(pool.map((r) => [r.id, r]));
  const cfg = MODES[mode];
  const rnd = createRandom(`interview:${seed}`);
  let ordered = pool;
  if (cfg.civics === 'random') ordered = rnd.shuffle(pool);
  if (cfg.civics === 'adaptive') {
    // Prioriza lo nunca visto, lo antiguo, el bajo dominio y los errores (S41-R01); no es el formato oficial.
    const refs = gradableRefs(ctx).filter((r) => byId.has(r.id));
    const stats = await loadStats();
    const picked = selectForPractice(
      'mixed',
      refs,
      { queues: { new: [], due: [], upcoming: [], errors: [], maintenance: [] }, stats, now: systemClock.now() },
      { count: limits.asked, seed },
    );
    ordered = picked.map((p) => byId.get(p.id)).filter((r): r is NonNullable<typeof r> => !!r);
  }
  const civics: CivicsPick[] = ordered.map((r) => ({
    id: r.id,
    text: r.text,
    category: questions.find((q) => q.id === r.id)?.category ?? '',
    concepts: r.concepts,
    requiredCount: r.requiredCount,
    distractors: r.distractors,
  }));
  return {
    plan: buildPlan({ mode, civics, officialAsked: limits.asked, sentences, rnd, englishWaived: exemption !== 'none' }),
    limits,
    versionId: exam.id,
    versionName: exam.name,
    available: pool.length,
    study6520,
    exemption,
  };
}
