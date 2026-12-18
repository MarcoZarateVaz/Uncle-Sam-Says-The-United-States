/**
 * Cuentas opcionales (Fase 7, ADR-031). Se activan solo si, al compilar, existen `VITE_SUPABASE_URL` y
 * `VITE_SUPABASE_ANON_KEY` (variables de GitHub Actions). Ambas son públicas por diseño: la seguridad la dan las
 * reglas RLS del servidor. Sin ellas la app funciona igual que antes, solo en el dispositivo, y la CSP no permite
 * ningún destino externo nuevo.
 */
export const SUPABASE_URL_PATTERN = /^https:\/\/[a-z0-9]{10,40}\.supabase\.co$/;
// Las claves públicas son JWT (eyJ...) o «sb_publishable_...». Nunca `service_role` ni «sb_secret_».
export const SUPABASE_KEY_PATTERN =
  /^(?:eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|sb_publishable_[A-Za-z0-9_-]+)$/;

function jwtRole(key: string): string | null {
  const part = key.split('.')[1];
  if (!part) return null;
  try {
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    return (JSON.parse(json) as { role?: string }).role ?? null;
  } catch {
    return null;
  }
}

export function validateSupabaseConfig(
  url: string | undefined | null,
  key: string | undefined | null,
): { url: string; key: string } | null {
  if (!url || !key) return null;
  if (!SUPABASE_URL_PATTERN.test(url) || !SUPABASE_KEY_PATTERN.test(key)) return null;
  // Defensa extra: jamás aceptar una clave de servicio, aunque se pegue por error.
  if (key.startsWith('eyJ') && jwtRole(key) !== 'anon') return null;
  return { url, key };
}

const cfg = validateSupabaseConfig(
  import.meta.env.VITE_SUPABASE_URL as string | undefined,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
);
export const SUPABASE_CONFIG = cfg;
export const ACCOUNTS_ENABLED = cfg !== null;
