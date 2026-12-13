import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { Eagle } from '../../components/Eagle.tsx';

/** Estado honesto para pantallas de fases posteriores (PLAN F1 paso 10): explica qué será, sin datos simulados. */
export function ComingSoon({
  title,
  feature,
  phase,
  children,
}: {
  title: string;
  feature: string;
  phase: number;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="stack">
      <h1>{title}</h1>
      <div className="card stack center">
        <Eagle size={88} mood="thinking" />
        <p className="badge">{t('coming.title')}</p>
        <p>{t(`coming.features.${feature}`)}</p>
        <p className="note">{t('coming.body', { phase: t(`coming.phase${phase}`) })}</p>
      </div>
      {children}
      <Link className="btn btn--block" to="/learn">
        {t('coming.backToPath')}
      </Link>
    </div>
  );
}
