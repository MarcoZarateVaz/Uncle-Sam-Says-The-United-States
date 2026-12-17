import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Radio } from '../../components/Radio.tsx';
import {
  FREQUENCIES,
  isValidTime,
  REMINDER_TYPES,
  type Frequency,
  type ReminderSettings,
} from '../../engines/notifications/reminders.ts';
import { addDays } from '../../engines/progress/streak.ts';
import { todayLocal } from '../../services/clock.ts';
import {
  loadReminderSettings,
  notificationPermission,
  requestNotificationPermission,
  saveReminderSettings,
  type PermissionState,
} from '../../services/reminders.ts';

/** Recordatorios (S46): se activan a propósito, se explican antes de pedir permiso y no prometen avisos con la app cerrada. */
export function NotificationsScreen() {
  const { t } = useTranslation();
  const [s, setS] = useState<ReminderSettings | null>(null);
  const [perm, setPerm] = useState<PermissionState>(notificationPermission());
  const [explain, setExplain] = useState(false);

  useEffect(() => {
    void loadReminderSettings().then(setS);
  }, []);
  if (!s) return <p className="muted">{t('app.loading')}</p>;

  // Se refleja al instante en pantalla y se guarda a continuación.
  const set = async (patch: Partial<ReminderSettings>) => {
    setS((prev) => (prev ? { ...prev, ...patch } : prev));
    await saveReminderSettings(patch);
  };
  const paused = s.pausedUntil !== null && todayLocal() <= s.pausedUntil;

  const allow = async () => {
    const p = await requestNotificationPermission();
    setPerm(p);
    await set({ system: p === 'granted' });
    setExplain(false);
  };

  return (
    <div className="stack">
      <h1>{t('screens.notifications')}</h1>
      <p>{t('reminders.intro')}</p>
      <label className="choice">
        <input
          type="checkbox"
          checked={s.enabled}
          onChange={(e) => void set({ enabled: e.target.checked })}
          data-testid="reminders-enabled"
        />
        <span>{t('reminders.enable')}</span>
      </label>
      <p className="note">{t('reminders.honest')}</p>

      {s.enabled && (
        <>
          <div className="field">
            <label htmlFor="rem-time">{t('reminders.time')}</label>
            <input
              id="rem-time"
              className="input"
              type="time"
              value={s.time}
              onChange={(e) => isValidTime(e.target.value) && void set({ time: e.target.value })}
              data-testid="reminders-time"
            />
          </div>
          <Radio<Frequency>
            legend={t('reminders.frequency')}
            name="rem-frequency"
            value={s.frequency}
            options={FREQUENCIES.map((f) => ({ value: f, label: t(`reminders.freq.${f}`) }))}
            onChange={(frequency) => void set({ frequency })}
          />
          <fieldset className="field">
            <legend>{t('reminders.categories')}</legend>
            <div className="choice-grid">
              {REMINDER_TYPES.map((k) => (
                <label key={k} className="choice">
                  <input
                    type="checkbox"
                    checked={s.types[k]}
                    onChange={(e) => void set({ types: { ...s.types, [k]: e.target.checked } })}
                    data-testid={`reminder-type-${k}`}
                  />
                  <span>{t(`reminders.type.${k}.title`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="field">
            <label htmlFor="rem-interview">{t('reminders.interviewDate')}</label>
            <input
              id="rem-interview"
              className="input"
              type="date"
              value={s.interviewDate ?? ''}
              onChange={(e) => void set({ interviewDate: e.target.value || null })}
            />
            <p className="note">{t('reminders.interviewHelp')}</p>
          </div>
          <label className="choice">
            <input type="checkbox" checked={s.sound} onChange={(e) => void set({ sound: e.target.checked })} />
            <span>{t('reminders.sound')}</span>
          </label>
          <section className="stack" aria-labelledby="rem-pause">
            <h2 id="rem-pause">{t('reminders.pauseTitle')}</h2>
            {paused ? (
              <>
                <p role="status" data-testid="reminders-paused">
                  {t('reminders.pausedUntil', { date: s.pausedUntil })}
                </p>
                <button type="button" className="btn btn--ghost" onClick={() => void set({ pausedUntil: null })}>
                  {t('reminders.resume')}
                </button>
              </>
            ) : (
              <p className="row">
                {[1, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    className="btn btn--ghost btn--inline"
                    onClick={() => void set({ pausedUntil: addDays(todayLocal(), days - 1) })}
                    data-testid={`reminders-pause-${days}`}
                  >
                    {t(days === 1 ? 'reminders.pause1' : 'reminders.pause7')}
                  </button>
                ))}
              </p>
            )}
          </section>
        </>
      )}

      <section className="stack" aria-labelledby="rem-system">
        <h2 id="rem-system">{t('reminders.systemTitle')}</h2>
        <p>{t('reminders.systemBody')}</p>
        {perm === 'unsupported' && <p className="note">{t('reminders.unsupported')}</p>}
        {perm === 'denied' && <p className="note">{t('reminders.denied')}</p>}
        {perm === 'granted' && (
          <label className="choice">
            <input type="checkbox" checked={s.system} onChange={(e) => void set({ system: e.target.checked })} />
            <span>{t('reminders.systemUse')}</span>
          </label>
        )}
        {perm === 'default' && !explain && (
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setExplain(true)}
            data-testid="reminders-system"
          >
            {t('reminders.systemAsk')}
          </button>
        )}
        {perm === 'default' && explain && (
          <div className="card stack" data-testid="reminders-explain">
            <p>{t('reminders.explain')}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => void allow()}
              data-testid="reminders-allow"
            >
              {t('reminders.allow')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setExplain(false)}>
              {t('reminders.notNow')}
            </button>
          </div>
        )}
      </section>
      <p className="note">{t('reminders.separate')}</p>
    </div>
  );
}
