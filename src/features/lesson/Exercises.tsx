import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExerciseInstance } from '../../engines/learning/exercises.ts';
import type { Answer } from '../../services/questions.ts';
import { useMic } from '../voice/useMic.ts';
import { KaraokeWords, MicPanel, useAlignment } from '../voice/VoiceControls.tsx';

/** Respuesta en curso; null = aún incompleta (el botón Comprobar sigue desactivado). */
export type Draft = {
  option?: string;
  bool?: boolean;
  options?: string[];
  text?: string;
  order?: string[];
  speech?: { transcript: string; confidence: number | null };
  /** La persona eligió no usar la voz: se salta sin penalización (S24). */
  noVoice?: boolean;
};

export function draftToAnswer(ex: ExerciseInstance, d: Draft): Answer | null {
  switch (ex.kind) {
    case 'multiple_choice':
    case 'fill_blank':
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      return d.option ? { kind: 'option', optionId: d.option } : null;
    case 'listen_write':
      return d.text && d.text.trim() ? { kind: 'text', text: d.text } : null;
    case 'listen_repeat':
    case 'read_aloud':
      if (d.noVoice) return { kind: 'skip', reason: 'speech_unavailable' };
      return d.speech ? { kind: 'speech', ...d.speech } : null;
    case 'speak_answer':
      if (d.speech) return { kind: 'speech', ...d.speech };
      return d.text && d.text.trim() ? { kind: 'text', text: d.text } : null;
    case 'true_false':
      return d.bool === undefined ? null : { kind: 'bool', value: d.bool };
    case 'multi_select':
      return d.options && d.options.length > 0 ? { kind: 'options', optionIds: d.options } : null;
    case 'written_answer':
      return d.text && d.text.trim() ? { kind: 'text', text: d.text } : null;
    case 'word_order':
      return d.order && d.order.length === ex.tiles.length ? { kind: 'order', tileIds: d.order } : null;
    case 'profile_needed':
      return { kind: 'skip' };
  }
}

interface Props {
  ex: ExerciseInstance;
  draft: Draft;
  setDraft: (d: Draft) => void;
  locked: boolean;
  onSubmit: () => void;
}

/** Cada formato usa controles nativos: teclado y lector de pantalla funcionan sin trucos (S44). */
export function ExerciseView({ ex, draft, setDraft, locked, onSubmit }: Props) {
  const { t } = useTranslation();
  const name = useId();
  switch (ex.kind) {
    case 'multiple_choice':
    case 'fill_blank':
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      return (
        <fieldset className="choice-grid" disabled={locked}>
          <legend className="visually-hidden">{t(`lesson.instructions.${ex.kind}`)}</legend>
          {ex.options.map((o) => (
            <label key={o.id} className="choice" lang="en">
              <input
                type="radio"
                name={name}
                checked={draft.option === o.id}
                onChange={() => setDraft({ option: o.id })}
              />
              <span>{o.text}</span>
            </label>
          ))}
        </fieldset>
      );
    case 'true_false':
      return (
        <fieldset className="stack" disabled={locked}>
          <legend className="visually-hidden">{t('lesson.instructions.true_false')}</legend>
          <p className="card proposed">
            <span className="note">{t('lesson.proposed')}</span> <strong lang="en">{ex.proposed}</strong>
          </p>
          <div className="choice-grid choice-grid--two">
            <label className="choice">
              <input type="radio" name={name} checked={draft.bool === true} onChange={() => setDraft({ bool: true })} />
              <span>{t('lesson.true')}</span>
            </label>
            <label className="choice">
              <input
                type="radio"
                name={name}
                checked={draft.bool === false}
                onChange={() => setDraft({ bool: false })}
              />
              <span>{t('lesson.false')}</span>
            </label>
          </div>
        </fieldset>
      );
    case 'multi_select': {
      const sel = draft.options ?? [];
      return (
        <fieldset className="choice-grid" disabled={locked}>
          <legend className="visually-hidden">
            {t('lesson.instructions.multi_select', { count: ex.requiredCount })}
          </legend>
          {ex.options.map((o) => (
            <label key={o.id} className="choice" lang="en">
              <input
                type="checkbox"
                checked={sel.includes(o.id)}
                onChange={(e) =>
                  setDraft({ options: e.target.checked ? [...sel, o.id] : sel.filter((x) => x !== o.id) })
                }
              />
              <span>{o.text}</span>
            </label>
          ))}
        </fieldset>
      );
    }
    case 'listen_repeat':
    case 'read_aloud':
    case 'speak_answer':
      return (
        <SpeechExercise key={ex.id} ex={ex} draft={draft} setDraft={setDraft} locked={locked} onSubmit={onSubmit} />
      );
    case 'written_answer':
    case 'listen_write':
      return (
        <div className="field">
          <label htmlFor={name}>{t('lesson.typeHere')}</label>
          <input
            id={name}
            className="input"
            lang="en"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={draft.text ?? ''}
            readOnly={locked}
            onChange={(e) => setDraft({ text: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !locked && draft.text?.trim()) {
                e.preventDefault();
                onSubmit();
              }
            }}
          />
        </div>
      );
    case 'word_order': {
      const order = draft.order ?? [];
      const placed = order.map((id) => ex.tiles.find((x) => x.id === id)).filter((x) => !!x);
      const bank = ex.tiles.filter((x) => !order.includes(x.id));
      return (
        <div className="stack">
          <p className="note">{t('lesson.tapWords')}</p>
          <div
            className="tiles tiles--answer"
            aria-label={t('lesson.typeHere')}
            role="group"
            aria-live="polite"
            lang="en"
          >
            {placed.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className="tile"
                disabled={locked}
                onClick={() => setDraft({ order: order.filter((x) => x !== tile.id) })}
              >
                {tile.text}
              </button>
            ))}
          </div>
          <div className="tiles" role="group" aria-label={t('lesson.instructions.word_order')} lang="en">
            {bank.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className="tile"
                disabled={locked}
                onClick={() => setDraft({ order: [...order, tile.id] })}
              >
                {tile.text}
              </button>
            ))}
          </div>
          {order.length > 0 && !locked && (
            <button type="button" className="btn btn--ghost" onClick={() => setDraft({ order: [] })}>
              {t('lesson.clear')}
            </button>
          )}
        </div>
      );
    }
    case 'profile_needed':
      return null;
  }
}

type SpeechEx = Extract<ExerciseInstance, { kind: 'listen_repeat' | 'read_aloud' | 'speak_answer' }>;

/** Ejercicios orales: micrófono solo al pulsar, karaoke cuando hay frase y alternativa sin voz (S21, S22, S24). */
function SpeechExercise({ ex, draft, setDraft, locked, onSubmit }: Omit<Props, 'ex'> & { ex: SpeechEx }) {
  const { t } = useTranslation();
  const mic = useMic();
  const [typing, setTyping] = useState(false);
  const name = useId();
  const target = ex.kind === 'speak_answer' ? null : ex.target;
  const alignment = useAlignment(target, mic.heard);
  const { state, heard } = mic;
  useEffect(() => {
    if (state === 'result' && heard?.final)
      setDraft({ speech: { transcript: heard.transcript, confidence: heard.confidence } });
    // setDraft es estable para este ejercicio; solo reacciona a un resultado nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, heard]);
  useEffect(() => {
    if (locked) mic.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);
  if (ex.kind === 'speak_answer' && typing) {
    return (
      <div className="field">
        <label htmlFor={name}>{t('lesson.typeHere')}</label>
        <input
          id={name}
          className="input"
          lang="en"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={draft.text ?? ''}
          readOnly={locked}
          onChange={(e) => setDraft({ text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !locked && draft.text?.trim()) {
              e.preventDefault();
              onSubmit();
            }
          }}
        />
      </div>
    );
  }
  return (
    <fieldset className="stack" disabled={locked}>
      <legend className="visually-hidden">{t(`lesson.instructions.${ex.kind}`)}</legend>
      {target && <KaraokeWords alignment={alignment} target={target} />}
      <MicPanel
        mic={mic}
        alternative={ex.kind === 'speak_answer' ? t('voice.typeInstead') : t('voice.skipVoice')}
        onAlternative={() => {
          mic.cancel();
          if (ex.kind === 'speak_answer') {
            setTyping(true);
            setDraft({});
          } else {
            setDraft({ noVoice: true });
          }
        }}
      />
      {draft.noVoice && <p className="note">{t('voice.skipNote')}</p>}
    </fieldset>
  );
}
