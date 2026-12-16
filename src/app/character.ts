import { useCallback, useEffect, useRef, useState } from 'react';
import {
  initialEmotion,
  react,
  settle,
  type CharacterEvent,
  type EmotionState,
} from '../engines/characters/emotions.ts';
import { onVoiceChange, voiceStatus } from '../services/voice.ts';
import { usePreferences } from './data.ts';

/**
 * Conecta el motor de emociones con React (S08). La pantalla solo emite eventos
 * (`emit('correct')`); la lógica educativa no sabe nada de poses ni de animaciones.
 */
export function useEmotion(seed = 'eagle') {
  const prefs = usePreferences();
  const reduced =
    prefs?.motion === 'reduced' || Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [state, setState] = useState<EmotionState>(initialEmotion);
  const timer = useRef<number | undefined>(undefined);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const schedule = useCallback((s: EmotionState) => {
    window.clearTimeout(timer.current);
    if (s.until !== null) {
      timer.current = window.setTimeout(
        () => setState((cur) => settle(cur, Date.now())),
        Math.max(0, s.until - Date.now()) + 5,
      );
    }
  }, []);

  const emit = useCallback(
    (event: CharacterEvent) => {
      const next = react(stateRef.current, event, Date.now(), { seed, reduced });
      stateRef.current = next;
      setState(next);
      schedule(next);
    },
    [reduced, schedule, seed],
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { emotion: state.emotion, enter: state.enter, emit };
}

/** Sincronía básica con la síntesis de voz: el personaje habla mientras suena (S08-R03). */
export function useSpeechSync(emit: (e: CharacterEvent) => void) {
  const was = useRef(false);
  useEffect(() => {
    const sync = () => {
      const now = voiceStatus().speaking;
      if (now !== was.current) {
        was.current = now;
        emit(now ? 'speech_start' : 'speech_end');
      }
    };
    sync();
    return onVoiceChange(sync);
  }, [emit]);
}
