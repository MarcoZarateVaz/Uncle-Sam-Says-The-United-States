import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExerciseInstance } from '../../engines/learning/exercises.ts';
import type { Answer } from '../../services/questions.ts';

/** Respuesta en curso; null = aún incompleta (el botón Comprobar sigue desactivado). */
export type Draft = { option?: string; bool?: boolean; options?: string[]; text?: string; order?: string[] };

export function draftToAnswer(ex: ExerciseInstance, d: Draft): Answer | null {
  switch (ex.kind) {
    case 'multiple_choice':
    case 'fill_blank':
      return d.option ? { kind: 'option', optionId: d.option } : null;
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
    case 'written_answer':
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
