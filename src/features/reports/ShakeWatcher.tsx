import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { featureStrings } from '../../i18n/index.ts';
import { Sheet } from '../../components/Sheet.tsx';
import { listenForShake, loadShakeEnabled } from '../../services/shake.ts';

/**
 * Reporte al agitar el móvil (S45-R03). Solo si la persona lo activó en Ajustes. Agitar nunca envía nada:
 * solo pregunta si quiere reportar un problema.
 */
export function ShakeWatcher() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const enabled = useLiveQuery(() => loadShakeEnabled(), [], false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    return listenForShake(() => {
      void featureStrings().then(() => setOpen(true));
    });
  }, [enabled]);

  if (!open) return null;
  return (
    <Sheet title={t('reports.shakeTitle')} onClose={() => setOpen(false)}>
      <p>{t('reports.shakeBody')}</p>
      <button
        type="button"
        className="btn btn--primary btn--block"
        data-testid="shake-report"
        onClick={() => {
          setOpen(false);
          navigate('/report');
        }}
      >
        {t('screens.report')}
      </button>
      <button type="button" className="btn btn--ghost btn--block" onClick={() => setOpen(false)}>
        {t('app.cancel')}
      </button>
    </Sheet>
  );
}
