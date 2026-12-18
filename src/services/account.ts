import type { SupabaseClient } from '@supabase/supabase-js';
import { ACCOUNTS_ENABLED, SUPABASE_CONFIG } from '../config/account.ts';
import { SYNCED_TABLES, type SyncedTable } from '../engines/sync/merge.ts';
import {
  resetSyncState,
  syncNow,
  type OutgoingRow,
  type RemoteRow,
  type SyncResult,
  type SyncTransport,
} from './sync.ts';

/**
 * Cuenta opcional (Fase 7, ADR-031). `@supabase/supabase-js` se carga solo cuando hace falta (hay claves y la persona
 * abrió la cuenta o ya tenía sesión), así no pesa en el JS inicial (S50-R04).
 */
const FLAG = 'uss.account.on';
const STORAGE_KEY = 'uss.auth';

export interface AccountUser {
  id: string;
  email: string | null;
}

export class AccountError extends Error {
  constructor(public code: 'disabled' | 'no_session' | 'network' | 'server') {
    super(code);
  }
}

let clientPromise: Promise<SupabaseClient> | null = null;

async function client(): Promise<SupabaseClient> {
  const cfg = SUPABASE_CONFIG;
  if (!ACCOUNTS_ENABLED || !cfg) throw new AccountError('disabled');
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(cfg.url, cfg.key, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: STORAGE_KEY,
      },
    }),
  );
  return clientPromise;
}

function flag(on?: boolean): boolean {
  try {
    if (on === true) localStorage.setItem(FLAG, '1');
    else if (on === false) localStorage.removeItem(FLAG);
    return localStorage.getItem(FLAG) === '1';
  } catch {
    return false;
  }
}

/** ¿Hay que preparar la cuenta al abrir la app? Solo si había sesión o se vuelve de Google / del enlace del correo. */
export function shouldInitAccount(): boolean {
  if (!ACCOUNTS_ENABLED) return false;
  const here = typeof location === 'undefined' ? '' : `${location.search}${location.hash}`;
  return flag() || /[?&]code=|access_token=|error_description=/.test(here);
}

function redirectUrl(): string {
  return `${location.origin}${import.meta.env.BASE_URL}`;
}

export async function currentUser(): Promise<AccountUser | null> {
  if (!ACCOUNTS_ENABLED) return null;
  const { data } = await (await client()).auth.getSession();
  const u = data.session?.user;
  return u ? { id: u.id, email: u.email ?? null } : null;
}

export async function onAccountChange(cb: (u: AccountUser | null) => void): Promise<() => void> {
  const { data } = (await client()).auth.onAuthStateChange((_e, session) => {
    const u = session?.user;
    flag(!!u);
    cb(u ? { id: u.id, email: u.email ?? null } : null);
  });
  return () => data.subscription.unsubscribe();
}

export async function signInWithGoogle(): Promise<void> {
  const c = await client();
  flag(true);
  const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectUrl() } });
  if (error) {
    flag(false);
    throw new AccountError('server');
  }
}

/** Envía un enlace de acceso al correo. No crea la cuenta hasta que la persona abre el enlace. */
export async function signInWithEmail(email: string): Promise<void> {
  const c = await client();
  flag(true);
  const { error } = await c.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectUrl() } });
  if (error) {
    flag(false);
    throw new AccountError(error.status === 429 ? 'network' : 'server');
  }
}

/** Salir: los datos de estudio se quedan en este dispositivo. */
export async function signOut(): Promise<void> {
  if (ACCOUNTS_ENABLED) {
    try {
      await (await client()).auth.signOut();
    } catch {
      // Sin conexión: igualmente se olvida la sesión local.
    }
  }
  flag(false);
  await resetSyncState();
}

function transportFor(c: SupabaseClient, userId: string): SyncTransport {
  return {
    async pull(since, limit): Promise<RemoteRow[]> {
      let q = c
        .from('user_rows')
        .select('table_name,row_key,data,updated_at')
        .order('updated_at')
        .order('row_key')
        .limit(limit);
      if (since) q = q.gte('updated_at', since);
      const { data, error } = await q;
      if (error) throw new AccountError('server');
      return (data ?? []).map((r) => ({ table: r.table_name, key: r.row_key, data: r.data, updatedAt: r.updated_at }));
    },
    async push(rows: OutgoingRow[]) {
      const { error } = await c.from('user_rows').upsert(
        rows.map((r) => ({ user_id: userId, table_name: r.table, row_key: r.key, data: r.data })),
        { onConflict: 'user_id,table_name,row_key' },
      );
      if (error) throw new AccountError('server');
    },
  };
}

/** Sincroniza ahora con la cuenta actual. */
export async function syncAccount(): Promise<SyncResult> {
  const c = await client();
  const { data } = await c.auth.getSession();
  const user = data.session?.user;
  if (!user) throw new AccountError('no_session');
  try {
    return await syncNow(user.id, transportFor(c, user.id));
  } catch (e) {
    throw e instanceof AccountError ? e : new AccountError(navigator.onLine ? 'server' : 'network');
  }
}

/** Todo lo que el servidor guarda de esta persona, para descargarlo (derecho de acceso y portabilidad). */
export async function exportServerData(): Promise<{
  exportedAt: number;
  email: string | null;
  tables: Record<string, unknown[]>;
}> {
  const c = await client();
  const { data: s } = await c.auth.getSession();
  if (!s.session) throw new AccountError('no_session');
  const tables: Record<string, unknown[]> = Object.fromEntries(SYNCED_TABLES.map((t) => [t, []]));
  let from = 0;
  for (;;) {
    const { data, error } = await c
      .from('user_rows')
      .select('table_name,data')
      .order('table_name')
      .order('row_key')
      .range(from, from + 999);
    if (error) throw new AccountError('server');
    for (const r of data ?? []) (tables[r.table_name as SyncedTable] ??= []).push(r.data);
    if (!data || data.length < 1000) break;
    from += 1000;
  }
  return { exportedAt: Date.now(), email: s.session.user.email ?? null, tables };
}

/** Borra los datos de estudio del servidor; la cuenta sigue y este dispositivo conserva los suyos. */
export async function deleteServerData(): Promise<void> {
  const c = await client();
  const { error } = await c.rpc('delete_my_data');
  if (error) throw new AccountError('server');
  await resetSyncState();
}

/** Borra la cuenta y todo lo que el servidor guarda. Los datos de este dispositivo no se tocan. */
export async function deleteAccount(): Promise<void> {
  const c = await client();
  const { error } = await c.rpc('delete_my_account');
  if (error) throw new AccountError('server');
  await signOut();
}

/** Sincronización automática: al abrir, al volver la conexión, al volver a la pestaña y cada 5 minutos con la app a la vista. */
export function startAutoSync(onResult?: (r: SyncResult | AccountError) => void): () => void {
  let stopped = false;
  const run = () => {
    if (stopped || !navigator.onLine || document.visibilityState === 'hidden') return;
    void syncAccount().then(
      (r) => onResult?.(r),
      (e: unknown) => onResult?.(e instanceof AccountError ? e : new AccountError('server')),
    );
  };
  run();
  const id = window.setInterval(run, 5 * 60_000);
  window.addEventListener('online', run);
  document.addEventListener('visibilitychange', run);
  return () => {
    stopped = true;
    window.clearInterval(id);
    window.removeEventListener('online', run);
    document.removeEventListener('visibilitychange', run);
  };
}
