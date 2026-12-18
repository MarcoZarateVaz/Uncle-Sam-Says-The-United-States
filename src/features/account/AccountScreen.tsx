import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ACCOUNTS_ENABLED } from '../../config/account.ts';
import {
  AccountError,
  currentUser,
  deleteAccount,
  deleteServerData,
  exportServerData,
  onAccountChange,
  signInWithEmail,
  signInWithGoogle,
  signOut,
  syncAccount,
  type AccountUser,
} from '../../services/account.ts';
import { lastSyncAt } from '../../services/sync.ts';
import { Sheet } from '../../components/Sheet.tsx';

type Confirm = null | 'data' | 'account';

/** Cuenta opcional (ADR-031): entrar, sincronizar, descargar, borrar. Sin cuenta la app funciona igual. */
export function AccountScreen() {
  const { t } = useTranslation();
  const [user, setUser] = useState<AccountUser | null | undefined>(ACCOUNTS_ENABLED ? undefined : null);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [last, setLast] = useState<number | null>(null);

  const errorText = (e: unknown) => {
    const code = e instanceof AccountError ? e.code : 'server';
    return t(code === 'network' ? 'account.errNetwork' : 'account.errServer');
  };

  const sync = useCallback(async () => {
    setBusy(true);
    setStatus(t('account.syncing'));
    try {
      await syncAccount();
      setLast(await lastSyncAt());
      setStatus(t('account.syncOk'));
    } catch (e) {
      setStatus(errorText(e));
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  useEffect(() => {
    if (!ACCOUNTS_ENABLED) return;
    let off: (() => void) | undefined;
    let cancelled = false;
    void (async () => {
      try {
        const u = await currentUser();
        if (cancelled) return;
        setUser(u);
        setLast(await lastSyncAt());
        off = await onAccountChange((n) => setUser(n));
      } catch {
        if (!cancelled) setUser(null);
      }
    })();
    return () => {
      cancelled = true;
      off?.();
    };
  }, []);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setStatus('');
    try {
      await fn();
      setStatus(ok);
    } catch (e) {
      setStatus(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const sendLink = (e: FormEvent) => {
    e.preventDefault();
    void run(() => signInWithEmail(email), t('account.linkSent'));
  };

  const download = () =>
    run(async () => {
      const data = await exportServerData();
      const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `uncle-sam-says-cuenta-${new Date(data.exportedAt).toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }, t('account.downloaded'));

  return (
    <div className="stack">
      <h1>{t('account.title')}</h1>
      <p>{t('account.intro')}</p>

      {!ACCOUNTS_ENABLED && <p className="note">{t('account.disabled')}</p>}

      {ACCOUNTS_ENABLED && user === undefined && <p className="muted">{t('app.loading')}</p>}

      {ACCOUNTS_ENABLED && user === null && (
        <section className="stack" aria-labelledby="acc-in">
          <h2 id="acc-in">{t('account.signInTitle')}</h2>
          <button
            type="button"
            className="btn btn--primary btn--block"
            disabled={busy}
            onClick={() => void run(signInWithGoogle, '')}
          >
            {t('account.google')}
          </button>
          <form className="stack" onSubmit={sendLink}>
            <label htmlFor="acc-email">{t('account.emailLabel')}</label>
            <input
              id="acc-email"
              className="input"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="btn btn--block" disabled={busy || !email}>
              {t('account.sendLink')}
            </button>
          </form>
          <p className="note">{t('account.optional')}</p>
        </section>
      )}

      {ACCOUNTS_ENABLED && user && (
        <section className="stack" aria-labelledby="acc-on">
          <h2 id="acc-on">{t('account.signedInTitle')}</h2>
          <p>{t('account.signedInAs', { email: user.email ?? '—' })}</p>
          <p className="note">
            {last ? t('account.lastSync', { when: new Date(last).toLocaleString() }) : t('account.neverSynced')}
          </p>
          <button type="button" className="btn btn--primary btn--block" disabled={busy} onClick={() => void sync()}>
            {t('account.syncNow')}
          </button>
          <button type="button" className="btn btn--block" disabled={busy} onClick={() => void download()}>
            {t('account.download')}
          </button>
          <button
            type="button"
            className="btn btn--block"
            disabled={busy}
            onClick={() => void run(signOut, t('account.signedOut'))}
          >
            {t('account.signOut')}
          </button>
          <button type="button" className="btn btn--bad btn--block" disabled={busy} onClick={() => setConfirm('data')}>
            {t('account.deleteData')}
          </button>
          <button
            type="button"
            className="btn btn--bad btn--block"
            disabled={busy}
            onClick={() => setConfirm('account')}
          >
            {t('account.deleteAccount')}
          </button>
        </section>
      )}

      <p role="status" className="note">
        {status}
      </p>

      <section className="stack" aria-labelledby="acc-priv">
        <h2 id="acc-priv">{t('account.privacyTitle')}</h2>
        <ul className="stack">
          <li>{t('account.privacyStored')}</li>
          <li>{t('account.privacyNever')}</li>
          <li>{t('account.privacyWhere')}</li>
          <li>{t('account.privacyRights')}</li>
          <li>{t('account.privacyDevices')}</li>
        </ul>
      </section>
      <Link to="/settings/data" className="btn btn--block">
        {t('profile.data')}
      </Link>

      {confirm && (
        <Sheet
          title={t(confirm === 'data' ? 'account.deleteData' : 'account.deleteAccount')}
          onClose={() => setConfirm(null)}
        >
          <p>{t(confirm === 'data' ? 'account.deleteDataConfirm' : 'account.deleteAccountConfirm')}</p>
          <button
            type="button"
            className="btn btn--bad btn--block"
            onClick={() => {
              const which = confirm;
              setConfirm(null);
              void run(
                which === 'data' ? deleteServerData : deleteAccount,
                t(which === 'data' ? 'account.dataDeleted' : 'account.accountDeleted'),
              );
            }}
          >
            {t(confirm === 'data' ? 'account.deleteData' : 'account.deleteAccount')}
          </button>
          <button type="button" className="btn btn--block" onClick={() => setConfirm(null)}>
            {t('app.cancel')}
          </button>
        </Sheet>
      )}
    </div>
  );
}
