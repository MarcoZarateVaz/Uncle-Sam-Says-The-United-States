import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { useLocale } from '../../app/data.ts';
import { Radio } from '../../components/Radio.tsx';
import {
  COMMENT_MAX,
  EXERCISE_CATEGORIES,
  GENERAL_CATEGORIES,
  STATUSES,
  type ReportFilter,
  type ReportKind,
  type ReportRecord,
  type ReportStatus,
} from '../../engines/reports/reports.ts';
import {
  createDraft,
  csvFileName,
  deleteReport,
  exportReportsCsv,
  listReports,
  submitReport,
  technicalInfo,
} from '../../services/reports.ts';
import { systemClock } from '../../services/clock.ts';
import { REPORTS_ENDPOINT } from '../../config/reports.ts';
import { syncPending } from '../../services/reportSync.ts';

/** Datos del ejercicio que llegan desde la retroalimentación de la lección (nunca audio). */
export interface ExerciseReportState {
  exerciseId?: string;
  questionId?: string;
  question?: string;
  userAnswer?: string;
  transcript?: string;
  accepted?: string;
  outcome?: string;
}

type Step = 'form' | 'review' | 'saved';

/** Formulario común de reporte: elegir, revisar exactamente lo que se guardará y confirmar (S45-R02). */
function ReportForm({ kind }: { kind: ReportKind }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const location = useLocation();
  const [params] = useSearchParams();
  const ctx = (kind === 'exercise' ? (location.state as ExerciseReportState | null) : null) ?? {};
  const questionId = ctx.questionId ?? params.get('q') ?? undefined;
  const cats = kind === 'general' ? GENERAL_CATEGORIES : EXERCISE_CATEGORIES;
  const [category, setCategory] = useState<string>(cats[0] ?? 'other');
  const [comment, setComment] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [failed, setFailed] = useState(false);

  const preview: [string, string][] = [
    [t('reports.f.category'), t(`reports.cat.${kind}.${category}`)],
    ...(kind === 'exercise'
      ? ([
          [t('reports.f.question'), ctx.question ?? questionId ?? '—'],
          [t('reports.f.answer'), ctx.userAnswer ?? '—'],
          [t('reports.f.accepted'), ctx.accepted ?? '—'],
          [
            t('reports.f.outcome'),
            ctx.outcome ? t(`lesson.outcomes.${ctx.outcome}`, { defaultValue: ctx.outcome }) : '—',
          ],
        ] as [string, string][])
      : []),
    [t('reports.f.language'), locale],
    [t('reports.f.technical'), technicalInfo() || '—'],
    [t('reports.f.comment'), comment.trim() || '—'],
  ];

  const save = async () => {
    const r = await createDraft({
      kind,
      category,
      language: locale,
      comment,
      exerciseId: ctx.exerciseId,
      questionId,
      question: ctx.question,
      userAnswer: ctx.userAnswer,
      transcript: ctx.transcript,
      acceptedAnswers: ctx.accepted ? [ctx.accepted] : [],
      outcome: ctx.outcome,
    });
    if (r && (await submitReport(r.id))) {
      setStep('saved');
      // El envío es opcional y en segundo plano: si falla, el reporte sigue pendiente y se reintenta.
      if (REPORTS_ENDPOINT) void syncPending();
    } else setFailed(true);
  };

  if (step === 'saved')
    return (
      <div className="stack">
        <h1>{t('reports.savedTitle')}</h1>
        <p role="status" data-testid="report-saved">
          {t(REPORTS_ENDPOINT ? 'reports.savedBodySync' : 'reports.savedBody')}
        </p>
        <Link className="btn btn--primary btn--block" to="/reports">
          {t('screens.reports')}
        </Link>
        <Link className="btn btn--ghost btn--block" to="/learn">
          {t('coming.backToPath')}
        </Link>
      </div>
    );

  if (step === 'review')
    return (
      <div className="stack">
        <h1>{t('reports.reviewTitle')}</h1>
        <p>{t('reports.reviewBody')}</p>
        <dl className="card stack" data-testid="report-preview">
          {preview.map(([k, v]) => (
            <div key={k}>
              <dt className="note">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="note">{t('reports.noAudio')}</p>
        {failed && (
          <p className="notice" role="alert">
            {t('reports.saveFailed')}
          </p>
        )}
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={() => void save()}
          data-testid="report-confirm"
        >
          {t('reports.confirm')}
        </button>
        <button type="button" className="btn btn--ghost btn--block" onClick={() => setStep('form')}>
          {t('reports.edit')}
        </button>
      </div>
    );

  return (
    <div className="stack">
      <h1>{t(kind === 'general' ? 'screens.report' : 'lesson.report')}</h1>
      <p>{t(kind === 'general' ? 'reports.introGeneral' : 'reports.introExercise')}</p>
      {kind === 'exercise' && ctx.question && (
        <p className="card" lang="en">
          {ctx.question}
        </p>
      )}
      <Radio
        legend={t('reports.f.category')}
        name="report-category"
        value={category}
        options={cats.map((c) => ({ value: c, label: t(`reports.cat.${kind}.${c}`) }))}
        onChange={setCategory}
      />
      <div className="field">
        <label htmlFor="report-comment">{t('reports.f.comment')}</label>
        <textarea
          id="report-comment"
          className="input"
          rows={4}
          maxLength={COMMENT_MAX}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby="report-comment-help"
        />
        <p id="report-comment-help" className="note">
          {t('reports.commentHelp')}
        </p>
      </div>
      <button
        type="button"
        className="btn btn--primary btn--block"
        onClick={() => setStep('review')}
        data-testid="report-review"
      >
        {t('reports.review')}
      </button>
    </div>
  );
}

export const ReportScreen = () => <ReportForm kind="general" />;
export const ExerciseReportScreen = () => <ReportForm kind="exercise" />;

const ALL = '';

/** Historial de reportes del dispositivo con filtros y exportación CSV (S45-R04, S45-R05). */
export function ReportsScreen() {
  const { t } = useTranslation();
  const [kind, setKind] = useState<'' | ReportKind>(ALL);
  const [status, setStatus] = useState<'' | ReportStatus>(ALL);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const filter: ReportFilter = {
    ...(kind && { kind }),
    ...(status && { status }),
    ...(from && { from }),
    ...(to && { to }),
  };
  const rows = useLiveQuery(() => listReports(filter), [kind, status, from, to]);
  const all = useLiveQuery(() => listReports(), []);

  const [synced, setSynced] = useState<string | null>(null);
  const sync = async () => {
    const r = await syncPending();
    setSynced(t('reports.syncResult', { ok: r.confirmed, retry: r.retry }));
  };
  const download = async () => {
    const blob = await exportReportsCsv(filter);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvFileName(systemClock.now());
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stack">
      <h1>{t('screens.reports')}</h1>
      <p>{t('reports.historyBody')}</p>
      <div className="row">
        <Link to="/report" className="btn btn--ghost btn--inline">
          {t('screens.report')}
        </Link>
      </div>
      {all && all.length === 0 ? (
        <p className="muted" data-testid="reports-empty">
          {t('reports.empty')}
        </p>
      ) : (
        <>
          <div className="stack">
            <div className="field">
              <label htmlFor="rf-kind">{t('reports.f.kind')}</label>
              <select
                id="rf-kind"
                className="input"
                value={kind}
                onChange={(e) => setKind(e.target.value as '' | ReportKind)}
              >
                <option value={ALL}>{t('reports.all')}</option>
                <option value="general">{t('reports.kind.general')}</option>
                <option value="exercise">{t('reports.kind.exercise')}</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="rf-status">{t('reports.f.status')}</label>
              <select
                id="rf-status"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value as '' | ReportStatus)}
              >
                <option value={ALL}>{t('reports.all')}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`reports.status.${s}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="rf-from">{t('reports.f.from')}</label>
              <input
                id="rf-from"
                className="input"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rf-to">{t('reports.f.to')}</label>
              <input id="rf-to" className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </div>
          <ul className="list" data-testid="reports-list">
            {(rows ?? []).map((r) => (
              <ReportRow key={r.id} r={r} />
            ))}
          </ul>
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => void download()}
            disabled={!rows || rows.length === 0}
            data-testid="reports-csv"
          >
            {t('reports.exportCsv')}
          </button>
          <p className="note">{t('reports.csvNote')}</p>
          {REPORTS_ENDPOINT ? (
            <>
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={() => void sync()}
                data-testid="reports-sync"
              >
                {t('reports.syncNow')}
              </button>
              {synced && (
                <p role="status" className="note">
                  {synced}
                </p>
              )}
            </>
          ) : (
            <p className="note" data-testid="reports-no-endpoint">
              {t('reports.notConfigured')}
            </p>
          )}
        </>
      )}
      <p className="note">{t('reports.localOnly')}</p>
    </div>
  );
}

function ReportRow({ r }: { r: ReportRecord }) {
  const { t } = useTranslation();
  return (
    <li className="stack" data-testid="report-row">
      <p>
        <strong>{t(`reports.cat.${r.kind}.${r.category}`)}</strong>{' '}
        <span className="badge" data-testid="report-status">
          {t(`reports.status.${r.status}`)}
        </span>
      </p>
      <p className="note">{new Date(r.createdAt).toLocaleString()}</p>
      {r.comment && <p>{r.comment}</p>}
      {r.lastError && r.status !== 'confirmed' && (
        <p className="note">{t('reports.lastError', { error: r.lastError })}</p>
      )}
      <button type="button" className="btn btn--ghost btn--inline" onClick={() => void deleteReport(r.id)}>
        {t('reports.delete')}
      </button>
    </li>
  );
}

/** Ayuda general (S45-R03): dónde reportar, qué se guarda y accesos a los ajustes relacionados. */
export function HelpScreen() {
  const { t } = useTranslation();
  const links: [string, string][] = [
    ['/report', t('screens.report')],
    ['/reports', t('screens.reports')],
    ['/install', t('settings.installTitle')],
    ['/settings/voice', t('screens.voice')],
    ['/settings/data', t('settings.dataTitle')],
    ['/sources', t('settings.sourcesTitle')],
  ];
  return (
    <div className="stack">
      <h1>{t('screens.help')}</h1>
      <p>{t('reports.helpBody')}</p>
      <ul className="list">
        {links.map(([to, label]) => (
          <li key={to}>
            <Link to={to}>{label}</Link>
          </li>
        ))}
      </ul>
      <p className="note">{t('app.independent')}</p>
    </div>
  );
}
