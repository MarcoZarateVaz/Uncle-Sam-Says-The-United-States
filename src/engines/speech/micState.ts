/** Diez estados mínimos del micrófono (S21-R02) y sus transiciones. Puro y sin efectos. */
export type MicState =
  | 'available'
  | 'unsupported'
  | 'requesting'
  | 'denied'
  | 'ready'
  | 'listening'
  | 'processing'
  | 'result'
  | 'error'
  | 'cancelled';

export type MicEvent =
  | { type: 'detect'; supported: boolean }
  | { type: 'request' }
  | { type: 'granted' }
  | { type: 'denied' }
  | { type: 'start' }
  | { type: 'speechEnd' }
  | { type: 'final' }
  | { type: 'error' }
  | { type: 'cancel' }
  | { type: 'reset' };

/** Estados en los que el micrófono está abierto: el indicador debe verse y la síntesis debe callar (S23-R03, S53-R03). */
export const MIC_OPEN: readonly MicState[] = ['requesting', 'ready', 'listening', 'processing'];

export function micReducer(state: MicState, ev: MicEvent): MicState {
  if (state === 'unsupported' && ev.type !== 'detect') return state;
  switch (ev.type) {
    case 'detect':
      return ev.supported ? 'available' : 'unsupported';
    case 'request':
      return ['available', 'result', 'error', 'cancelled', 'denied'].includes(state) ? 'requesting' : state;
    case 'granted':
      return state === 'requesting' ? 'ready' : state;
    case 'denied':
      return 'denied';
    case 'start':
      return state === 'ready' || state === 'requesting' ? 'listening' : state;
    case 'speechEnd':
      return state === 'listening' ? 'processing' : state;
    case 'final':
      return state === 'listening' || state === 'processing' ? 'result' : state;
    case 'error':
      return MIC_OPEN.includes(state) ? 'error' : state;
    case 'cancel':
      return MIC_OPEN.includes(state) ? 'cancelled' : state;
    case 'reset':
      return state === 'denied' ? 'denied' : 'available';
  }
}

/** Un fallo técnico de voz nunca es un fallo académico (S21, S24). */
export function isTechnicalFailure(state: MicState): boolean {
  return state === 'unsupported' || state === 'denied' || state === 'error';
}
