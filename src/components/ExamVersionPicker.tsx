import { useTranslation } from 'react-i18next';
import { examVersions } from '../content/index.ts';

/**
 * Elección manual de la versión del examen para quien no tiene fecha de presentación. Nunca hay una por defecto:
 * sin elección solo se ve el contenido DEMO, claramente marcado.
 */
export function ExamVersionPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (id: string | null) => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="field">
      <label htmlFor="exam-version">{t('exam.chooseLabel')}</label>
      <select
        id="exam-version"
        className="input"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
      >
        <option value="">{t('exam.choose.none')}</option>
        {examVersions.map((v) => (
          <option key={v.id} value={v.id}>
            {t(`exam.choose.${v.id}`)}
          </option>
        ))}
      </select>
      <p className="note">{t('exam.chooseHelp')}</p>
    </div>
  );
}
