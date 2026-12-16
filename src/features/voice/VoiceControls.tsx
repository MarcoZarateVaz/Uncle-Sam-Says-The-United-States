import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferences } from '../../app/data.ts';
import { useEmotion } from '../../app/character.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { alignWords, displayTokens, type Alignment, type WordState } from '../../engines/speech/align.ts';
import { MIC_OPEN } from '../../engines/speech/micState.ts';
import { onVoiceChange, speak, ttsSupported, voiceStatus } from '../../services/voice.ts';
import { IconMic, IconSpeaker } from '../../components/Icons.tsx';
import type { useMic } from './useMic.ts';

/** Botones de escuchar a velocidad normal y lenta (S23). Sin voz, lo dice y no bloquea. */
export function ListenButtons({ text, label }: { text: string; label?: string }) {
  const { t } = useTranslation();
  const prefs = usePreferences();
  const [status, setStatus] = useState(voiceStatus);
  useEffect(() => onVoiceChange(() => setStatus(voiceStatus())), []);
  if (!ttsSupported()) return <p className="note">{t('voice.noTts')}</p>;
  return (
    <div className="row listen-row" role="group" aria-label={label ?? t('voice.listen')}>
      <button
        type="button"
        className="btn btn--ghost btn--inline"
        onClick={() => void speak(text, { prefs })}
        disabled={status.listening}
      >
        <IconSpeaker size={20} />
        {t('voice.listen')}
      </button>
      <button
        type="button"
        className="btn btn--ghost btn--inline"
        onClick={() => void speak(text, { prefs, slow: true })}
        disabled={status.listening}
      >
        {t('voice.slow')}
      </button>
      {status.speaking && (
        <span className="visually-hidden" role="status">
          {t('voice.playing')}
        </span>
      )}
    </div>
  );
}

const SYMBOL: Record<WordState, string> = {
  match: '✓',
  different: '✗',
  partial: '≈',
  uncertain: '?',
  omitted: '–',
  extra: '+',
  pending: '',
};

/** Palabras con su estado: color, símbolo y texto (S22-R03); nunca solo color. */
export function KaraokeWords({
  alignment,
  target,
  onWord,
}: {
  alignment: Alignment | null;
  target: string;
  onWord?: (w: string) => void;
}) {
  const { t } = useTranslation();
  const words =
    alignment?.words ??
    displayTokens(target).map((w, i) => ({ expected: w, heard: null, state: 'pending' as WordState, index: i }));
  return (
    <p className="karaoke" lang="en" data-final={alignment?.final ?? false}>
      {words.map((w, i) => {
        const shown = w.state === 'extra' ? (w.heard ?? '') : w.expected;
        const label = `${shown}: ${t(`voice.word.${w.state}`)}${w.heard && w.state !== 'match' && w.state !== 'extra' ? `, ${t('voice.heardAs', { word: w.heard })}` : ''}`;
        const content = (
          <>
            <span aria-hidden="true">{shown}</span>
            {SYMBOL[w.state] && (
              <span className="karaoke__mark" aria-hidden="true">
                {SYMBOL[w.state]}
              </span>
            )}
            <span className="visually-hidden">{label}</span>
          </>
        );
        return onWord && w.state !== 'extra' ? (
          <button
            key={i}
            type="button"
            className="karaoke__word"
            data-state={w.state}
            onClick={() => onWord(w.expected)}
          >
            {content}
          </button>
        ) : (
          <span key={i} className="karaoke__word" data-state={w.state}>
            {content}
          </span>
        );
      })}
    </p>
  );
}

export function useAlignment(target: string | null, heard: ReturnType<typeof useMic>['heard']): Alignment | null {
  if (!target || !heard) return null;
  return alignWords(target, heard.transcript, { final: heard.final, confidence: heard.confidence });
}

/** Panel del micrófono: estado visible y anunciado, indicador de escucha y alternativa siempre a mano (S21). */
export function MicPanel({
  mic,
  alternative,
  onAlternative,
  children,
}: {
  mic: ReturnType<typeof useMic>;
  alternative: string;
  onAlternative: () => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const open = MIC_OPEN.includes(mic.state);
  const eagle = useEmotion('mic');
  const emit = eagle.emit;
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) emit('mic_on');
    else if (wasOpen.current) emit('mic_off');
    wasOpen.current = open;
  }, [open, emit]);
  const problem = mic.state === 'unsupported' || mic.state === 'denied' || mic.state === 'error';
  return (
    <div className="card stack mic" data-state={mic.state}>
      <div className="row mic__status">
        <Eagle size={44} emotion={open ? eagle.emotion : 'neutral'} enter={eagle.enter} />
        <span className="mic__dot" aria-hidden="true" data-on={mic.state === 'listening'} />
        <p role="status" aria-live="polite" className="mic__text" data-testid="mic-state">
          {t(`voice.state.${mic.state}`)}
          {mic.state === 'error' && mic.errorKind ? ` ${t(`voice.error.${mic.errorKind}`)}` : ''}
        </p>
      </div>
      {children}
      {mic.heard && (
        <p className="note">
          {mic.heard.final ? t('voice.heard') : t('voice.hearing')} <span lang="en">{mic.heard.transcript || '…'}</span>
        </p>
      )}
      {problem && (
        <p className="note">
          {t(
            mic.state === 'denied'
              ? 'voice.deniedHelp'
              : mic.state === 'unsupported'
                ? 'voice.unsupportedHelp'
                : 'voice.errorHelp',
          )}
        </p>
      )}
      <div className="row mic__actions">
        {open ? (
          <>
            <button type="button" className="btn btn--primary" onClick={mic.stop} disabled={mic.state !== 'listening'}>
              {t('voice.stop')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={mic.cancel}>
              {t('voice.cancel')}
            </button>
          </>
        ) : (
          mic.state !== 'unsupported' && (
            <button type="button" className="btn btn--primary" onClick={mic.start}>
              <IconMic size={20} />
              {mic.state === 'result' || mic.state === 'error' || mic.state === 'cancelled'
                ? t('voice.again')
                : t('voice.speak')}
            </button>
          )
        )}
        <button type="button" className="btn btn--ghost" onClick={onAlternative}>
          {alternative}
        </button>
      </div>
      <p className="note">{t('voice.privacy')}</p>
    </div>
  );
}
