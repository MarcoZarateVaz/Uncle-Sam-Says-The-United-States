import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconMic } from '../../components/Icons.tsx';
import { MicPanel, useAlignment } from './VoiceControls.tsx';
import { useMic } from './useMic.ts';

export interface Spoken {
  transcript: string;
  confidence: number | null;
}

/**
 * Responder hablando (S39, S40): abre el micrófono solo al pedirlo y, al terminar, pasa lo oído al cuadro de
 * respuesta para que la persona lo revise y lo envíe. Escribir siempre sigue disponible; sin micrófono o sin permiso
 * se explica y no penaliza. No guarda audio (S53-R03).
 */
export function VoiceAnswer({ onHeard }: { onHeard: (s: Spoken) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const mic = useMic();
  const last = useRef('');
  const heard = mic.heard;
  useEffect(() => {
    if (heard?.final && heard.transcript && heard.transcript !== last.current) {
      last.current = heard.transcript;
      onHeard({ transcript: heard.transcript, confidence: heard.confidence });
    }
  }, [heard, onHeard]);
  if (!open) {
    return (
      <button
        type="button"
        className="btn btn--ghost btn--inline"
        onClick={() => setOpen(true)}
        data-testid="voice-open"
      >
        <IconMic size={18} />
        {t('conversation.useVoice')}
      </button>
    );
  }
  return (
    <div className="stack stack--tight" data-testid="voice-panel">
      <MicPanel
        mic={mic}
        alternative={t('conversation.typeInstead')}
        onAlternative={() => {
          mic.cancel();
          setOpen(false);
        }}
      />
      <p className="note">{t('conversation.voiceReview')}</p>
    </div>
  );
}

/**
 * Repetir en voz alta lo que dijo el personaje (S39): el reconocimiento se compara palabra por palabra con la frase.
 * Es práctica de pronunciación aproximada: no se inventan puntuaciones fonéticas (S22-R06) y un fallo técnico no cuenta.
 */
export function RepeatAfter({ target }: { target: string }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const mic = useMic();
  const alignment = useAlignment(target, mic.heard);
  if (!open) {
    return (
      <button
        type="button"
        className="btn btn--ghost btn--inline"
        onClick={() => setOpen(true)}
        data-testid="repeat-open"
      >
        <IconMic size={18} />
        {t('conversation.repeat')}
      </button>
    );
  }
  return (
    <div className="stack stack--tight" data-testid="repeat-panel">
      <MicPanel
        mic={mic}
        alternative={t('conversation.typeInstead')}
        onAlternative={() => {
          mic.cancel();
          setOpen(false);
        }}
      >
        {alignment?.final && (
          <p className="note" data-testid="repeat-score">
            {t('practice.score', { matched: alignment.matched, total: alignment.total })}
          </p>
        )}
      </MicPanel>
    </div>
  );
}
