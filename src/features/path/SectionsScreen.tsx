import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { course, flatLessons } from '../../content/index.ts';
import { loc, useLocale, useProgress } from '../../app/data.ts';
import { IconChevron } from '../../components/Icons.tsx';

/** Selección de secciones (S49, pantalla 12) con progreso real por sección. */
export function SectionsScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const progress = useProgress() ?? {};
  return (
    <div className="stack">
      <h1>{t('screens.sections')}</h1>
      <p>{t('screens.sectionsBody')}</p>
      <ul className="list">
        {course.sections.map((s) => {
          const lessons = flatLessons.filter((l) => l.sectionId === s.id);
          const done = lessons.filter((l) => (progress[l.lesson.id]?.completedCount ?? 0) > 0).length;
          return (
            <li key={s.id}>
              <Link className="list-link" to={`/learn#sec-${s.id}`}>
                <span className="stack stack--tight">
                  <span>
                    {t('path.sectionLabel', { n: s.number })}: {loc(s.title, locale)}
                  </span>
                  <span className="note">
                    {done}/{lessons.length}
                  </span>
                </span>
                <IconChevron size={20} />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="note">{t('path.provisional')}</p>
    </div>
  );
}
