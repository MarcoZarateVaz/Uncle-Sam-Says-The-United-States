import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { governmentNeedsReview, governmentOn } from '../../content/index.ts';
import { saveLocation } from '../../services/profile.ts';
import { useLocationProfile } from '../../app/data.ts';

/** Mi estado (S13). Solo estado y representante; los nombres se muestran únicamente si están verificados. */
export function MyStateScreen() {
  const { t } = useTranslation();
  const location = useLocationProfile();
  const [saved, setSaved] = useState(false);
  if (location === undefined) return <p className="muted">{t('app.loading')}</p>;
  const stateId = location?.stateId ?? '';
  const government = governmentOn();
  const state = government.states.find((s) => s.id === stateId);
  const verified = state?.validationStatus === 'verified';
  const flash = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };
  return (
    <div className="stack">
      <h1>{t('myState.title')}</h1>
      <div className="field">
        <label htmlFor="my-state">{t('myState.choose')}</label>
        <select
          id="my-state"
          className="select"
          value={stateId}
          onChange={(e) => {
            void saveLocation({ stateId: e.target.value || null }).then(flash);
          }}
        >
          <option value="">{t('myState.none')}</option>
          {government.states.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      {state && (
        <dl className="card stack">
          <div>
            <dt className="note">{t('myState.capital')}</dt>
            <dd>{state.capital ?? t('myState.notVerified')}</dd>
          </div>
          <div>
            <dt className="note">{t('myState.governor')}</dt>
            <dd>{state.governor ?? t('myState.notVerified')}</dd>
          </div>
          <div>
            <dt className="note">{t('myState.senators')}</dt>
            <dd>{state.senators.length ? state.senators.join(', ') : t('myState.notVerified')}</dd>
          </div>
        </dl>
      )}
      {state && !verified && <p className="notice">{t('myState.pendingData')}</p>}
      <div className="field">
        <label htmlFor="rep">{t('myState.representative')}</label>
        <input
          id="rep"
          className="input"
          lang="en"
          defaultValue={location?.representative ?? ''}
          aria-describedby="rep-help"
          onBlur={(e) => {
            void saveLocation({ representative: e.target.value.trim() || null }).then(flash);
          }}
        />
        <p id="rep-help" className="note">
          {t('myState.representativeHelp')}
        </p>
      </div>
      <p className="row">
        <a
          href="https://www.house.gov/representatives/find-your-representative"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('myState.findOfficial')}
        </a>
      </p>
      <p className="row">
        <a href="https://www.senate.gov/senators/senators-contact.htm" target="_blank" rel="noopener noreferrer">
          {t('myState.senateSite')}
        </a>
      </p>
      <p className="note">{t('myState.lastCheck', { version: government.versionId })}</p>
      {government.verifiedAt && (
        <p className="note" data-testid="gov-verified-on">
          {t('myState.verifiedOn', { date: government.verifiedAt })}
        </p>
      )}
      {governmentNeedsReview() && (
        <p className="notice" role="note" data-testid="gov-reverify">
          {t('myState.reverify')}
        </p>
      )}
      <p role="status" className="note">
        {saved ? t('myState.saved') : ''}
      </p>
    </div>
  );
}
