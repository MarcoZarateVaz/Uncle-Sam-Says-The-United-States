/**
 * Detector de agitado (S45-R03). Puro: recibe muestras del acelerómetro y dice cuándo hubo una sacudida deliberada.
 * Una sacudida son varios golpes fuertes y alternados en menos de un segundo; caminar o dejar el móvil sobre la mesa
 * no la activan. Tras detectarla, se ignora durante un tiempo para no repetir el aviso.
 */
export interface ShakeOptions {
  /** Desviación mínima de la gravedad (m/s²) para contar un golpe. */
  threshold: number;
  /** Golpes alternados necesarios dentro de la ventana. */
  peaks: number;
  windowMs: number;
  /** Separación mínima entre dos golpes contados. */
  gapMs: number;
  cooldownMs: number;
}

export const DEFAULT_SHAKE: ShakeOptions = { threshold: 14, peaks: 4, windowMs: 1200, gapMs: 90, cooldownMs: 8000 };

const GRAVITY = 9.81;

export interface Sample {
  x: number;
  y: number;
  z: number;
  /** Marca de tiempo en milisegundos. */
  t: number;
}

export function createShakeDetector(opts: Partial<ShakeOptions> = {}) {
  const o = { ...DEFAULT_SHAKE, ...opts };
  let peaks: { t: number; sign: number }[] = [];
  let quietUntil = -Infinity;
  /** Devuelve `true` en la muestra que completa una sacudida. */
  return function push(s: Sample): boolean {
    if (![s.x, s.y, s.z, s.t].every(Number.isFinite)) return false;
    if (s.t < quietUntil) return false;
    const mag = Math.hypot(s.x, s.y, s.z);
    const dev = mag - GRAVITY;
    if (Math.abs(dev) < o.threshold) return false;
    const last = peaks.at(-1);
    if (last && s.t - last.t < o.gapMs) return false;
    const sign = Math.sign(s.x + s.y + s.z) || 1;
    // Los golpes deben alternar de dirección: una caída o un golpe único no basta.
    if (last && last.sign === sign) {
      peaks = [{ t: s.t, sign }];
      return false;
    }
    peaks = [...peaks.filter((p) => s.t - p.t <= o.windowMs), { t: s.t, sign }];
    if (peaks.length >= o.peaks) {
      peaks = [];
      quietUntil = s.t + o.cooldownMs;
      return true;
    }
    return false;
  };
}
