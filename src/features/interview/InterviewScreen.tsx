import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { questions } from '../../content/index.ts';
import { countsAsAcademicError, evaluate, isPassing } from '../../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import {
  civicsDecided,
  EXEMPTIONS,
  hintFor,
  MODE_IDS,
  MODES,
  summarize,
  type Exemption,
  type ItemResult,
  type ModeId,
} from '../../engines/interview/interview.ts';
import { useLocale, useLocationProfile } from '../../app/data.ts';
import { newId, systemClock } from '../../services/clock.ts';
import { noteAnswer, recordSimulation } from '../../services/adaptive.ts';
import { prepareInterview, type Prepared } from '../../services/interview.ts';
import { ttsSupported } from '../../services/voice.ts';
import { useLiveQuery } from 'dexie-react-hooks';
import { lastRuns, saveRun } from '../../services/history.ts';
import { VoiceAnswer } from '../voice/VoiceAnswer.tsx';
import { ListenButtons } from '../voice/VoiceControls.tsx';
import { Eagle } from '../../components/Eagle.tsx';

type Phase = 'pick' | 'run' | 'results';
const seconds = (ms: number) => Math.max(0, Math.round(ms / 1000));

/**
 * Simulador de entrevista (S40): diez modos, un entrevistador virtual original y un perfil ficticio. Solo el modo
 * realista sigue el formato oficial de la versión elegida; el resto se etiqueta como entrenamiento. Es práctica:
 * no cambia las lecciones, no usa vidas y nunca afirma que la persona aprobará una entrevista real.
 */
export function InterviewScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const location = useLocationProfile();
  const [phase, setPhase] = useState<Phase>('pick');
  const [mode, setMode] = useState<ModeId>('realistic');
  const [minutes, setMinutes] = useState(10);
  const [study6520, setStudy6520] = useState(false);
  const [exemption, setExemption] = useState<Exemption>('none');
  const [prep, setPrep] = useState<Prepared | null>(null);
  const [problem, setProblem] = useState<'version' | 'few' | null>(null);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<ItemResult[]>([]);
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<EvaluationResult | null>(null);
  const [hints, setHints] = useState(0);
  const [repeats, setRepeats] = useState(0);
  const [showTr, setShowTr] = useState(false);
  const [showText, setShowText] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const started = useRef(0);
  const itemStart = useRef(0);
  const resultsRef = useRef<ItemResult[]>([]);
  const cfg = MODES[mode];
  const spoken = useRef<{ text: string; confidence: number | null } | null>(null);
  const runs = useLiveQuery(() => lastRuns('interview', 5), []);

  const begin = async () => {
    if (location === undefined) return;
    const p = await prepareInterview(mode, { stateId: location?.stateId ?? null }, newId(), study6520, exemption);
    if (!p) return setProblem('version');
    // Con menos preguntas calificables que las del examen no se puede simular el formato oficial.
    if (cfg.official && p.available < p.limits.asked) return setProblem('few');
    setProblem(null);
    setPrep(p);
    setIdx(0);
    resultsRef.current = [];
    setResults([]);
    setDraft('');
    setFeedback(null);
    setHints(0);
    setRepeats(0);
    setShowTr(false);
    setShowText(false);
    started.current = systemClock.now();
    itemStart.current = started.current;
    setLeft(cfg.timed ? minutes * 60 * 1000 : null);
    setPhase('run');
  };

  // Modo con tiempo: al agotarse, lo que falta queda como omitido (S40).
  useEffect(() => {
    if (phase !== 'run' || !cfg.timed) return;
    const id = setInterval(() => {
      const remaining = minutes * 60 * 1000 - (systemClock.now() - started.current);
      setLeft(Math.max(0, remaining));
      if (remaining <= 0) setPhase('results');
    }, 1000);
    return () => clearInterval(id);
  }, [phase, cfg.timed, minutes]);

  const item = phase === 'run' && prep ? prep.plan[idx] : undefined;
  const summary = useMemo(
    () =>
      phase === 'results' && prep
        ? summarize(prep.plan, results, {
            official: cfg.official,
            passAt: prep.limits.passAt,
            asked: prep.limits.asked,
          })
        : null,
    [phase, prep, results, cfg.official],
  );

  // Una simulación de formato oficial deja constancia para la preparación (S28); el entrenamiento nunca cuenta.
  const recorded = useRef(false);
  useEffect(() => {
    if (phase !== 'results') {
      recorded.current = false;
      return;
    }
    if (!summary || !prep || !cfg.official || recorded.current || summary.practiceResult === 'incomplete') return;
    recorded.current = true;
    const civics = results.filter((r) => r.part === 'civics');
    void recordSimulation({
      versionId: prep.versionId,
      study6520: prep.study6520,
      correct: civics.filter((r) => r.outcome === 'correct').length,
      incorrect: civics.filter((r) => r.outcome === 'incorrect' || r.outcome === 'partial').length,
      passed: summary.practiceResult === 'met',
      official: true,
    });
  }, [phase, summary, prep, cfg.official, results]);

  const logged = useRef(false);
  useEffect(() => {
    if (phase !== 'results') {
      logged.current = false;
      return;
    }
    if (!summary || logged.current) return;
    logged.current = true;
    void saveRun({
      kind: 'interview',
      ref: mode,
      data: {
        official: cfg.official,
        correct: summary.correct,
        incorrect: summary.incorrect,
        omitted: summary.omitted,
        voice: summary.speech?.items ?? 0,
        practiceResult: summary.practiceResult,
      },
    });
  }, [phase, summary, mode, cfg.official]);

  const advance = (all: ItemResult[]) => {
    if (!prep) return;
    let n = idx + 1;
    // Un examinador en formato oficial se detiene al alcanzar los aciertos o cuando ya no se puede llegar.
    if (cfg.official && prep.plan[idx]?.part === 'civics' && civicsDecided(all, prep.limits)) {
      while (prep.plan[n]?.part === 'civics') n++;
    }
    if (n >= prep.plan.length) return setPhase('results');
    setIdx(n);
    setDraft('');
    setFeedback(null);
    setHints(0);
    setRepeats(0);
    setShowTr(false);
    setShowText(false);
    itemStart.current = systemClock.now();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!item || feedback || !draft.trim()) return;
    const r = evaluate({
      policy: item.dictation ? 'dictation' : 'civics',
      answer: draft,
      concepts: item.concepts,
      requiredCount: item.requiredCount,
      knownWrong: item.knownWrong,
    });
    if (item.questionId) void noteAnswer({ questionId: item.questionId, kind: 'free_written', outcome: r.outcome });
    // Lo no evaluable se vuelve a preguntar sin contar a favor ni en contra.
    if (r.outcome === 'not_evaluable' || r.outcome === 'technical_error' || r.outcome === 'ambiguous') {
      setFeedback(r);
      return;
    }
    const voice =
      spoken.current && spoken.current.text === draft.trim() ? { confidence: spoken.current.confidence } : undefined;
    spoken.current = null;
    const rec: ItemResult = {
      itemId: item.id,
      part: item.part,
      category: item.category,
      outcome: r.outcome,
      ms: systemClock.now() - itemStart.current,
      hints,
      repeats,
      audioOnly: cfg.audioOnly,
      ...(voice ? { voice } : {}),
    };
    const all = [...resultsRef.current, rec];
    resultsRef.current = all;
    setResults(all);
    if (cfg.feedback === 'each') setFeedback(r);
    else advance(all);
  };

  const accepted = item
    ? item.concepts
        .slice(0, item.requiredCount)
        .map((c) => c.answers[0])
        .join(' / ')
    : '';
  const o = feedback?.outcome;
  const retry = !!o && !isPassing(o) && !countsAsAcademicError(o) && o !== 'incomplete';

  if (phase === 'pick') {
    return (
      <div className="stack">
        <h1>{t('screens.interview')}</h1>
        <p>{t('interview.intro')}</p>
        <p className="notice" role="note">
          {t('interview.fictional')}
        </p>
        <fieldset className="stack stack--tight">
          <legend>{t('interview.chooseMode')}</legend>
          {MODE_IDS.map((m) => (
            <label key={m} className="choice">
              <input
                type="radio"
                name="imode"
                checked={mode === m}
                onChange={() => setMode(m)}
                data-testid={`mode-${m}`}
              />
              <span>
                <strong>{t(`interview.mode.${m}.title`)}</strong>
                {MODES[m].official ? (
                  <span className="note"> · {t('interview.official')}</span>
                ) : (
                  <span className="note"> · {t('interview.training')}</span>
                )}
                <br />
                <span className="note">{t(`interview.mode.${m}.desc`)}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {cfg.timed && (
          <div className="stack stack--tight">
            <label htmlFor="int-min">{t('interview.minutes')}</label>
            <input
              id="int-min"
              className="input"
              type="number"
              min={2}
              max={60}
              value={minutes}
              onChange={(e) => setMinutes(Math.min(60, Math.max(2, Number(e.target.value) || 10)))}
            />
          </div>
        )}
        <label className="choice">
          <input type="checkbox" checked={study6520} onChange={(e) => setStudy6520(e.target.checked)} />
          <span>{t('interview.study6520')}</span>
        </label>
        <div className="field">
          <label htmlFor="int-exemption">{t('interview.exemption.label')}</label>
          <select
            id="int-exemption"
            className="input"
            value={exemption}
            onChange={(e) => setExemption(e.target.value as Exemption)}
            data-testid="interview-exemption"
          >
            {EXEMPTIONS.map((x) => (
              <option key={x} value={x}>
                {t(`interview.exemption.${x}`)}
              </option>
            ))}
          </select>
          {exemption !== 'none' && (
            <p className="muted" data-testid="interview-exemption-note">
              {t('interview.exemption.note')}
            </p>
          )}
        </div>
        <details className="card">
          <summary>{t('interview.disability.title')}</summary>
          <p data-testid="interview-disability">{t('interview.disability.body')}</p>
        </details>
        {problem && (
          <p className="notice" role="alert" data-testid="interview-problem">
            {t(`interview.problem.${problem}`)}
          </p>
        )}
        <button type="button" className="btn btn--primary" onClick={() => void begin()} data-testid="interview-start">
          {t('interview.start')}
        </button>
        {runs && runs.length > 0 && (
          <section className="stack" aria-labelledby="int-hist">
            <h2 id="int-hist">{t('history.recent')}</h2>
            <ul className="list" data-testid="int-history">
              {runs.map((r) => (
                <li key={r.id} className="card">
                  {t(`interview.mode.${r.ref}.title`, { defaultValue: r.ref })} ·{' '}
                  {t(r.data.official ? 'interview.official' : 'interview.training')} · {t('interview.dim.correct')}:{' '}
                  {String(r.data.correct)}, {t('interview.dim.incorrect')}: {String(r.data.incorrect)}
                </li>
              ))}
            </ul>
          </section>
        )}
        <Link className="btn btn--ghost" to="/practice">
          {t('practiceMode.back')}
        </Link>
      </div>
    );
  }

  if (phase === 'results' && summary && prep) {
    const dims: [string, string | number][] = [
      ['correct', summary.correct],
      ['incorrect', summary.incorrect],
      ['incomplete', summary.incomplete],
      ['omitted', summary.omitted],
      ['notEvaluable', summary.notEvaluable],
      [
        'listening',
        summary.listening ? `${summary.listening.correct}/${summary.listening.items}` : t('interview.noData'),
      ],
      [
        'speech',
        summary.speech
          ? t('interview.speechSummary', {
              count: summary.speech.items,
              ok: summary.speech.correct,
              conf: summary.speech.avgConfidence === null ? '—' : Math.round(summary.speech.avgConfidence * 100),
            })
          : t('interview.noData'),
      ],
      ['time', t('interview.seconds', { count: seconds(summary.durationMs) })],
    ];
    return (
      <div className="stack" data-testid="interview-results">
        <h1>{t('interview.resultsTitle')}</h1>
        <p className="note">
          {t(cfg.official ? 'interview.officialLabel' : 'interview.trainingLabel', { name: prep.versionName })}
        </p>
        {summary.practiceResult && (
          <section className="card stack center" role="status">
            <Eagle size={72} emotion={summary.practiceResult === 'met' ? 'proud' : 'motivating'} enter="pop" />
            <p className="speech" data-testid="practice-result">
              {t(`interview.practiceResult.${summary.practiceResult}`)}
            </p>
          </section>
        )}
        <p className="note">{t('interview.notAPrediction')}</p>
        <dl className="stats" data-testid="dims">
          {dims.map(([k, v]) => (
            <div key={k} className="stat">
              <dt>{t(`interview.dim.${k}`)}</dt>
              <dd data-testid={`dim-${k}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <h2>{t('interview.byCategory')}</h2>
        <ul className="list">
          {Object.entries(summary.byCategory).map(([c, v]) => (
            <li key={c} className="card">
              {t(`interview.cat.${c}`, { defaultValue: c })}: {v.correct}/{v.asked}
            </li>
          ))}
        </ul>
        <h2>{t('interview.weak')}</h2>
        <p>
          {summary.weak.length
            ? summary.weak.map((w) => t(`interview.cat.${w}`, { defaultValue: w })).join(', ')
            : t('interview.noWeak')}
        </p>
        <h2>{t('interview.recommendations')}</h2>
        <ul className="list">
          {summary.recommendations.length === 0 && <li className="muted">{t('interview.noRecs')}</li>}
          {summary.recommendations.map((r) => (
            <li key={r} className="card">
              <Link
                to={
                  r === 'listening'
                    ? '/practice/listening'
                    : r === 'conversation'
                      ? '/practice/conversation'
                      : r === 'review'
                        ? '/practice/review'
                        : r === 'errors'
                          ? '/practice/errors'
                          : '/practice'
                }
              >
                {t(`interview.rec.${r}`)}
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn--primary" onClick={() => setPhase('pick')}>
          {t('interview.again')}
        </button>
      </div>
    );
  }

  if (!item || !prep) return <p className="muted">{t('app.loading')}</p>;
  const q = item.questionId ? questions.find((x) => x.id === item.questionId) : undefined;
  const hideText = cfg.audioOnly && ttsSupported() && !showText;
  const translation = q?.translations?.[locale as 'es']?.text;
  return (
    <div className="stack">
      <h1>{t(`interview.part.${item.part}`)}</h1>
      <p className="note" aria-live="polite">
        {t('interview.progress', { n: idx + 1, total: prep.plan.length })}
        {left !== null && ` · ${t('interview.left', { count: seconds(left) })}`}
        {' · '}
        {t(cfg.official ? 'interview.official' : 'interview.training')}
      </p>
      <section className="card stack" aria-label={t('interview.officer')}>
        <div className="row">
          <Eagle size={48} emotion="teaching" />
          <div className="stack stack--tight">
            {item.passage && !hideText && (
              <p lang="en" data-testid="passage">
                <strong>{item.passage}</strong>
              </p>
            )}
            {item.dictation ? (
              <p>{t('interview.dictation')}</p>
            ) : (
              !hideText && (
                <p lang="en" className="speech" data-testid="prompt">
                  <strong>{item.prompt}</strong>
                </p>
              )
            )}
          </div>
        </div>
        <ListenButtons
          text={item.dictation ? item.prompt : item.passage ? `${item.passage} ${item.prompt}` : item.prompt}
        />
        {cfg.audioOnly && ttsSupported() && !showText && (
          <button type="button" className="btn btn--ghost btn--inline" onClick={() => setShowText(true)}>
            {t('interview.showText')}
          </button>
        )}
        {item.dictation && !ttsSupported() && (
          <p lang="en" className="note">
            {item.prompt}
          </p>
        )}
        {cfg.translation && translation && (
          <>
            <button
              type="button"
              className="btn btn--ghost btn--inline"
              onClick={() => setShowTr((v) => !v)}
              aria-expanded={showTr}
            >
              {t('conversation.translate')}
            </button>
            {showTr && <p className="note">{translation}</p>}
          </>
        )}
        {cfg.hints && !feedback && (
          <div className="row">
            <button
              type="button"
              className="btn btn--ghost btn--inline"
              onClick={() => setHints((h) => h + 1)}
              data-testid="hint"
            >
              {t('interview.hint')}
            </button>
            {hints > 0 && (
              <span className="note" data-testid="hint-text">
                {hintFor(accepted)}
              </span>
            )}
          </div>
        )}
      </section>
      {!item.dictation && !feedback && (
        <VoiceAnswer
          onHeard={(h) => {
            spoken.current = { text: h.transcript.trim(), confidence: h.confidence };
            setDraft(h.transcript.trim());
          }}
        />
      )}
      <form className="card stack" onSubmit={submit}>
        <label htmlFor="int-answer">{t('mock.answer')}</label>
        <input
          id="int-answer"
          className="input"
          lang="en"
          autoComplete="off"
          value={draft}
          disabled={!!feedback}
          onChange={(e) => setDraft(e.target.value)}
        />
        {!feedback && (
          <button type="submit" className="btn btn--primary" disabled={!draft.trim()} data-testid="int-submit">
            {t('mock.submit')}
          </button>
        )}
      </form>
      {feedback && (
        <div className="card stack" role="status" data-testid="int-feedback">
          <h2>{t(`lesson.outcomes.${o}`)}</h2>
          {o !== 'correct' && cfg.showAnswer && !retry && (
            <p>
              {t('mock.accepted')} <strong lang="en">{accepted}</strong>
            </p>
          )}
          {retry ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setFeedback(null);
                setDraft('');
                setRepeats((n) => n + 1);
              }}
            >
              {t('mock.retry')}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => advance(resultsRef.current)}
              data-testid="int-next"
            >
              {t('mock.next')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
