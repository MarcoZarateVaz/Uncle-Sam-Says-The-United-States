import { useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Eagle } from '../../components/Eagle.tsx';
import { evaluate } from '../../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import type { Sentences } from '../../engines/interview/interview.ts';
import sentencesJson from '../../engines/interview/sentences.data.json';
import { createRandom } from '../../engines/random.ts';
import { newId } from '../../services/clock.ts';
import { saveRun } from '../../services/history.ts';
import { ttsSupported } from '../../services/voice.ts';
import { ListenButtons } from '../voice/VoiceControls.tsx';

const sentences = (sentencesJson as unknown as Sentences).writing;

/**
 * Práctica de escritura (S42): se oye una frase sencilla y se escribe tal cual (dictado). Sin vidas ni XP; un fallo
 * muestra la frase correcta. Sin síntesis de voz se muestra el texto para copiarlo (S24: nunca bloquear).
 */
export function WritingPractice() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const size = Math.min(sentences.length, Math.max(1, Number(params.get('n')) || 5));
  const [run, setRun] = useState<string[] | null>(null);
  const [pos, setPos] = useState(0);
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<EvaluationResult | null>(null);
  const [stats, setStats] = useState({ ok: 0, miss: 0 });
  const byId = useMemo(() => new Map(sentences.map((s) => [s.id, s.sentence])), []);
  const finished = run !== null && pos >= run.length;
  const current = run && !finished ? byId.get(run[pos] as string) : undefined;

  const start = () => {
    setRun(
      createRandom(newId())
        .shuffle(sentences)
        .slice(0, size)
        .map((s) => s.id),
    );
    setPos(0);
    setStats({ ok: 0, miss: 0 });
    setDraft('');
    setFeedback(null);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!current || feedback || !draft.trim()) return;
    setFeedback(
      evaluate({ policy: 'dictation', answer: draft, concepts: [{ id: 's', answers: [current] }], requiredCount: 1 }),
    );
  };
  const next = () => {
    if (!feedback || !run) return;
    const ok = feedback.outcome === 'correct';
    const s = { ok: stats.ok + (ok ? 1 : 0), miss: stats.miss + (ok ? 0 : 1) };
    setStats(s);
    if (pos + 1 >= run.length) void saveRun({ kind: 'writing', ref: 'dictation', data: { ok: s.ok, miss: s.miss } });
    setPos(pos + 1);
    setDraft('');
    setFeedback(null);
  };

  if (!run || finished) {
    return (
      <div className="stack">
        <h1>{t('writingPractice.title')}</h1>
        <p>{t('writingPractice.body')}</p>
        {finished && (
          <section className="card stack center" role="status" data-testid="writing-done">
            <Eagle size={72} emotion={stats.miss === 0 ? 'proud' : 'motivating'} enter="pop" />
            <p className="speech">{t('practiceMode.done', stats)}</p>
            <p className="note">{t('practiceMode.noPenalty')}</p>
          </section>
        )}
        <button type="button" className="btn btn--primary" onClick={start} data-testid="writing-start">
          {t(finished ? 'practiceMode.again' : 'practiceMode.start')}
        </button>
        <Link className="btn btn--ghost" to="/practice">
          {t('practiceMode.back')}
        </Link>
      </div>
    );
  }
  return (
    <div className="stack">
      <h1>{t('writingPractice.title')}</h1>
      <p className="note" aria-live="polite">
        {t('practiceMode.progress', { n: pos + 1, total: run.length })}
      </p>
      <form className="card stack" onSubmit={submit}>
        <p>{t('interview.dictation')}</p>
        <ListenButtons text={current ?? ''} />
        {!ttsSupported() && (
          <p lang="en" className="note" data-testid="writing-text">
            {current}
          </p>
        )}
        <label htmlFor="writing-answer">{t('mock.answer')}</label>
        <input
          id="writing-answer"
          className="input"
          lang="en"
          autoComplete="off"
          value={draft}
          disabled={!!feedback}
          onChange={(e) => setDraft(e.target.value)}
        />
        {!feedback && (
          <button type="submit" className="btn btn--primary" disabled={!draft.trim()}>
            {t('mock.submit')}
          </button>
        )}
      </form>
      {feedback && (
        <div className="card stack" role="status" data-testid="writing-feedback">
          <h2>{t(`lesson.outcomes.${feedback.outcome}`)}</h2>
          {feedback.outcome !== 'correct' && (
            <p>
              {t('mock.accepted')} <strong lang="en">{current}</strong>
            </p>
          )}
          <button type="button" className="btn btn--primary" onClick={next} data-testid="writing-next">
            {t('mock.next')}
          </button>
        </div>
      )}
    </div>
  );
}
