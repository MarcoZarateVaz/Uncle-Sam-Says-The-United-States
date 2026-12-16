import { useId } from 'react';
import { type Layer } from '../engines/store/catalog.ts';
import { valueOf } from '../engines/store/avatar.ts';

/**
 * Avatar por capas SVG (S37): un único dibujo paramétrico. No hay una imagen por combinación; cada capa
 * se dibuja según el `value` del elemento equipado. Colores fijos (no cambian con el tema oscuro).
 */
export type AvatarLook = Record<Layer, string>;

const SKIN: Record<string, string> = {
  tone1: '#f6dcc4',
  tone2: '#efc9a3',
  tone3: '#d9a47c',
  tone4: '#b9805a',
  tone5: '#8d5a3b',
  tone6: '#5e3b27',
};
const HAIR: Record<string, string> = {
  black: '#1f1612',
  brown: '#5d3a20',
  auburn: '#8a3b22',
  blonde: '#d9b45a',
  gray: '#a8a39a',
  white: '#ece8df',
  blue: '#2f6fbf',
  pink: '#d4608f',
  green: '#2e8b57',
};
const INK = '#1b2433';

const BACKGROUNDS: Record<string, string> = {
  paper: '#efe6d2',
  sky: '#bfe3f5',
  sunset: '#f1b27a',
  field: '#bfe0a6',
  night: '#1f2d57',
};

function Background({ value, uid }: { value: string; uid: string }) {
  if (value === 'flag') {
    return (
      <g>
        <rect width="64" height="64" fill="#fff" />
        {[0, 2, 4, 6, 8].map((i) => (
          <rect key={i} y={i * 7.2} width="64" height="7.2" fill="#b31942" />
        ))}
        <rect width="28" height="36" fill="#0a3161" />
        {[6, 14, 22].flatMap((x) =>
          [6, 16, 26].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="#fff" />),
        )}
      </g>
    );
  }
  if (value === 'night') {
    return (
      <g>
        <rect width="64" height="64" fill={BACKGROUNDS.night} />
        {[
          [10, 10],
          [50, 8],
          [56, 28],
          [8, 34],
          [44, 18],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" fill="#fff6c8" />
        ))}
      </g>
    );
  }
  if (value === 'sunset') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7a5aa6" />
            <stop offset="1" stopColor="#f6b26b" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#${uid}-sun)`} />
      </g>
    );
  }
  if (value === 'field') {
    return (
      <g>
        <rect width="64" height="64" fill="#cfe9f7" />
        <path d="M0 44c14-8 30-8 64 0v20H0Z" fill={BACKGROUNDS.field} />
      </g>
    );
  }
  return <rect width="64" height="64" fill={BACKGROUNDS[value] ?? BACKGROUNDS.paper} />;
}

function Clothing({ value }: { value: string }) {
  const shoulders = 'M8 64c2-13 11-19 24-19s22 6 24 19Z';
  switch (value) {
    case 'hoodie':
      return (
        <g>
          <path d="M8 64c2-13 11-19 24-19s22 6 24 19Z" fill="#5b6b86" />
          <path d="M22 46c3 5 17 5 20 0l-3-2c-3 3-11 3-14 0Z" fill="#46556e" />
          <path d="M32 52v8" stroke="#dfe6f2" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'sweater':
      return (
        <g>
          <path d={shoulders} fill="#2e7d5b" />
          <path d="M24 46q8 6 16 0" stroke="#1e5a40" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'dress':
      return (
        <g>
          <path d={shoulders} fill="#b31942" />
          <path d="M24 45q8 8 16 0" fill="#d9a47c" opacity="0" />
          <path d="M26 45q6 5 12 0" stroke="#7f1030" strokeWidth="2" fill="none" />
        </g>
      );
    case 'suit':
      return (
        <g>
          <path d={shoulders} fill="#33384a" />
          <path d="M26 45l6 12 6-12Z" fill="#f4f1e8" />
          <path d="M31 50h2l1 10h-4Z" fill="#b31942" />
        </g>
      );
    case 'flagtee':
      return (
        <g>
          <path d={shoulders} fill="#f4f1e8" />
          <path d="M12 54h40M11 59h42" stroke="#b31942" strokeWidth="2.4" />
          <rect x="22" y="48" width="12" height="7" fill="#0a3161" />
        </g>
      );
    case 'robe':
      return (
        <g>
          <path d={shoulders} fill="#5b3a8c" />
          <path d="M32 45v19" stroke="#e2a72e" strokeWidth="3" />
          <path d="M24 45l8 8 8-8" fill="none" stroke="#e2a72e" strokeWidth="2" />
        </g>
      );
    default:
      return (
        <g>
          <path d={shoulders} fill="#0a3161" />
          <path d="M26 45q6 5 12 0" stroke="#06224a" strokeWidth="2" fill="none" />
        </g>
      );
  }
}

function HairBack({ value, color }: { value: string; color: string }) {
  switch (value) {
    case 'long':
      return <path d="M17 29c0-11 6-17 15-17s15 6 15 17v19H17Z" fill={color} />;
    case 'afro':
      return <circle cx="32" cy="23" r="18" fill={color} />;
    case 'braids':
      return (
        <g fill={color}>
          <rect x="15" y="27" width="6" height="26" rx="3" />
          <rect x="43" y="27" width="6" height="26" rx="3" />
        </g>
      );
    case 'waves':
      return <path d="M17 29c0-9 6-15 15-15s15 6 15 15c2 6 0 12-3 14H20c-3-2-5-8-3-14Z" fill={color} />;
    default:
      return null;
  }
}

function HairFront({ value, color }: { value: string; color: string }) {
  const cap = 'M20 27c0-8 5-12 12-12s12 4 12 12c-4-4-8-5-12-5s-8 1-12 5Z';
  switch (value) {
    case 'bald':
      return null;
    case 'bun':
      return (
        <g fill={color}>
          <path d={cap} />
          <circle cx="32" cy="12" r="5" />
        </g>
      );
    case 'curly':
      return (
        <g fill={color}>
          {[
            [22, 22],
            [28, 17],
            [36, 17],
            [42, 22],
            [32, 15],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="5" />
          ))}
        </g>
      );
    case 'afro':
      return <path d="M19 27c0-8 5-13 13-13s13 5 13 13c-4-5-8-6-13-6s-9 1-13 6Z" fill={color} />;
    case 'mohawk':
      return <path d="M28 20l1.5-14h5L36 20Z" fill={color} />;
    case 'waves':
      return <path d="M19 28c0-9 5-14 13-14s13 5 13 14c-3-4-6-6-13-6s-10 2-13 6Z" fill={color} />;
    default:
      return <path d={cap} fill={color} />;
  }
}

function Face({ value, skin }: { value: string; skin: string }) {
  switch (value) {
    case 'oval':
      return <ellipse cx="32" cy="29" rx="11" ry="14" fill={skin} />;
    case 'square':
      return <rect x="20" y="17" width="24" height="25" rx="8" fill={skin} />;
    case 'heart':
      return <path d="M20 25c0-6 5-9 12-9s12 3 12 9c0 8-6 17-12 17s-12-9-12-17Z" fill={skin} />;
    default:
      return <circle cx="32" cy="29" r="12.5" fill={skin} />;
  }
}

function Eyes({ value, expression }: { value: string; expression: string }) {
  const lids = { stroke: INK, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round' as const };
  const left = 27;
  const right = 37;
  const wink = expression === 'wink';
  const big = expression === 'surprised';
  const eye = (x: number, closed: boolean) => {
    if (closed || (value === 'happy' && expression !== 'surprised'))
      return <path key={x} d={`M${x - 2.4} 30.5q2.4-3 4.8 0`} {...lids} />;
    if (value === 'almond')
      return <ellipse key={x} cx={x} cy="30" rx={big ? 2.8 : 2.2} ry={big ? 2.2 : 1.3} fill={INK} />;
    if (value === 'star')
      return (
        <path
          key={x}
          d={`M${x} 27.4l.9 2 2.1.2-1.6 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.6-1.4 2.1-.2Z`}
          fill="#e2a72e"
          stroke={INK}
          strokeWidth="0.6"
        />
      );
    return <circle key={x} cx={x} cy="30" r={big ? 2.2 : 1.6} fill={INK} />;
  };
  return (
    <g>
      {eye(left, false)}
      {eye(right, wink)}
    </g>
  );
}

function Brows({ value, raised }: { value: string; raised: boolean }) {
  const y = raised ? 24 : 25.5;
  const common = { stroke: INK, fill: 'none', strokeLinecap: 'round' as const };
  if (value === 'arched')
    return (
      <g {...common} strokeWidth="1.5">
        <path d={`M24 ${y + 1}q3-3 6 0`} />
        <path d={`M34 ${y + 1}q3-3 6 0`} />
      </g>
    );
  return (
    <g {...common} strokeWidth={value === 'thick' ? 2.8 : 1.6}>
      <path d={`M24.5 ${y}h5`} />
      <path d={`M34.5 ${y}h5`} />
    </g>
  );
}

function Nose({ value }: { value: string }) {
  const s = { stroke: 'rgba(27,36,51,.45)', fill: 'none', strokeLinecap: 'round' as const, strokeWidth: 1.3 };
  if (value === 'wide') return <path d="M29 34q3 2 6 0" {...s} />;
  if (value === 'pointed') return <path d="M32 30l-1.8 4.2h3.6" {...s} />;
  return <path d="M31 33.5q1 1 2 0" {...s} />;
}

function Mouth({ value, expression }: { value: string; expression: string }) {
  const kind =
    expression === 'happy' ? 'grin' : expression === 'surprised' ? 'open' : expression === 'wink' ? 'smile' : value;
  const s = { stroke: INK, fill: 'none', strokeLinecap: 'round' as const, strokeWidth: 1.7 };
  if (kind === 'grin')
    return <path d="M27 36q5 6 10 0Z" fill="#fff" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />;
  if (kind === 'open') return <ellipse cx="32" cy="37" rx="2.6" ry="3" fill="#6b1e2e" stroke={INK} strokeWidth="1.2" />;
  if (kind === 'neutral') return <path d="M29 37h6" {...s} />;
  return <path d="M28 36q4 3.4 8 0" {...s} />;
}

function Beard({ value, color }: { value: string; color: string }) {
  if (value === 'full')
    return (
      <path d="M20.5 31c1 9 5 14 11.5 14s10.5-5 11.5-14c-3 5-6 5-11.5 5S23.5 36 20.5 31Z" fill={color} opacity="0.95" />
    );
  if (value === 'stubble')
    return <path d="M21 33c2 8 6 12 11 12s9-4 11-12c-3 6-6 7-11 7s-8-1-11-7Z" fill={color} opacity="0.35" />;
  if (value === 'mustache') return <path d="M26 34.2q3 -1.8 6 0q3-1.8 6 0q-3 2.4-6 1.2q-3 1.2-6-1.2Z" fill={color} />;
  return null;
}

function Glasses({ value }: { value: string }) {
  if (value === 'none') return null;
  const frame = value === 'star' ? '#e2a72e' : INK;
  const lens = value === 'sun' ? 'rgba(20,24,36,.85)' : 'rgba(255,255,255,.18)';
  const props = { stroke: frame, strokeWidth: 1.5, fill: lens };
  return (
    <g>
      {value === 'square' || value === 'sun' ? (
        <>
          <rect x="22" y="26.5" width="9" height="7" rx="1.6" {...props} />
          <rect x="33" y="26.5" width="9" height="7" rx="1.6" {...props} />
        </>
      ) : (
        <>
          <circle cx="27" cy="30" r="4.6" {...props} />
          <circle cx="37" cy="30" r="4.6" {...props} />
        </>
      )}
      <path d="M31.6 30h.8" stroke={frame} strokeWidth="1.5" />
    </g>
  );
}

function Hat({ value }: { value: string }) {
  switch (value) {
    case 'cap':
      return (
        <g>
          <path d="M19.5 24c0-8 5-12 12.5-12s12.5 4 12.5 12Z" fill="#b31942" />
          <path d="M31 24h17c0 2-3 3-8 3h-9Z" fill="#8f1233" />
        </g>
      );
    case 'civic':
      return (
        <g>
          <rect x="21" y="6" width="22" height="11" rx="2" fill="#0a3161" />
          <rect x="21" y="13" width="22" height="3" fill="#b31942" />
          <rect x="16" y="16" width="32" height="3.5" rx="1.75" fill="#0a3161" />
        </g>
      );
    case 'graduation':
      return (
        <g>
          <path d="M32 8 12 15l20 7 20-7Z" fill="#1b2433" />
          <path d="M24 19v5c0 2 16 2 16 0v-5l-8 2.8Z" fill="#2c3750" />
          <path d="M50 16v8" stroke="#e2a72e" strokeWidth="1.5" />
          <circle cx="50" cy="25" r="1.8" fill="#e2a72e" />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <rect x="22" y="2" width="20" height="16" rx="1.5" fill="#1b2433" />
          <rect x="22" y="12" width="20" height="3.2" fill="#b31942" />
          <rect x="15" y="17" width="34" height="3.4" rx="1.7" fill="#1b2433" />
        </g>
      );
    case 'headscarf':
      return (
        <path
          d="M17 31c-1-11 5-19 15-19s16 8 15 19c0 6-3 11-5 13-1-6-2-9-3-11-4-2-10-2-14 0-1 2-2 5-3 11-2-2-5-7-5-13Z"
          fill="#1d6b72"
        />
      );
    case 'turban':
      return (
        <g>
          <path d="M18 24c0-8 6-14 14-14s14 6 14 14c-4-2-9-3-14-3s-10 1-14 3Z" fill="#f2ead8" />
          <path d="M20 21c6-3 14-3 24 0M22 16c6-2 12-2 20 0" stroke="#d5c9ac" strokeWidth="1.4" fill="none" />
        </g>
      );
    case 'kippah':
      return <ellipse cx="32" cy="14.6" rx="8" ry="3.8" fill="#2f4f8f" />;
    default:
      return null;
  }
}

function Accessory({ value }: { value: string }) {
  switch (value) {
    case 'hearing':
      return (
        <g>
          <path d="M45 28c3 1 4 5 2 8" stroke="#d8c7b0" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="46.4" cy="36.5" r="2" fill="#d8c7b0" stroke="#a89880" strokeWidth="0.8" />
        </g>
      );
    case 'pin':
      return (
        <g>
          <rect x="17" y="50" width="9" height="6" fill="#fff" />
          <rect x="17" y="50" width="9" height="1.6" fill="#b31942" />
          <rect x="17" y="53" width="9" height="1.6" fill="#b31942" />
          <rect x="17" y="50" width="4" height="3.4" fill="#0a3161" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <path d="M22 44q10 6 20 0l1 5q-11 6-22 0Z" fill="#c4452c" />
          <path d="M38 48l3 10 4-2-2-9Z" fill="#a8341f" />
        </g>
      );
    case 'medal':
      return (
        <g>
          <path d="M27 46l3 7M37 46l-3 7" stroke="#b31942" strokeWidth="2.4" />
          <circle cx="32" cy="56" r="4" fill="#e2a72e" stroke="#9a6206" strokeWidth="1" />
        </g>
      );
    case 'torch':
      return (
        <g>
          <rect x="11" y="44" width="3" height="16" rx="1" fill="#8d5a3b" />
          <path d="M12.5 36c3 3 3 6 0 8-3-2-3-5 0-8Z" fill="#f58d2a" />
        </g>
      );
    default:
      return null;
  }
}

export function AvatarLayers({ look, size = 56, title }: { look: AvatarLook; size?: number; title?: string }) {
  const uid = useId().replace(/:/g, '');
  const v = (l: Layer) => valueOf(look, l);
  const skin = SKIN[v('skin')] ?? '#d9a47c';
  const hairColor = HAIR[v('hairColor')] ?? '#1f1612';
  const expression = v('expression');
  const hair = v('hair');
  const hat = v('hat');
  const hatHidesHair = ['headscarf', 'turban'].includes(hat);
  const label = title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      focusable="false"
      data-hat={hat}
      data-hair={hair}
      data-clothing={v('clothing')}
      {...label}
    >
      <defs>
        <clipPath id={`${uid}-c`}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-c)`}>
        <Background value={v('background')} uid={uid} />
        {!hatHidesHair && <HairBack value={hair} color={hairColor} />}
        <Clothing value={v('clothing')} />
        <rect x="28" y="38" width="8" height="9" fill={skin} />
        <Face value={v('face')} skin={skin} />
        {!hatHidesHair && <HairFront value={hair} color={hairColor} />}
        <Eyes value={v('eyes')} expression={expression} />
        <Brows value={v('brows')} raised={expression === 'surprised'} />
        <Nose value={v('nose')} />
        <Mouth value={v('mouth')} expression={expression} />
        <Beard value={v('beard')} color={hairColor} />
        <Glasses value={v('glasses')} />
        <Hat value={hat} />
        <Accessory value={v('accessory')} />
      </g>
    </svg>
  );
}
