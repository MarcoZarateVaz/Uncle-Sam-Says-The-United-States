import { describe, expect, it } from 'vitest';
import { createShakeDetector, type Sample } from './shake.ts';

const rest = (t: number): Sample => ({ x: 0, y: 0, z: 9.81, t });
const hit = (t: number, dir: 1 | -1): Sample => ({ x: 22 * dir, y: 5, z: 9.81, t });

describe('detector de agitado (S45-R03)', () => {
  it('no se activa con el móvil quieto', () => {
    const push = createShakeDetector();
    for (let t = 0; t < 5000; t += 20) expect(push(rest(t))).toBe(false);
  });

  it('no se activa con un solo golpe ni con golpes en la misma dirección', () => {
    const one = createShakeDetector();
    expect(one(hit(0, 1))).toBe(false);
    const same = createShakeDetector();
    const out = [0, 150, 300, 450, 600].map((t) => same(hit(t, 1)));
    expect(out.some(Boolean)).toBe(false);
  });

  it('se activa con golpes alternados dentro de la ventana y luego guarda silencio', () => {
    const push = createShakeDetector();
    const out = [0, 150, 300, 450].map((t, i) => push(hit(t, i % 2 === 0 ? 1 : -1)));
    expect(out).toEqual([false, false, false, true]);
    // Cooldown: otra sacudida inmediata no vuelve a avisar.
    const again = [600, 750, 900, 1050].map((t, i) => push(hit(t, i % 2 === 0 ? 1 : -1)));
    expect(again.some(Boolean)).toBe(false);
    // Pasado el cooldown, vuelve a funcionar.
    const later = [9000, 9150, 9300, 9450].map((t, i) => push(hit(t, i % 2 === 0 ? 1 : -1)));
    expect(later.at(-1)).toBe(true);
  });

  it('no cuenta golpes demasiado lentos (fuera de la ventana)', () => {
    const push = createShakeDetector();
    const out = [0, 700, 1400, 2100].map((t, i) => push(hit(t, i % 2 === 0 ? 1 : -1)));
    expect(out.some(Boolean)).toBe(false);
  });

  it('ignora muestras no numéricas', () => {
    const push = createShakeDetector();
    expect(push({ x: NaN, y: 0, z: 0, t: 0 })).toBe(false);
  });
});
