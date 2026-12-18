import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { savePreferences, requestPersistence } from '../../services/profile.ts';
import { backupFileName, deleteAllData, exportBackup, importBackup } from '../../services/backup.ts';
import { ACCOUNTS_ENABLED } from '../../config/account.ts';
import { useLocale, usePreferences } from '../../app/data.ts';
import { LanguageList } from '../../components/LanguageSwitcher.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { Radio } from '../../components/Radio.tsx';
import { loadShakeEnabled, requestMotionPermission, saveShakeEnabled, shakeAvailable } from '../../services/shake.ts';
import type { Preferences } from '../../database/db.ts';

export function SettingsScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const prefs = usePreferences();
  const set = (patch: Partial<Omit<Preferences, 'profileId'>>) => void savePreferences(patch, locale);
  const shake = useLiveQuery(() => loadShakeEnabled(), []);
  const [shakeLocal, setShakeLocal] = useState<boolean | null>(null);
  const [shakeDenied, setShakeDenied] = useState(false);
  const toggleShake = async (on: boolean) => {
    setShakeDenied(false);
    setShakeLocal(on); // la casilla cambia al instante; el permiso y el guardado son asíncronos
    // En iOS el permiso del movimiento se pide aquí, desde el gesto de la persona.
    if (on && !(await requestMotionPermission())) {
      setShakeLocal(false);
      return setShakeDenied(true);
    }
    await saveShakeEnabled(on);
  };
  return (
    <div className="stack">
      <h1>{t('settings.title')}</h1>
      <section className="stack" aria-labelledby="lang-h">
        <h2 id="lang-h">{t('profile.language')}</h2>
        <LanguageList />
      </section>
      <section className="stack" aria-labelledby="look-h">
        <h2 id="look-h">{t('settings.appearance')}</h2>
        <Radio
          legend={t('settings.theme')}
          name="theme"
          value={prefs?.theme ?? 'system'}
          options={(['system', 'light', 'dark'] as const).map((v) => ({ value: v, label: t(`settings.themes.${v}`) }))}
          onChange={(theme) => set({ theme })}
        />
        <Radio
          legend={t('settings.textSize')}
          name="text"
          value={prefs?.textSize ?? 'normal'}
          options={(['normal', 'large', 'xlarge'] as const).map((v) => ({
            value: v,
            label: t(`settings.textSizes.${v}`),
          }))}
          onChange={(textSize) => set({ textSize })}
        />
        <Radio
          legend={t('settings.motion')}
          name="motion"
          value={prefs?.motion ?? 'system'}
          options={(['system', 'reduced'] as const).map((v) => ({ value: v, label: t(`settings.motionOptions.${v}`) }))}
          onChange={(motion) => set({ motion })}
        />
      </section>
      <section className="stack" aria-labelledby="fx-h">
        <h2 id="fx-h">{t('settings.feedback')}</h2>
        <Radio
          legend={t('settings.sound')}
          name="sound"
          value={prefs?.sound ? 'on' : 'off'}
          options={(['off', 'on'] as const).map((v) => ({ value: v, label: t(`settings.onOff.${v}`) }))}
          onChange={(v) => set({ sound: v === 'on' })}
        />
        <Radio
          legend={t('settings.haptics')}
          name="haptics"
          value={prefs?.haptics ? 'on' : 'off'}
          options={(['off', 'on'] as const).map((v) => ({ value: v, label: t(`settings.onOff.${v}`) }))}
          onChange={(v) => set({ haptics: v === 'on' })}
        />
        <p className="row">
          <Link to="/settings/voice" className="btn btn--ghost btn--inline">
            {t('screens.voice')}
          </Link>
          <Link to="/settings/audio" className="btn btn--ghost btn--inline">
            {t('screens.audio')}
          </Link>
        </p>
      </section>
      <section className="stack" aria-labelledby="help-h">
        <h2 id="help-h">{t('screens.help')}</h2>
        <p className="row">
          <Link to="/report" className="btn btn--ghost btn--inline" data-testid="settings-report">
            {t('screens.report')}
          </Link>
          <Link to="/reports" className="btn btn--ghost btn--inline">
            {t('screens.reports')}
          </Link>
          <Link
            to="/settings/notifications"
            className="btn btn--ghost btn--inline"
            data-testid="settings-notifications"
          >
            {t('screens.notifications')}
          </Link>
          <Link to="/help" className="btn btn--ghost btn--inline">
            {t('screens.help')}
          </Link>
        </p>
        <div className="stack">
          <label className="choice" data-testid="shake-toggle-label">
            <input
              type="checkbox"
              data-testid="settings-shake"
              checked={shakeLocal ?? shake === true}
              disabled={!shakeAvailable()}
              onChange={(e) => void toggleShake(e.target.checked)}
            />
            <span>{t('reports.shakeSetting')}</span>
          </label>
          <p className="note">{shakeAvailable() ? t('reports.shakeNote') : t('reports.shakeUnavailable')}</p>
          {shakeDenied && <p role="alert">{t('reports.shakeDenied')}</p>}
        </div>
      </section>
    </div>
  );
}

/** Gestión de datos (S51, S53): exportar, importar con validación y borrar con confirmación. */
export function DataScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    void requestPersistence().then(setPersisted);
  }, []);
  const doExport = async () => {
    const backup = await exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 1)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName(backup.exportedAt);
    a.click();
    URL.revokeObjectURL(url);
  };
  const doImport = async (file: File) => {
    const res = await importBackup(await file.text());
    setStatus(res.ok ? t('settings.importOk') : t('settings.importFail'));
  };
  return (
    <div className="stack">
      <h1>{t('settings.dataTitle')}</h1>
      <p>{t('settings.dataBody')}</p>
      {persisted !== null && <p className="note">{persisted ? t('settings.persisted') : t('settings.notPersisted')}</p>}
      <button type="button" className="btn btn--primary btn--block" onClick={() => void doExport()}>
        {t('settings.export')}
      </button>
      <button type="button" className="btn btn--block" onClick={() => fileRef.current?.click()}>
        {t('settings.import')}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void doImport(f);
          e.target.value = '';
        }}
      />
      <button type="button" className="btn btn--bad btn--block" onClick={() => setConfirm(true)}>
        {t('settings.delete')}
      </button>
      <p role="status" className="note">
        {status}
      </p>
      {confirm && (
        <Sheet title={t('settings.delete')} onClose={() => setConfirm(false)}>
          <p>{t('settings.deleteConfirm')}</p>
          <button
            type="button"
            className="btn btn--bad btn--block"
            onClick={() => {
              // Con cuenta, borrar solo este dispositivo y seguir conectado lo traería de vuelta: se sale de la cuenta.
              void deleteAllData()
                .then(() =>
                  ACCOUNTS_ENABLED ? import('../../services/account.ts').then((m) => m.signOut()) : undefined,
                )
                .catch(() => undefined)
                .then(() => navigate('/welcome', { replace: true }));
            }}
          >
            {t('settings.delete')}
          </button>
          <button type="button" className="btn btn--block" onClick={() => setConfirm(false)}>
            {t('app.cancel')}
          </button>
        </Sheet>
      )}
    </div>
  );
}
