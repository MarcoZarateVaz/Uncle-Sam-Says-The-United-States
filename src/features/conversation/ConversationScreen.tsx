import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import scenariosJson from '../../engines/conversation/scenarios.data.json';
import {
  answer as step,
  newDialog,
  summarize,
  type DialogState,
  type Scenario,
} from '../../engines/conversation/dialog.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { useLocale } from '../../app/data.ts';
import { useLiveQuery } from 'dexie-react-hooks';
import { saveRun, lastRuns } from '../../services/history.ts';
import { RepeatAfter, VoiceAnswer } from '../voice/VoiceAnswer.tsx';
import { ListenButtons } from '../voice/VoiceControls.tsx';

const scenarios = scenariosJson as unknown as Scenario[];

type Note = { kind: 'retry'; left: number } | { kind: 'recovered'; model: string } | { kind: 'ok'; feedback?: string };

/**
 * Conversaciones (S39): un personaje original hace preguntas y la persona escucha, toca una opción o escribe.
 * Sin vidas, sin XP y sin nota: es práctica libre. Un fallo permite reintentar; el segundo muestra la respuesta modelo.
 * Pendiente: responder por voz, historial persistente y proveedor dinámico (ConversationProvider).
 */
export function ConversationScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [state, setState] = useState<DialogState | null>(null);
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState<Note | null>(null);
  const [showTr, setShowTr] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const lang = locale === 'es' ? 'es' : 'en';
  // Texto que vino del micrófono: si se envía sin cambios, la respuesta cuenta como dada hablando.
  const spoken = useRef('');
  const runs = useLiveQuery(() => lastRuns('conversation', 5), []);

  const start = (s: Scenario) => {
    saved.current = false;
    spoken.current = '';
    setScenario(s);
    setState(newDialog(s));
    setDraft('');
    setNote(null);
    setShowTr(false);
    setShowTip(false);
  };
  const node = scenario && state?.node ? scenario.nodes[state.node] : undefined;
  const summary = useMemo(() => (state ? summarize(state) : null), [state]);

  // Al terminar queda constancia en el historial (solo cifras, sin audio ni texto).
  const saved = useRef(false);
  useEffect(() => {
    if (!scenario || !state || state.node !== null || saved.current) return;
    saved.current = true;
    const s = summarize(state);
    void saveRun({
      kind: 'conversation',
      ref: scenario.id,
      data: { turns: s.turns, firstTry: s.firstTry, recovered: s.recovered, voice: s.voice },
    });
  }, [scenario, state]);

  const send = (text: string) => {
    if (!scenario || !state || !text.trim()) return;
    const voice = spoken.current !== '' && spoken.current === text.trim();
    spoken.current = '';
    const r = step(scenario, state, text, { voice });
    setState(r.state);
    setDraft('');
    setShowTr(false);
    setShowTip(false);
    setNote(
      r.kind === 'retry'
        ? { kind: 'retry', left: r.attemptsLeft }
        : r.kind === 'recovered'
          ? { kind: 'recovered', model: r.model }
          : { kind: 'ok', feedback: r.feedback },
    );
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  if (!scenario || !state) {
    return (
      <div className="stack">
        <h1>{t('screens.conversation')}</h1>
        <p>{t('conversation.body')}</p>
        <ul className="stack practice-list">
          {scenarios.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="card row card-link"
                onClick={() => start(s)}
                data-testid={`scenario-${s.id}`}
              >
                <span className="stack stack--tight">
                  <strong>{s.title[lang]}</strong>
                  <span className="note">{t('conversation.level', { level: s.level })}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {runs && runs.length > 0 && (
          <section className="stack" aria-labelledby="conv-hist">
            <h2 id="conv-hist">{t('history.recent')}</h2>
            <ul className="list" data-testid="conv-history">
              {runs.map((r) => (
                <li key={r.id} className="card">
                  {scenarios.find((x) => x.id === r.ref)?.title[lang] ?? r.ref} ·{' '}
                  {t('conversation.summary', { ok: Number(r.data.firstTry), total: Number(r.data.turns) })}
                  {Number(r.data.voice) > 0 && ` · ${t('conversation.byVoice', { count: Number(r.data.voice) })}`}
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

  if (!node) {
    return (
      <div className="stack" data-testid="conversation-done">
        <h1>{scenario.title[lang]}</h1>
        <section className="card stack center" role="status">
          <Eagle size={72} emotion={summary && summary.recovered === 0 ? 'proud' : 'motivating'} enter="pop" />
          <p className="speech">
            {t('conversation.summary', { ok: summary?.firstTry ?? 0, total: summary?.turns ?? 0 })}
          </p>
          <p className="note">{t('practiceMode.noPenalty')}</p>
        </section>
        <h2>{t('conversation.history')}</h2>
        <ol className="stack" data-testid="history">
          {state.history.map((h, i) => (
            <li key={i} className="card stack stack--tight">
              <span lang="en">
                <strong>{t('conversation.officer')}:</strong> {h.said}
              </span>
              <span lang="en">
                <strong>{t('conversation.you')}:</strong> {h.answer}
              </span>
              <span className="note">
                {t(h.result === 'accepted' ? 'conversation.accepted' : 'conversation.recoveredTurn')} ·{' '}
                {t(`conversation.skill.${h.skill}`)}
                {h.voice && ` · ${t('conversation.spoken')}`}
              </span>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary" onClick={() => start(scenario)}>
          {t('conversation.again')}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setScenario(null)}>
          {t('conversation.others')}
        </button>
      </div>
    );
  }

  const tip = node.tip?.[lang] ?? node.tip?.en;
  return (
    <div className="stack">
      <h1>{scenario.title[lang]}</h1>
      {note?.kind === 'ok' && (
        <p className="note" role="status" data-testid="note-ok">
          {t('conversation.good')}
        </p>
      )}
      {note?.kind === 'recovered' && (
        <p className="note" role="status" data-testid="note-recovered">
          {t('conversation.recovered')} <strong lang="en">{note.model}</strong>
        </p>
      )}
      <section className="card stack" aria-label={t('conversation.officer')}>
        <div className="row">
          <Eagle size={48} emotion="teaching" />
          <p lang="en" className="speech" data-testid="say">
            <strong>{node.say}</strong>
          </p>
        </div>
        <ListenButtons text={node.say} />
        <RepeatAfter key={node.id} target={node.say} />
        <div className="row">
          <button
            type="button"
            className="btn btn--ghost btn--inline"
            onClick={() => setShowTr((v) => !v)}
            aria-expanded={showTr}
          >
            {t('conversation.translate')}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--inline"
            onClick={() => setShowTip((v) => !v)}
            aria-expanded={showTip}
          >
            {t('conversation.explain')}
          </button>
        </div>
        {showTr && (
          <p className="note">{node.tr?.es && locale === 'es' ? node.tr.es : t('conversation.noTranslation')}</p>
        )}
        {showTip && tip && <p className="note">{tip}</p>}
      </section>
      {note?.kind === 'retry' && (
        <p className="note" role="status" data-testid="note-retry">
          {t('conversation.retry', { count: note.left })}
        </p>
      )}
      <form className="card stack" onSubmit={onSubmit}>
        <label htmlFor="conv-answer">{t('conversation.yourAnswer')}</label>
        <input
          id="conv-answer"
          className="input"
          lang="en"
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn btn--primary" disabled={!draft.trim()}>
          {t('conversation.send')}
        </button>
      </form>
      <VoiceAnswer
        onHeard={(h) => {
          spoken.current = h.transcript.trim();
          setDraft(h.transcript.trim());
        }}
      />
      <section className="stack stack--tight" aria-label={t('conversation.orTap')}>
        <p className="note">{t('conversation.orTap')}</p>
        <div className="row">
          {node.options.map((o) => (
            <button key={o} type="button" className="btn btn--ghost" lang="en" onClick={() => send(o)}>
              {o}
            </button>
          ))}
        </div>
      </section>
      <button type="button" className="btn btn--ghost" onClick={() => setScenario(null)}>
        {t('conversation.others')}
      </button>
    </div>
  );
}
