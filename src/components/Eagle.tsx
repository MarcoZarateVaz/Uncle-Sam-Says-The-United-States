/**
 * Águila provisional, dibujo original para Uncle Sam Says (S06, S15).
 * No reproduce ningún personaje existente. F4 la sustituye por la ilustración y animación finales.
 */
export function Eagle({ size = 64, mood = 'happy' }: { size?: number; mood?: 'happy' | 'thinking' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {/* Cuerpo */}
      <path d="M14 60c0-14 7-24 18-24s18 10 18 24Z" fill="var(--eagle-body)" />
      {/* Cabeza */}
      <circle cx="32" cy="28" r="15" fill="var(--eagle-head)" stroke="var(--eagle-body)" strokeWidth="2" />
      {/* Sombrero cívico */}
      <rect x="21" y="5" width="22" height="10" rx="2" fill="var(--eagle-hat)" />
      <rect x="21" y="12" width="22" height="3" fill="var(--eagle-band)" />
      <rect x="16" y="14" width="32" height="3.5" rx="1.75" fill="var(--eagle-hat)" />
      {/* Ojos */}
      {mood === 'happy' ? (
        <>
          <path d="M24 27q2.5-3 5 0" stroke="var(--eagle-eye)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M35 27q2.5-3 5 0" stroke="var(--eagle-eye)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="26.5" cy="26.5" r="2.3" fill="var(--eagle-eye)" />
          <circle cx="37.5" cy="26.5" r="2.3" fill="var(--eagle-eye)" />
        </>
      )}
      {/* Pico */}
      <path d="M27 32h10l-3.5 7q-1.5 1.5-3 0Z" fill="var(--eagle-beak)" />
    </svg>
  );
}
