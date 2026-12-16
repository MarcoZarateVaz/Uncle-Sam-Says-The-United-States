import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  activateExamVersion,
  course,
  examVersionForFiledDate,
  flatLessons,
  government,
  questionById,
} from '../../content/index.ts';
import { ExamVersionPicker } from '../../components/ExamVersionPicker.tsx';
import { learningConfig } from '../../config/learning.ts';
import { generateExercises, type ExerciseInstance } from '../../engines/learning/exercises.ts';
import { createRandom } from '../../engines/random.ts';
import { AVATAR_IDS, DAILY_GOALS, saveLocation, saveProfile, requestPersistence } from '../../services/profile.ts';
import { resolveQuestion } from '../../services/questions.ts';
import { loc, useLocale } from '../../app/data.ts';
import { LanguageList } from '../../components/LanguageSwitcher.tsx';
import { Eagle } from '../../components/Eagle.tsx';
import { Avatar } from '../../components/Avatar.tsx';
import { DemoNotice } from '../../components/Notices.tsx';
import { IconBack } from '../../components/Icons.tsx';

const STEPS = ['welcome', 'goal', 'exam', 'state', 'about', 'avatar', 'diagnostic'] as const;

/** Bienvenida y perfil inicial (S08). Todo es opcional salvo el idioma; nada se envía fuera del dispositivo. */
export function Onboarding() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const locale = useLocale();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState(10);
  const [examChoice, setExamChoice] = useState<'date' | 'not_filed' | 'unknown'>('unknown');
  const [filed, setFiled] = useState('');
  const [manualVersion, setManualVersion] = useState<string | null>(null);
  const [stateId, setStateId] = useState('');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced' | ''>('');
  const [comfort, setComfort] = useState<'low' | 'medium' | 'high' | ''>('');
  const [interview, setInterview] = useState('');
  const [avatarId, setAvatarId] = useState<string>(AVATAR_IDS[0]);
  const [diagnostic, setDiagnostic] = useState<'choose' | 'running' | 'done'>('choose');
  const [placement, setPlacement] = useState(0);

  const exam = examChoice === 'date' ? examVersionForFiledDate(filed || null) : null;
  const chosenVersion = exam?.id ?? manualVersion;
  const total = STEPS.length - 1;

  async function finish(placementIndex: number) {
    await activateExamVersion(chosenVersion);
    await saveLocation({ stateId: stateId || null });
    await saveProfile({
      onboardingCompleted: true,
      dailyGoalMinutes: goal,
      examChoice,
      examFiledDate: examChoice === 'date' && filed ? filed : null,
      examVersionId: exam ? null : manualVersion,
      englishLevel: level || null,
      speakingComfort: comfort || null,
      interviewDate: interview || null,
      avatarId,
      placementIndex,
    });
    void requestPersistence();
    navigate('/learn', { replace: true });
  }

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(0, s - 1));
  const name = STEPS[step];

  return (
    <main id="main" className="onboarding main stack" tabIndex={-1}>
      {step > 0 && (
        <div className="row">
          <button type="button" className="icon-btn" onClick={back} aria-label={t('app.back')}>
            <IconBack />
          </button>
          <div
            className="steps"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={step}
            aria-label={t('onboarding.step', { n: step, total })}
          >
            {Array.from({ length: total }, (_, i) => (
              <span key={i} data-done={i < step ? 'true' : 'false'} />
            ))}
          </div>
        </div>
      )}

      {name === 'welcome' && (
        <section className="stack" aria-labelledby="ob-title">
          <div className="hero-eagle">
            <Eagle size={112} />
          </div>
          <h1 id="ob-title" className="display">
            {t('onboarding.welcomeTitle')}
          </h1>
          <p>{t('onboarding.welcomeBody')}</p>
          <h2 className="h3">{t('language.title')}</h2>
          <LanguageList />
          <button type="button" className="btn btn--primary btn--block" onClick={next}>
            {t('onboarding.start')}
          </button>
          <p className="note">{t('app.independent')}</p>
        </section>
      )}

      {name === 'goal' && (
        <fieldset className="stack">
          <legend>
            <h1>{t('onboarding.goalTitle')}</h1>
          </legend>
          <div className="choice-grid">
            {DAILY_GOALS.map((g) => (
              <label key={g.id} className="choice">
                <input type="radio" name="goal" checked={goal === g.minutes} onChange={() => setGoal(g.minutes)} />
                <span>{t(`onboarding.goalNames.${g.id}`)}</span>
                <span className="choice__mark">{t('onboarding.minutes', { count: g.minutes })}</span>
              </label>
            ))}
          </div>
          <button type="button" className="btn btn--primary btn--block" onClick={next}>
            {t('app.continue')}
          </button>
        </fieldset>
      )}

      {name === 'exam' && (
        <fieldset className="stack">
          <legend>
            <h1>{t('onboarding.examTitle')}</h1>
          </legend>
          <p>{t('onboarding.examBody')}</p>
          <div className="choice-grid">
            <label className="choice">
              <input type="radio" name="exam" checked={examChoice === 'date'} onChange={() => setExamChoice('date')} />
              <span>{t('onboarding.examFiled')}</span>
            </label>
            {examChoice === 'date' && (
              <div className="field">
                <label htmlFor="filed">{t('onboarding.examFiled')}</label>
                <input
                  id="filed"
                  className="input"
                  type="date"
                  value={filed}
                  onChange={(e) => setFiled(e.target.value)}
                />
                {exam && (
                  <p className="note" aria-live="polite">
                    {t('onboarding.examResult', { name: exam.name })}{' '}
                    {exam.validationStatus !== 'verified' && t('onboarding.examPending')}
                  </p>
                )}
              </div>
            )}
            <label className="choice">
              <input
                type="radio"
                name="exam"
                checked={examChoice === 'not_filed'}
                onChange={() => setExamChoice('not_filed')}
              />
              <span>{t('onboarding.examNotYet')}</span>
            </label>
            <label className="choice">
              <input
                type="radio"
                name="exam"
                checked={examChoice === 'unknown'}
                onChange={() => setExamChoice('unknown')}
              />
              <span>{t('onboarding.examUnknown')}</span>
            </label>
          </div>
          {!exam && <ExamVersionPicker value={manualVersion} onChange={setManualVersion} />}
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => void activateExamVersion(chosenVersion).then(next)}
          >
            {t('app.continue')}
          </button>
        </fieldset>
      )}

      {name === 'state' && (
        <section className="stack" aria-labelledby="ob-state">
          <h1 id="ob-state">{t('onboarding.stateTitle')}</h1>
          <p>{t('onboarding.stateBody')}</p>
          <div className="field">
            <label htmlFor="state">{t('myState.choose')}</label>
            <select id="state" className="select" value={stateId} onChange={(e) => setStateId(e.target.value)}>
              <option value="">{t('myState.none')}</option>
              {government.states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="btn btn--primary btn--block" onClick={next}>
            {t('app.continue')}
          </button>
          {!stateId && (
            <button type="button" className="btn btn--ghost" onClick={next}>
              {t('onboarding.stateSkip')}
            </button>
          )}
        </section>
      )}

      {name === 'about' && (
        <section className="stack" aria-labelledby="ob-about">
          <h1 id="ob-about">{t('onboarding.aboutTitle')}</h1>
          <div className="field">
            <label htmlFor="level">{t('onboarding.englishLevel')}</label>
            <select
              id="level"
              className="select"
              value={level}
              onChange={(e) => setLevel(e.target.value as typeof level)}
            >
              <option value="">—</option>
              {(['beginner', 'intermediate', 'advanced'] as const).map((l) => (
                <option key={l} value={l}>
                  {t(`onboarding.levels.${l}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="comfort">{t('onboarding.comfort')}</label>
            <select
              id="comfort"
              className="select"
              value={comfort}
              onChange={(e) => setComfort(e.target.value as typeof comfort)}
            >
              <option value="">—</option>
              {(['low', 'medium', 'high'] as const).map((l) => (
                <option key={l} value={l}>
                  {t(`onboarding.comfortLevels.${l}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="interview">{t('onboarding.interviewDate')}</label>
            <input
              id="interview"
              className="input"
              type="date"
              value={interview}
              onChange={(e) => setInterview(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn--primary btn--block" onClick={next}>
            {t('app.continue')}
          </button>
        </section>
      )}

      {name === 'avatar' && (
        <fieldset className="stack">
          <legend>
            <h1>{t('onboarding.avatarTitle')}</h1>
          </legend>
          <p>{t('onboarding.avatarBody')}</p>
          <div className="avatar-grid">
            {AVATAR_IDS.map((id, i) => (
              <label key={id} className="avatar-option">
                <input
                  type="radio"
                  name="avatar"
                  checked={avatarId === id}
                  onChange={() => setAvatarId(id)}
                  aria-label={t('avatar.choose', { n: i + 1 })}
                />
                <Avatar id={id} size={72} />
              </label>
            ))}
          </div>
          <button type="button" className="btn btn--primary btn--block" onClick={next}>
            {t('app.continue')}
          </button>
        </fieldset>
      )}

      {name === 'diagnostic' && diagnostic === 'choose' && (
        <section className="stack" aria-labelledby="ob-diag">
          <h1 id="ob-diag">{t('onboarding.diagnosticTitle')}</h1>
          <p>{t('onboarding.diagnosticBody')}</p>
          <button type="button" className="btn btn--primary btn--block" onClick={() => void finish(0)}>
            {t('onboarding.diagnosticSkip')}
          </button>
          <button type="button" className="btn btn--block" onClick={() => setDiagnostic('running')}>
            {t('onboarding.diagnosticTake')}
          </button>
          <DemoNotice />
        </section>
      )}

      {name === 'diagnostic' && diagnostic === 'running' && (
        <Diagnostic
          stateId={stateId || null}
          onDone={(idx) => {
            setPlacement(idx);
            setDiagnostic('done');
          }}
        />
      )}

      {name === 'diagnostic' && diagnostic === 'done' && (
        <section className="stack" aria-labelledby="ob-diag-done">
          <Eagle size={80} />
          <h1 id="ob-diag-done">
            {t('onboarding.diagnosticResult', {
              title: flatLessons[placement] ? loc(flatLessons[placement].lesson.title, locale) : '',
            })}
          </h1>
          <p>{t('onboarding.diagnosticChange')}</p>
          <button type="button" className="btn btn--primary btn--block" onClick={() => void finish(placement)}>
            {t('onboarding.finish')}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => void finish(0)}>
            {t('onboarding.diagnosticSkip')}
          </button>
        </section>
      )}
    </main>
  );
}

/** Prueba corta: una pregunta por sección. El primer fallo marca dónde empezar (S08). */
function Diagnostic({ stateId, onDone }: { stateId: string | null; onDone: (placementIndex: number) => void }) {
  const { t } = useTranslation();
  const items = useMemo(() => {
    const rnd = createRandom('diagnostic');
    return course.sections
      .map((s) => {
        const first = flatLessons.find((l) => l.sectionId === s.id);
        const q = first?.lesson.questionIds.map((id) => questionById.get(id)).find((x) => x && !x.dynamicAnswer);
        if (!first || !q) return null;
        const [ex] = generateExercises(
          {
            questions: [resolveQuestion(q, { stateId })],
            kinds: ['multiple_choice'],
            count: 1,
            attemptId: `diag-${s.id}`,
            multipleChoiceOptions: learningConfig.multipleChoiceOptions,
            wordOrderMaxWords: learningConfig.wordOrderMaxWords,
          },
          rnd,
        );
        return ex ? { index: first.index, ex } : null;
      })
      .filter((x): x is { index: number; ex: ExerciseInstance } => x !== null);
  }, [stateId]);
  const [i, setI] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const item = items[i];
  if (!item || item.ex.kind !== 'multiple_choice') {
    return null;
  }
  const ex = item.ex;
  const answer = () => {
    const ok = !!ex.options.find((o) => o.id === selected)?.conceptId;
    if (!ok) return onDone(item.index);
    if (i + 1 >= items.length) return onDone(items.at(-1)?.index ?? 0);
    setSelected(null);
    setI(i + 1);
  };
  return (
    <section className="stack" aria-labelledby="diag-q">
      <p className="note">{t('lesson.progress', { n: i + 1, total: items.length })}</p>
      <h1 id="diag-q" className="prompt" lang="en">
        {ex.prompt}
      </h1>
      <div className="choice-grid" role="radiogroup" aria-labelledby="diag-q">
        {ex.options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            className="choice"
            lang="en"
            aria-checked={selected === o.id}
            onClick={() => setSelected(o.id)}
          >
            {o.text}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn--primary btn--block" disabled={!selected} onClick={answer}>
        {t('lesson.check')}
      </button>
    </section>
  );
}
