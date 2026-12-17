import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import { questions } from '../../content/index.ts';
import { db, type VocabularyEntry } from '../../database/db.ts';
import type { VocabSkill } from '../../engines/learning/vocabulary.ts';
import { normalizeWord } from '../../engines/speech/align.ts';
import { loc, useAdaptive, useLocale, useLocationProfile, usePreferences } from '../../app/data.ts';
import { DURATIONS, questionsFor } from '../../services/adaptive.ts';
import { todayLocal, systemClock } from '../../services/clock.ts';
import { recordWords, saveWord, speakingResults, toggleFlag } from '../../services/vocabulary.ts';
import { detectCapabilities, speak, stopAllVoice, type VoiceCapabilities } from '../../services/voice.ts';
import { savePreferences } from '../../services/profile.ts';
import { useMic } from '../voice/useMic.ts';
import { KaraokeWords, ListenButtons, MicPanel, useAlignment } from '../voice/VoiceControls.tsx';
import { Radio } from '../../components/Radio.tsx';
import { IconBook, IconMic, IconRepeat, IconSpeaker, IconStar } from '../../components/Icons.tsx';

/** Frases de práctica: las preguntas sin respuesta dinámica (no dependen del perfil). */
const phrases = () => questions.filter((q) => !q.dynamicAnswer);

/**
 * Centro de práctica (S42): modos de práctica libre (S22-R05, S32-R02) sin vidas, sin nota y sin tocar el progreso de
 * las lecciones. La duración elegida (2, 5, 10 o 15 min) fija cuántas preguntas tendrá la sesión (S42-R03).
 */
export function PracticeHub() {
  const { t } = useTranslation();
  const location = useLocationProfile();
  const snap = useAdaptive(location === undefined ? undefined : (location?.stateId ?? null));
  const [minutes, setMinutes] = useState<number>(5);
  const n = questionsFor(minutes);
  const withN = (to: string) => `${to}${to.includes('?') ? '&' : '?'}n=${n}`;
  const rec = snap?.recommendations[0];
  const groups: {
    id: string;
    items: { to: string; title: string; desc: string; Icon: typeof IconBook; sized?: boolean }[];
  }[] = [
    {
      id: 'questions',
      items: [
        {
          to: '/practice/review',
          title: t('screens.review'),
          desc: t('practice.desc.review'),
          Icon: IconRepeat,
          sized: true,
        },
        {
          to: '/practice/due',
          title: t('practiceCenter.due.title'),
          desc: t('practiceCenter.due.desc'),
          Icon: IconRepeat,
          sized: true,
        },
        {
          to: '/practice/errors',
          title: t('practiceMode.errors.title'),
          desc: t('practice.desc.errors'),
          Icon: IconRepeat,
          sized: true,
        },
        {
          to: '/practice/new',
          title: t('practiceCenter.new.title'),
          desc: t('practiceCenter.new.desc'),
          Icon: IconBook,
          sized: true,
        },
        {
          to: '/practice/quick',
          title: t('practiceCenter.quick.title'),
          desc: t('practiceCenter.quick.desc'),
          Icon: IconStar,
          sized: true,
        },
        {
          to: '/practice/random',
          title: t('practiceCenter.random.title'),
          desc: t('practiceCenter.random.desc'),
          Icon: IconStar,
          sized: true,
        },
        {
          to: '/practice/topic',
          title: t('practiceCenter.topic.title'),
          desc: t('practiceCenter.topic.desc'),
          Icon: IconBook,
          sized: true,
        },
        {
          to: '/practice/question',
          title: t('screens.individual'),
          desc: t('practice.desc.individual'),
          Icon: IconBook,
        },
        { to: '/my-state', title: t('profile.myState'), desc: t('practiceCenter.myState.desc'), Icon: IconBook },
      ],
    },
    {
      id: 'skills',
      items: [
        {
          to: '/practice/pronunciation',
          title: t('screens.pronunciation'),
          desc: t('practice.desc.pronunciation'),
          Icon: IconMic,
        },
        { to: '/practice/words', title: t('screens.words'), desc: t('practice.desc.words'), Icon: IconMic },
        {
          to: '/practice/listening',
          title: t('screens.listening'),
          desc: t('practice.desc.listening'),
          Icon: IconSpeaker,
        },
        {
          to: '/practice/dictionary',
          title: t('screens.dictionary'),
          desc: t('practice.desc.dictionary'),
          Icon: IconBook,
        },
        {
          to: '/practice/writing',
          title: t('practiceCenter.writing.title'),
          desc: t('practiceCenter.writing.desc'),
          Icon: IconBook,
          sized: true,
        },
        {
          to: '/practice/conversation',
          title: t('screens.conversation'),
          desc: t('practiceCenter.conversation.desc'),
          Icon: IconSpeaker,
        },
      ],
    },
    {
      id: 'progress',
      items: [
        { to: '/interview', title: t('screens.interview'), desc: t('practiceCenter.interview.desc'), Icon: IconMic },
        { to: '/practice/mock', title: t('screens.mock'), desc: t('practice.desc.mock'), Icon: IconStar },
        { to: '/stats', title: t('screens.stats'), desc: t('practice.desc.stats'), Icon: IconStar },
      ],
    },
  ];
  return (
    <div className="stack">
      <h1>{t('nav.practice')}</h1>
      <p className="note">{t('practice.free')}</p>
      <section className="card stack" aria-labelledby="daily-h" data-testid="daily">
        <h2 id="daily-h">{t('practiceCenter.daily')}</h2>
        <p>{rec ? t(`stats.rule.${rec.rule}`, rec.params) : t('practiceCenter.dailyDefault')}</p>
      </section>
      <fieldset className="stack stack--tight">
        <legend>{t('practiceCenter.duration')}</legend>
        <div className="row" role="radiogroup" aria-label={t('practiceCenter.duration')}>
          {DURATIONS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={minutes === m}
              className={`btn ${minutes === m ? 'btn--primary' : 'btn--ghost'}`}
              onClick={() => setMinutes(m)}
              data-testid={`duration-${m}`}
            >
              {t('practiceCenter.minutes', { count: m })}
            </button>
          ))}
        </div>
        <p className="note" data-testid="duration-note">
          {t('practiceCenter.durationNote', { count: n })}
        </p>
      </fieldset>
      {groups.map((g) => (
        <section key={g.id} className="stack" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`}>{t(`practiceCenter.group.${g.id}`)}</h2>
          <ul className="stack practice-list">
            {g.items.map(({ to, title, desc, Icon, sized }) => (
              <li key={to}>
                <Link to={sized ? withN(to) : to} className="card row card-link">
                  <span className="quest__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="stack stack--tight">
                    <strong>{title}</strong>
                    <span className="note">{desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/**
 * Pronunciación (SC15, escuchar y repetir) y seguimiento de palabras (SC17, leer en voz alta):
 * karaoke con alineación, palabras para practicar y guardado en el vocabulario.
 */
export function PronunciationScreen({ mode }: { mode: 'repeat' | 'read' }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const prefs = usePreferences();
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const list = phrases();
  const q = list[index % list.length];
  const mic = useMic();
  const target = q?.text ?? '';
  const alignment = useAlignment(target, mic.heard);
  const { state, heard } = mic;
  useEffect(() => () => stopAllVoice(), []);
  useEffect(() => {
    // Solo el resultado final cuenta para el vocabulario oral; los parciales nunca son definitivos (S22-R04).
    if (state !== 'result' || !heard?.final || !alignment || !q) return;
    const now = systemClock.now();
    void db.transaction('rw', db.vocabulary, () =>
      recordWords(speakingResults(alignment), { questionId: q.id, now, today: todayLocal() }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, heard]);
  if (!q) return null;
  const next = () => {
    mic.reset();
    setTyped(false);
    setIndex((i) => i + 1);
  };
  const save = (w: string) => {
    // Se marca como guardada solo cuando la escritura terminó.
    void saveWord(w, q.id, systemClock.now(), todayLocal(), { difficult: true }).then(() =>
      setSaved((s) => [...new Set([...s, normalizeWord(w)])]),
    );
  };
  return (
    <div className="stack">
      <h1>{t(mode === 'repeat' ? 'screens.pronunciation' : 'screens.words')}</h1>
      <p className="note">{t(mode === 'repeat' ? 'practice.repeatHelp' : 'practice.readHelp')}</p>
      <section className="card stack" aria-labelledby="phrase-h">
        <h2 id="phrase-h" className="visually-hidden">
          {t('practice.phrase')}
        </h2>
        {mode === 'repeat' && <ListenButtons text={target} />}
        <KaraokeWords alignment={alignment} target={target} onWord={(w) => void speak(w, { prefs, slow: true })} />
        <p className="translation">{q.translations[locale as 'es']?.text ?? ''}</p>
        <p className="note">{t('practice.tapWord')}</p>
      </section>
      <MicPanel
        mic={mic}
        alternative={typed ? t('practice.hideText') : t('practice.noVoice')}
        onAlternative={() => setTyped(!typed)}
      >
        {alignment?.final && (
          <p className="note" data-testid="transcription-score">
            {t('practice.score', { matched: alignment.matched, total: alignment.total })}
          </p>
        )}
      </MicPanel>
      {typed && <p className="note">{t('practice.noVoiceHelp')}</p>}
      {alignment?.final && alignment.practice.length > 0 && (
        <section className="stack" aria-labelledby="practice-words">
          <h2 id="practice-words">{t('practice.toPractice')}</h2>
          <ul className="row practice-words">
            {alignment.practice.map((w) => (
              <li key={w} className="row">
                <button
                  type="button"
                  className="btn btn--ghost btn--inline"
                  onClick={() => void speak(w, { prefs, slow: true })}
                >
                  <IconSpeaker size={18} />
                  <span lang="en">{w}</span>
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--inline"
                  onClick={() => save(w)}
                  disabled={saved.includes(w)}
                >
                  {saved.includes(w) ? t('practice.saved') : t('practice.save')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="note">{t('practice.honest')}</p>
      <button type="button" className="btn btn--primary btn--block" onClick={next}>
        {t('practice.next')}
      </button>
    </div>
  );
}

/** Comprensión auditiva (SC16): escuchar preguntas y respuestas con el texto a mano. */
export function ListeningScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => () => stopAllVoice(), []);
  return (
    <div className="stack">
      <h1>{t('screens.listening')}</h1>
      <p className="note">{t('practice.listenHelp')}</p>
      <ul className="stack practice-list">
        {phrases().map((q) => (
          <li key={q.id} className="card stack stack--tight">
            <ListenButtons text={q.text} label={t('practice.listenQuestion')} />
            <ListenButtons text={q.concepts[0]?.official ?? ''} label={t('practice.listenAnswer')} />
            <button
              type="button"
              className="btn btn--ghost btn--inline"
              aria-expanded={open === q.id}
              onClick={() => setOpen(open === q.id ? null : q.id)}
            >
              {open === q.id ? t('voice.hideText') : t('voice.showText')}
            </button>
            {open === q.id && (
              <div className="stack stack--tight">
                <p lang="en">
                  <strong>{q.text}</strong> {q.concepts[0]?.official}
                </p>
                <p className="translation">
                  {loc(
                    {
                      en: q.text,
                      ...Object.fromEntries(Object.entries(q.translations).map(([k, v]) => [k, v.text])),
                    } as never,
                    locale,
                  )}
                </p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

type Filter = 'all' | 'favorite' | 'difficult' | 'mastered' | 'pending';
const SKILLS: VocabSkill[] = ['meaning', 'listening', 'writing', 'speaking'];

/** Diccionario personal (SC23, S25-R03): buscar, filtrar, escuchar, marcar y ver el historial. */
export function DictionaryScreen({ preset = 'all' }: { preset?: Filter }) {
  const { t, i18n } = useTranslation();
  const locale = useLocale();
  const prefs = usePreferences();
  const words = useLiveQuery(() => db.vocabulary.orderBy('id').toArray(), []);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>(preset);
  const [category, setCategory] = useState('all');
  const categories = useMemo(() => [...new Set((words ?? []).map((w) => w.category))].sort(), [words]);
  if (!words) return <p className="muted">{t('app.loading')}</p>;
  const today = todayLocal();
  const shown = words.filter((w) => {
    if (query && !w.word.includes(normalizeWord(query))) return false;
    if (category !== 'all' && w.category !== category) return false;
    if (filter === 'favorite') return w.favorite;
    if (filter === 'difficult') return w.difficult || w.state === 'needs_practice';
    if (filter === 'mastered') return w.state === 'mastered';
    if (filter === 'pending') return w.state !== 'mastered' && w.nextReviewOn <= today;
    return true;
  });
  // Fecha local AAAA-MM-DD mostrada en el idioma de la persona.
  const day = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(
      new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1),
    );
  };
  const date = (ms: number | null) =>
    ms ? new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(ms) : t('dict.never');
  return (
    <div className="stack">
      <h1>{t('screens.dictionary')}</h1>
      <div className="field">
        <label htmlFor="dict-q">{t('dict.search')}</label>
        <input
          id="dict-q"
          className="input"
          type="search"
          lang="en"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="row dict-filters">
        <div className="field">
          <label htmlFor="dict-f">{t('dict.filter')}</label>
          <select id="dict-f" className="select" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            {(['all', 'pending', 'difficult', 'favorite', 'mastered'] as const).map((f) => (
              <option key={f} value={f}>
                {t(`dict.filters.${f}`)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="dict-c">{t('dict.category')}</label>
          <select id="dict-c" className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">{t('dict.filters.all')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {t(`dict.categories.${c}`, { defaultValue: c })}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="note" role="status">
        {t('dict.count', { count: shown.length })}
      </p>
      {words.length === 0 && <p className="empty">{t('dict.empty')}</p>}
      <ul className="stack practice-list">
        {shown.map((w) => (
          <WordCard
            key={w.id}
            w={w}
            locale={locale}
            date={date}
            day={day}
            onSpeak={() => void speak(w.word, { prefs, slow: true })}
          />
        ))}
      </ul>
      <p className="note">{t('dict.noTranslation')}</p>
    </div>
  );
}

function WordCard({
  w,
  locale,
  date,
  day,
  onSpeak,
}: {
  w: VocabularyEntry;
  locale: string;
  date: (ms: number | null) => string;
  day: (iso: string) => string;
  onSpeak: () => void;
}) {
  const { t } = useTranslation();
  const example = w.examples.map((id) => questions.find((q) => q.id === id)).find(Boolean);
  return (
    <li className="card stack stack--tight word" data-state={w.state} data-testid={`word-${w.id}`}>
      <div className="row word__head">
        <h2 className="word__title" lang="en">
          {w.word}
        </h2>
        <span className="badge" data-state={w.state}>
          {t(`dict.states.${w.state}`)}
        </span>
      </div>
      <div className="row">
        <button type="button" className="btn btn--ghost btn--inline" onClick={onSpeak}>
          <IconSpeaker size={18} />
          {t('voice.listen')}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--inline"
          aria-pressed={w.favorite}
          onClick={() => void toggleFlag(w.id, 'favorite')}
        >
          <IconStar size={18} />
          {t('dict.favorite')}
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--inline"
          aria-pressed={w.difficult}
          onClick={() => void toggleFlag(w.id, 'difficult')}
        >
          {t('dict.difficult')}
        </button>
      </div>
      {example && (
        <p className="note">
          {t('dict.example')} <span lang="en">{example.text}</span>
          {locale !== 'en' && example.translations[locale as 'es']?.text && (
            <> ({example.translations[locale as 'es']?.text})</>
          )}
        </p>
      )}
      <dl className="word__skills">
        {SKILLS.map((s) => (
          <div key={s}>
            <dt>{t(`dict.skills.${s}`)}</dt>
            <dd>{t('dict.skillStat', { correct: w.skills[s].correct, errors: w.skills[s].errors })}</dd>
          </div>
        ))}
      </dl>
      <p className="note">
        {t('dict.history', { seen: w.seen, correct: w.correct, errors: w.errors })}{' '}
        {t('dict.last', { date: date(w.lastPracticedAt) })}{' '}
        {w.state !== 'mastered' && t('dict.review', { date: day(w.nextReviewOn) })}
      </p>
    </li>
  );
}

/** Voz (SC40): voz, velocidad, ejercicios con micrófono y diagnóstico real del dispositivo (S24-R02, R03). */
export function VoiceSettingsScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const prefs = usePreferences();
  const [caps, setCaps] = useState<VoiceCapabilities | null>(null);
  useEffect(() => {
    void detectCapabilities(1500).then(setCaps);
    return () => stopAllVoice();
  }, []);
  const set = (patch: Parameters<typeof savePreferences>[0]) => void savePreferences(patch, locale);
  const rate = prefs?.ttsRate ?? 1;
  const yes = (b: boolean) => (b ? t('voice.diag.yes') : t('voice.diag.no'));
  return (
    <div className="stack">
      <h1>{t('screens.voice')}</h1>
      <section className="stack" aria-labelledby="tts-h">
        <h2 id="tts-h">{t('voice.settings.tts')}</h2>
        {caps && caps.englishVoices.length > 0 ? (
          <div className="field">
            <label htmlFor="voice-sel">{t('voice.settings.voice')}</label>
            <select
              id="voice-sel"
              className="select"
              value={prefs?.ttsVoiceUri ?? ''}
              onChange={(e) => set({ ttsVoiceUri: e.target.value || null })}
            >
              <option value="">{t('voice.settings.auto')}</option>
              {caps.englishVoices.map((v) => (
                <option key={v.uri} value={v.uri}>
                  {v.name} ({v.lang}
                  {v.local ? '' : `, ${t('voice.settings.online')}`})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="note">{t('voice.noTts')}</p>
        )}
        <div className="field">
          <label htmlFor="rate">{t('voice.settings.rate', { rate: rate.toFixed(1) })}</label>
          <input
            id="rate"
            type="range"
            min={0.5}
            max={1.5}
            step={0.1}
            value={rate}
            onChange={(e) => set({ ttsRate: Number(e.target.value) })}
          />
        </div>
        <ListenButtons text="What is the capital of the United States?" />
      </section>
      <section className="stack" aria-labelledby="asr-h">
        <h2 id="asr-h">{t('voice.settings.asr')}</h2>
        <Radio
          legend={t('voice.settings.practice')}
          name="voicePractice"
          value={prefs?.voicePractice === false ? 'off' : 'on'}
          options={(['on', 'off'] as const).map((v) => ({ value: v, label: t(`settings.onOff.${v}`) }))}
          onChange={(v) => set({ voicePractice: v === 'on' })}
        />
        <p className="note">{t('voice.settings.practiceHelp')}</p>
      </section>
      <section className="card stack" aria-labelledby="diag-h">
        <h2 id="diag-h">{t('voice.diag.title')}</h2>
        {!caps ? (
          <p className="muted">{t('app.loading')}</p>
        ) : (
          <dl className="word__skills" data-testid="voice-diag">
            <div>
              <dt>{t('voice.diag.tts')}</dt>
              <dd>{yes(caps.tts)}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.voices')}</dt>
              <dd>{caps.englishVoices.length}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.otherLangs')}</dt>
              <dd>{(['es', 'zh', 'tl', 'vi'] as const).map((l) => `${l}: ${caps.voicesByLang[l] ?? 0}`).join(', ')}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.asr')}</dt>
              <dd>{yes(caps.asr)}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.permission')}</dt>
              <dd>{t(`voice.diag.perm.${caps.micPermission}`)}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.online')}</dt>
              <dd>{yes(caps.online)}</dd>
            </div>
            <div>
              <dt>{t('voice.diag.installed')}</dt>
              <dd>{yes(caps.standalone)}</dd>
            </div>
          </dl>
        )}
        <p className="note">{t('voice.diag.help')}</p>
      </section>
    </div>
  );
}

/** Audio (SC39): efectos, vibración y volumen de la voz. */
export function AudioSettingsScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const prefs = usePreferences();
  const set = (patch: Parameters<typeof savePreferences>[0]) => void savePreferences(patch, locale);
  const volume = prefs?.ttsVolume ?? 1;
  return (
    <div className="stack">
      <h1>{t('screens.audio')}</h1>
      <Radio
        legend={t('settings.sound')}
        name="sound"
        value={prefs?.sound ? 'on' : 'off'}
        options={(['off', 'on'] as const).map((v) => ({ value: v, label: t(`settings.onOff.${v}`) }))}
        onChange={(v) => set({ sound: v === 'on' })}
      />
      <Radio
        legend={t('settings.haptics')}
        name="haptics"
        value={prefs?.haptics ? 'on' : 'off'}
        options={(['off', 'on'] as const).map((v) => ({ value: v, label: t(`settings.onOff.${v}`) }))}
        onChange={(v) => set({ haptics: v === 'on' })}
      />
      <div className="field">
        <label htmlFor="vol">{t('voice.settings.volume', { pct: Math.round(volume * 100) })}</label>
        <input
          id="vol"
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={volume}
          onChange={(e) => set({ ttsVolume: Number(e.target.value) })}
        />
      </div>
      <p className="note">{t('voice.settings.audioHelp')}</p>
    </div>
  );
}

export const RepeatScreen = () => <PronunciationScreen mode="repeat" />;
export const ReadAloudScreen = () => <PronunciationScreen mode="read" />;

export { MockExamScreen } from './MockExam.tsx';
