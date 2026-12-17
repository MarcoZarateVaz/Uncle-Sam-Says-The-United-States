import { useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { course, flatLessons, lessonById } from '../../content/index.ts';
import type { PathNode } from '../../engines/learning/path.ts';
import { loc, useLocale, usePath } from '../../app/data.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { DemoNotice } from '../../components/Notices.tsx';
import { IconCheck, IconCrown, IconLock, IconPlay, IconRepeat, IconStar } from '../../components/Icons.tsx';

const CYCLE = ['var(--brand-navy)', 'var(--cat-government)', 'var(--cat-rights)', 'var(--cat-my-state)'];
const SECTION_COLOR: Record<string, string> = {
  'section.welcome': 'var(--brand-navy)',
  'section.government': 'var(--cat-government)',
  'section.rights': 'var(--cat-rights)',
  'section.my-state': 'var(--cat-my-state)',
};

/** Desplazamiento en zigzag de la ruta (DESIGN_SYSTEM § 5). */
// Zigzag solo hacia la derecha: un desplazamiento negativo sacaba el nodo de la pantalla en el móvil.
const OFFSETS = ['0px', '32px', '64px', '96px', '64px', '32px'];

function NodeIcon({ node, current }: { node: PathNode; current: boolean }) {
  if (node.state === 'locked') return <IconLock />;
  if (node.state === 'legendary') return <IconCrown />;
  if (node.state === 'mastered') return <IconStar />;
  if (node.state === 'needs_review') return <IconRepeat />;
  if (node.state === 'completed') return <IconCheck />;
  return current ? <IconPlay size={30} /> : <IconPlay />;
}

/** Pantalla principal: la ruta (S18). El desbloqueo solo depende del progreso académico. */
export function PathScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const navigate = useNavigate();
  const path = usePath();
  const [open, setOpen] = useState<PathNode | null>(null);
  if (!path) return <p className="muted">{t('app.loading')}</p>;
  const byId = new Map(path.nodes.map((n) => [n.lessonId, n]));
  const current = path.nodes[path.currentIndex];
  const allDone = path.nodes.every((n) => n.state !== 'available' && n.state !== 'locked' && n.state !== 'in_progress');

  return (
    <div className="stack">
      <h1 className="visually-hidden">{t('path.title')}</h1>
      <DemoNotice />
      {course.sections.map((section) => (
        <section
          key={section.id}
          id={`sec-${section.id}`}
          aria-label={`${t('path.sectionLabel', { n: section.number })}: ${loc(section.title, locale)}`}
          style={{ '--cat': SECTION_COLOR[section.id] ?? CYCLE[(section.number - 1) % CYCLE.length] } as CSSProperties}
        >
          {section.units.map((unit) => (
            <div key={unit.id}>
              <header className="unit-head">
                <h2 className="unit-head__title">
                  {t('path.sectionLabel', { n: section.number })}: {loc(section.title, locale)}
                </h2>
                <p>{loc(unit.goal, locale)}</p>
              </header>
              <ol className="path">
                {unit.lessons.map((lesson) => {
                  const node = byId.get(lesson.id);
                  if (!node) return null;
                  const idx = lessonById.get(lesson.id)?.index ?? 0;
                  const isCurrent = node === current && !allDone;
                  const stateLabel = t(`path.states.${node.state}`);
                  return (
                    <li
                      key={lesson.id}
                      className="path__item"
                      style={{ '--offset': OFFSETS[idx % OFFSETS.length] } as CSSProperties}
                    >
                      <button
                        type="button"
                        className={`node node--${node.state}${isCurrent ? ' node--current' : ''}`}
                        aria-haspopup="dialog"
                        aria-label={`${loc(lesson.title, locale)}. ${t(`path.kind.${lesson.kind}`)}. ${stateLabel}`}
                        aria-current={isCurrent ? 'step' : undefined}
                        onClick={() => setOpen(node)}
                      >
                        <NodeIcon node={node} current={isCurrent} />
                      </button>
                      <span className="node__label" aria-hidden="true">
                        <span className="node__title">{loc(lesson.title, locale)}</span>
                        <span className="node__state">{stateLabel}</span>
                      </span>
                      {isCurrent && (
                        <span className="eagle-hint" aria-hidden="true">
                          <Eagle size={52} />
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
      ))}
      <div className="eagle-hint">
        <Eagle size={56} emotion={allDone ? 'proud' : 'waving'} />
        <p className="speech">{allDone ? t('path.eagleDone') : t('path.eagleHint')}</p>
      </div>
      <p className="note">{t('path.provisional')}</p>

      {open && (
        <NodeSheet
          node={open}
          onClose={() => setOpen(null)}
          onStart={() => {
            setOpen(null);
            navigate(`/lesson/${encodeURIComponent(open.lessonId)}`);
          }}
        />
      )}
    </div>
  );
}

function NodeSheet({ node, onClose, onStart }: { node: PathNode; onClose: () => void; onStart: () => void }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const flat = lessonById.get(node.lessonId);
  if (!flat) return null;
  const lesson = flat.lesson;
  const unit = course.sections.flatMap((s) => s.units).find((u) => u.id === flat.unitId);
  const blocked = node.blockedBy ? flatLessons.find((l) => l.lesson.id === node.blockedBy)?.lesson : undefined;
  const action =
    node.state === 'in_progress'
      ? t('path.continue')
      : node.state === 'completed' ||
          node.state === 'needs_review' ||
          node.state === 'mastered' ||
          node.state === 'legendary'
        ? t('path.review')
        : t('path.start');
  return (
    <Sheet title={loc(lesson.title, locale)} onClose={onClose}>
      <p className="row">
        <span className="badge">{t(`path.kind.${lesson.kind}`)}</span>
        <span className="badge">{t(`path.states.${node.state}`)}</span>
        <span className="note">{t('path.minutes', { count: lesson.targetMinutes })}</span>
      </p>
      {unit && (
        <p>
          <strong>{t('path.goal')}:</strong> {loc(unit.goal, locale)}
        </p>
      )}
      {node.state === 'locked' ? (
        <p className="notice">{t('path.blockedBy', { title: blocked ? loc(blocked.title, locale) : '' })}</p>
      ) : (
        <button type="button" className="btn btn--primary btn--block" onClick={onStart}>
          {action}
        </button>
      )}
    </Sheet>
  );
}
