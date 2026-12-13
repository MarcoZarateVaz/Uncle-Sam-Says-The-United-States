/** Seis avatares prediseñados (S16). La personalización completa llega en F4. */
const SKINS = ['var(--avatar-skin-1)', 'var(--avatar-skin-2)', 'var(--avatar-skin-3)', 'var(--avatar-skin-4)'];
const HAIRS = ['var(--avatar-hair-1)', 'var(--avatar-hair-2)', 'var(--avatar-hair-3)'];
const SHIRTS = [
  'var(--brand-navy)',
  'var(--brand-red)',
  'var(--grow)',
  'var(--cat-rights)',
  'var(--cat-geography)',
  'var(--cat-holidays)',
];

const PRESETS = [
  { skin: 0, hair: 0, shirt: 0, style: 'short' },
  { skin: 1, hair: 1, shirt: 1, style: 'long' },
  { skin: 2, hair: 0, shirt: 2, style: 'bun' },
  { skin: 3, hair: 0, shirt: 3, style: 'short' },
  { skin: 1, hair: 2, shirt: 4, style: 'short' },
  { skin: 2, hair: 1, shirt: 5, style: 'long' },
] as const;

export function Avatar({ id, size = 56 }: { id: string; size?: number }) {
  const n = Math.max(0, Number(id.split('.')[1] ?? 1) - 1) % PRESETS.length;
  const p = PRESETS[n] ?? PRESETS[0];
  const hair = HAIRS[p.hair];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="32" fill="var(--paper-2)" />
      <path d="M12 62c2-12 10-18 20-18s18 6 20 18Z" fill={SHIRTS[p.shirt]} />
      {p.style === 'long' && <path d="M18 28c0-10 6-16 14-16s14 6 14 16v16H18Z" fill={hair} />}
      <circle cx="32" cy="29" r="12" fill={SKINS[p.skin]} />
      {p.style === 'bun' && <circle cx="32" cy="13" r="5" fill={hair} />}
      <path d="M20 27c0-8 5-12 12-12s12 4 12 12c-4-4-8-5-12-5s-8 1-12 5Z" fill={hair} />
      <circle cx="27.5" cy="30" r="1.6" fill="var(--ink)" />
      <circle cx="36.5" cy="30" r="1.6" fill="var(--ink)" />
      <path d="M28 35q4 3 8 0" stroke="var(--ink)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
