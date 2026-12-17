import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { featureStrings } from '../../i18n/index.ts';
import { useTranslation } from 'react-i18next';
import type { Reminder, ReminderType } from '../../engines/notifications/reminders.ts';
import { loadReminderSettings, markShown, pendingReminders, showSystemNotification } from '../../services/reminders.ts';

export const REMINDER_ROUTE: Record<ReminderType, string> = {
  daily_study: '/learn',
  streak: '/streak',
  reviews: '/practice',
  missions: '/missions',
  new_units: '/learn',
  weekly_goal: '/learn',
  interview: '/interview',
  recommendation: '/practice',
  achievements: '/medals',
  rewards: '/missions',
};

/**
 * Aviso dentro de la app (S46). Se evalúa al abrir, al volver a la pestaña y cada minuto mientras la app esté abierta.
 * Si la persona activó las notificaciones del sistema y la app sigue viva en segundo plano, se envía también una; no hay
 * promesa de avisos con la app cerrada.
 */
export function ReminderBanner() {
  const { t } = useTranslation();
  const [items, setItems] = useState<Reminder[]>([]);

  const check = useCallback(async () => {
    const due = await pendingReminders();
    if (due.length > 0) await featureStrings();
    if (due.length === 0) return setItems([]);
    const s = await loadReminderSettings();
    if (s.system && document.visibilityState === 'hidden') {
      for (const r of due.slice(0, 3)) {
        const ok = await showSystemNotification(
          t(`reminders.type.${r.type}.title`),
          t(`reminders.type.${r.type}.body`, r.params),
          r.key,
          !s.sound,
        );
        if (ok) await markShown([r.key]);
      }
      return setItems((await pendingReminders()).slice(0, 1));
    }
    setItems(due.slice(0, 1));
  }, [t]);

  useEffect(() => {
    const first = window.setTimeout(() => void check(), 0);
    const onVisible = () => document.visibilityState === 'visible' && void check();
    document.addEventListener('visibilitychange', onVisible);
    const timer = window.setInterval(() => void check(), 60_000);
    return () => {
      window.clearTimeout(first);
      document.removeEventListener('visibilitychange', onVisible);
      window.clearInterval(timer);
    };
  }, [check]);

  const first = items[0];
  if (!first) return null;
  const dismiss = async () => {
    await markShown([first.key]);
    setItems([]);
    void check();
  };
  return (
    <aside className="notice" role="status" aria-label={t('reminders.label')} data-testid="reminder-banner">
      <p>
        <strong>{t(`reminders.type.${first.type}.title`)}</strong>{' '}
        {t(`reminders.type.${first.type}.body`, first.params)}
      </p>
      <p className="row">
        <Link to={REMINDER_ROUTE[first.type]} className="btn btn--primary btn--inline" onClick={() => void dismiss()}>
          {t('reminders.open')}
        </Link>
        <button
          type="button"
          className="btn btn--ghost btn--inline"
          onClick={() => void dismiss()}
          data-testid="reminder-dismiss"
        >
          {t('reminders.dismiss')}
        </button>
      </p>
    </aside>
  );
}
