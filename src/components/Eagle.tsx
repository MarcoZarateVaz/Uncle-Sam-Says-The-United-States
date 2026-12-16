import type { Emotion } from '../engines/characters/emotions.ts';

/**
 * Águila original de Uncle Sam Says (S06, S07, S15), dibujada en SVG por capas con poses por emoción (S08).
 * No reproduce ningún personaje existente. Es la alternativa SVG/CSS de S08-R04: funciona sin animación y la
 * pose estática ya transmite el significado. La animación es solo CSS y se anula con movimiento reducido.
 * Un archivo Rive podrá sustituir este dibujo por la misma interfaz (`emotion`) sin tocar a quien la usa.
 */
type Eyes = 'open' | 'happy' | 'closed' | 'wide' | 'look' | 'down';
interface Pose {
  eyes: Eyes;
  brows?: 'focus' | 'worried' | 'raised' | 'skew';
  beak: 'closed' | 'open' | 'smile';
  /** Ángulos (grados) del ala izquierda y la derecha: 0 abajo, ~55 a un lado, ~150 arriba. */
  wl: number;
  wr: number;
  extra?: 'sparkles' | 'bang' | 'dots' | 'quest' | 'z' | 'phones' | 'star' | 'heart';
  anim?: 'bob' | 'hop' | 'wave' | 'clap' | 'talk' | 'tilt' | 'puff' | 'fly';
}

const POSES: Record<Emotion, Pose> = {
  idle: { eyes: 'open', beak: 'closed', wl: 0, wr: 0, anim: 'bob' },
  neutral: { eyes: 'open', beak: 'closed', wl: 0, wr: 0 },
  happy: { eyes: 'happy', beak: 'smile', wl: 8, wr: 8, anim: 'bob' },
  celebrating: { eyes: 'happy', beak: 'open', wl: 150, wr: 150, extra: 'sparkles', anim: 'hop' },
  surprised: { eyes: 'wide', brows: 'raised', beak: 'open', wl: 40, wr: 40, extra: 'bang' },
  thinking: { eyes: 'look', beak: 'closed', wl: 0, wr: 0, extra: 'dots', anim: 'tilt' },
  listening: { eyes: 'open', beak: 'closed', wl: 0, wr: 0, extra: 'phones' },
  speaking: { eyes: 'open', beak: 'open', wl: 10, wr: 10, anim: 'talk' },
  focused: { eyes: 'open', brows: 'focus', beak: 'closed', wl: 0, wr: 0 },
  teaching: { eyes: 'open', beak: 'smile', wl: 0, wr: 70, extra: 'star' },
  waving: { eyes: 'happy', beak: 'smile', wl: 0, wr: 120, anim: 'wave' },
  clapping: { eyes: 'happy', beak: 'smile', wl: -25, wr: -25, anim: 'clap' },
  motivating: { eyes: 'open', brows: 'focus', beak: 'smile', wl: 75, wr: 75, extra: 'heart' },
  proud: { eyes: 'happy', beak: 'smile', wl: 28, wr: 28, anim: 'puff' },
  waiting: { eyes: 'open', beak: 'closed', wl: 0, wr: 0, extra: 'dots' },
  resting: { eyes: 'closed', beak: 'closed', wl: 0, wr: 0, extra: 'z', anim: 'bob' },
  understanding: { eyes: 'open', brows: 'worried', beak: 'smile', wl: 20, wr: 20, extra: 'heart' },
  confused: { eyes: 'look', brows: 'skew', beak: 'closed', wl: 0, wr: 0, extra: 'quest', anim: 'tilt' },
  flying: { eyes: 'happy', beak: 'open', wl: 110, wr: 110, anim: 'fly' },
};

const WING = 'M15 41c-6 3-7 13-4 19 6-2 9-9 8-16Z';

function EyesView({ eyes }: { eyes: Eyes }) {
  const stroke = { stroke: 'var(--eagle-eye)', strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const };
  switch (eyes) {
    case 'happy':
      return (
        <>
          <path d="M24 27q2.5-3 5 0" {...stroke} />
          <path d="M35 27q2.5-3 5 0" {...stroke} />
        </>
      );
    case 'closed':
      return (
        <>
          <path d="M24 27q2.5 2.5 5 0" {...stroke} />
          <path d="M35 27q2.5 2.5 5 0" {...stroke} />
        </>
      );
    case 'wide':
      return (
        <>
          <circle cx="26.5" cy="26.5" r="3.6" fill="#fff" stroke="var(--eagle-eye)" strokeWidth="1.2" />
          <circle cx="37.5" cy="26.5" r="3.6" fill="#fff" stroke="var(--eagle-eye)" strokeWidth="1.2" />
          <circle cx="26.5" cy="26.5" r="1.6" fill="var(--eagle-eye)" />
          <circle cx="37.5" cy="26.5" r="1.6" fill="var(--eagle-eye)" />
        </>
      );
    case 'look':
      return (
        <>
          <circle cx="27.6" cy="25.4" r="2.3" fill="var(--eagle-eye)" />
          <circle cx="38.6" cy="25.4" r="2.3" fill="var(--eagle-eye)" />
        </>
      );
    default:
      return (
        <>
          <circle cx="26.5" cy="26.5" r="2.3" fill="var(--eagle-eye)" />
          <circle cx="37.5" cy="26.5" r="2.3" fill="var(--eagle-eye)" />
        </>
      );
  }
}

function Brows({ kind }: { kind?: Pose['brows'] }) {
  if (!kind) return null;
  const s = { stroke: 'var(--eagle-eye)', strokeWidth: 2, fill: 'none', strokeLinecap: 'round' as const };
  const d: Record<NonNullable<Pose['brows']>, [string, string]> = {
    focus: ['M23 21.5l6 1.8', 'M41 21.5l-6 1.8'],
    worried: ['M23 23.4l6-2', 'M41 23.4l-6-2'],
    raised: ['M23.5 20.5q3-2 5.5 0', 'M35 20.5q3-2 5.5 0'],
    skew: ['M23 21.5l6 1.8', 'M35 21q3-2 6 0'],
  };
  return (
    <>
      <path d={d[kind][0]} {...s} />
      <path d={d[kind][1]} {...s} />
    </>
  );
}

function Extra({ kind }: { kind?: Pose['extra'] }) {
  const ink = { fill: 'var(--eagle-eye)' };
  switch (kind) {
    case 'sparkles':
      return (
        <g className="eagle__fx" fill="var(--brand-gold, #e2a72e)">
          <path d="M6 12l1.4 3.2L10.6 16.6 7.4 18 6 21.2 4.6 18 1.4 16.6 4.6 15.2Z" />
          <path d="M57 8l1.2 2.8 2.8 1.2-2.8 1.2L57 16l-1.2-2.8L53 12l2.8-1.2Z" />
          <circle cx="54" cy="30" r="1.6" />
        </g>
      );
    case 'bang':
      return (
        <g className="eagle__fx" {...ink}>
          <rect x="54" y="6" width="3.4" height="9" rx="1.7" />
          <circle cx="55.7" cy="19" r="2" />
        </g>
      );
    case 'dots':
      return (
        <g className="eagle__fx" {...ink}>
          <circle cx="51" cy="12" r="1.8" />
          <circle cx="56" cy="9" r="2.2" />
          <circle cx="61" cy="6" r="2.6" />
        </g>
      );
    case 'quest':
      return (
        <text className="eagle__fx" x="52" y="16" fontSize="14" fontWeight="900" {...ink}>
          ?
        </text>
      );
    case 'z':
      return (
        <g className="eagle__fx" {...ink} fontWeight="900" fontFamily="Nunito Variable, sans-serif">
          <text x="46" y="14" fontSize="10">
            z
          </text>
          <text x="53" y="8" fontSize="7">
            z
          </text>
        </g>
      );
    case 'phones':
      return (
        <g className="eagle__fx" fill="none" stroke="var(--brand-red, #b31942)" strokeWidth="2.4" strokeLinecap="round">
          <path d="M14 22q-3 4 0 8" />
          <path d="M50 22q3 4 0 8" />
          <path d="M10 19q-5 7 0 14" opacity=".55" />
          <path d="M54 19q5 7 0 14" opacity=".55" />
        </g>
      );
    case 'star':
      return (
        <path
          className="eagle__fx"
          d="M58 24l1.6 3.4 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5Z"
          fill="#e2a72e"
        />
      );
    case 'heart':
      return (
        <path className="eagle__fx" d="M54 14c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2Z" fill="var(--brand-red, #b31942)" />
      );
    default:
      return null;
  }
}

/**
 * `emotion` es la API del motor (S08). `mood` se conserva para pantallas que aún pasan los dos estados
 * iniciales de F1.
 */
export function Eagle({
  size = 64,
  mood = 'happy',
  emotion,
  enter = 'none',
  label,
}: {
  size?: number;
  mood?: 'happy' | 'thinking';
  emotion?: Emotion;
  enter?: 'pop' | 'fade' | 'none';
  /** Texto accesible opcional. Por defecto es decorativa: el significado también va en el texto de la pantalla. */
  label?: string;
}) {
  const e: Emotion = emotion ?? (mood === 'thinking' ? 'thinking' : 'happy');
  const p = POSES[e];
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <svg
      className={`eagle eagle--${e}${p.anim ? ` eagle--${p.anim}` : ''}${enter !== 'none' ? ` eagle--enter-${enter}` : ''}`}
      data-emotion={e}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      focusable="false"
      {...a11y}
    >
      <g className="eagle__all">
        {/* Alas: se giran desde el hombro */}
        <g className="eagle__wing eagle__wing--l" style={{ ['--a' as string]: `${p.wl}deg` }}>
          <path d={WING} fill="var(--eagle-body)" />
        </g>
        <g className="eagle__wing eagle__wing--r" style={{ ['--a' as string]: `${-p.wr}deg` }}>
          <path d="M49 41c6 3 7 13 4 19-6-2-9-9-8-16Z" fill="var(--eagle-body)" />
        </g>
        {/* Cuerpo */}
        <path d="M14 60c0-14 7-24 18-24s18 10 18 24Z" fill="var(--eagle-body)" />
        <g className="eagle__head">
          {/* Cabeza */}
          <circle cx="32" cy="28" r="15" fill="var(--eagle-head)" stroke="var(--eagle-body)" strokeWidth="2" />
          {/* Sombrero cívico */}
          <rect x="21" y="5" width="22" height="10" rx="2" fill="var(--eagle-hat)" />
          <rect x="21" y="12" width="22" height="3" fill="var(--eagle-band)" />
          <rect x="16" y="14" width="32" height="3.5" rx="1.75" fill="var(--eagle-hat)" />
          <EyesView eyes={p.eyes} />
          <Brows kind={p.brows} />
          {/* Pico */}
          <g className="eagle__beak">
            {p.beak === 'open' ? (
              <>
                <path d="M27 31h10l-3.5 4q-1.5 1-3 0Z" fill="var(--eagle-beak)" />
                <path d="M28 36.4h8l-2.8 3.4q-1.2 1-2.4 0Z" fill="#c48a1a" />
              </>
            ) : (
              <path d="M27 32h10l-3.5 7q-1.5 1.5-3 0Z" fill="var(--eagle-beak)" />
            )}
          </g>
        </g>
      </g>
      <Extra kind={p.extra} />
    </svg>
  );
}
