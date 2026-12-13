import { useCallback, useEffect, useRef, useState } from 'react';
import type { RecognitionErrorKind, RecognitionSession } from '../../adapters/speech/types.ts';
import { micReducer, type MicEvent, type MicState } from '../../engines/speech/micState.ts';
import { asrSupported, listen } from '../../services/voice.ts';

export interface Heard {
  transcript: string;
  confidence: number | null;
  final: boolean;
}

/**
 * Micrófono de un ejercicio (S21). Se abre solo al pulsar, se cierra al terminar, cancelar
 * o desmontar, y nunca guarda audio (S53-R03).
 */
export function useMic() {
  const [state, setState] = useState<MicState>(() => (asrSupported() ? 'available' : 'unsupported'));
  const stateRef = useRef(state);
  const [heard, setHeard] = useState<Heard | null>(null);
  const [errorKind, setErrorKind] = useState<RecognitionErrorKind | null>(null);
  const session = useRef<RecognitionSession | null>(null);
  const dispatch = useCallback((ev: MicEvent) => {
    const next = micReducer(stateRef.current, ev);
    stateRef.current = next;
    setState(next);
  }, []);

  const start = useCallback(() => {
    if (stateRef.current === 'unsupported') return;
    setHeard(null);
    setErrorKind(null);
    dispatch({ type: 'request' });
    let gotFinal = false;
    session.current = listen({
      onStart: () => {
        dispatch({ type: 'granted' });
        dispatch({ type: 'start' });
      },
      onResult: (r) => {
        setHeard(r);
        if (r.final && r.transcript) {
          gotFinal = true;
          dispatch({ type: 'final' });
        }
      },
      onSpeechEnd: () => dispatch({ type: 'speechEnd' }),
      onError: (kind) => {
        setErrorKind(kind);
        if (kind === 'denied') dispatch({ type: 'denied' });
        else if (kind === 'aborted') dispatch({ type: 'cancel' });
        else dispatch({ type: 'error' });
      },
      onEnd: () => {
        session.current = null;
        // Terminó sin texto final: silencio o interrupción. Es técnico, nunca un fallo académico.
        if (!gotFinal && ['requesting', 'ready', 'listening', 'processing'].includes(stateRef.current)) {
          setErrorKind('no-speech');
          dispatch({ type: 'error' });
        }
      },
    });
  }, [dispatch]);

  const stop = useCallback(() => session.current?.stop(), []);
  const cancel = useCallback(() => {
    session.current?.abort();
    session.current = null;
    dispatch({ type: 'cancel' });
  }, [dispatch]);
  const reset = useCallback(() => {
    session.current?.abort();
    session.current = null;
    setHeard(null);
    setErrorKind(null);
    dispatch({ type: 'reset' });
  }, [dispatch]);

  useEffect(
    () => () => {
      session.current?.abort();
      session.current = null;
    },
    [],
  );

  return { state, heard, errorKind, start, stop, cancel, reset };
}
