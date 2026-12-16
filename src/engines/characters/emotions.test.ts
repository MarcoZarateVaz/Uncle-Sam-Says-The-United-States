import { describe, expect, it } from 'vitest';
import { CAST, ROLES, resolveExpression, validateCast, character } from './cast.ts';
import {
  CHARACTER_EVENTS,
  EMOTIONS,
  EVENT_RULES,
  answerEvent,
  followSpeech,
  initialEmotion,
  react,
  settle,
} from './emotions.ts';

describe('motor de emociones (S08)', () => {
  it('define las 19 emociones mínimas', () => {
    expect(EMOTIONS).toHaveLength(19);
    expect(new Set(EMOTIONS).size).toBe(19);
  });

  it('cada evento tiene reglas con emociones válidas', () => {
    for (const e of CHARACTER_EVENTS) {
      expect(EVENT_RULES[e].variants.length).toBeGreaterThan(0);
      for (const v of EVENT_RULES[e].variants) expect(EMOTIONS).toContain(v.emotion);
    }
  });

  it('respuesta correcta: celebración breve que vuelve a neutral', () => {
    let s = react(initialEmotion(), 'correct', 1000, { seed: 'a' });
    expect(['happy', 'clapping', 'proud']).toContain(s.emotion);
    expect(s.until).toBe(2600);
    s = settle(s, 2600);
    expect(s.emotion).toBe('neutral');
  });

  it('respuesta incorrecta: reacción comprensiva, nunca de castigo', () => {
    const s = react(initialEmotion(), 'incorrect', 0, { seed: 'a' });
    expect(['understanding', 'motivating']).toContain(s.emotion);
  });

  it('racha de aciertos consecutivos dispara entusiasmo', () => {
    expect(answerEvent(true, 1)).toBe('correct');
    expect(answerEvent(true, 3)).toBe('correct_streak');
    expect(answerEvent(false, 3)).toBe('incorrect');
    expect(react(initialEmotion(), 'correct_streak', 0).emotion).toMatch(/celebrating|clapping/);
  });

  it('una reacción de menor prioridad no interrumpe a una de mayor', () => {
    const level = react(initialEmotion(), 'level_up', 0, { seed: 'x' });
    const after = react(level, 'correct', 500, { seed: 'x' });
    expect(after.emotion).toBe(level.emotion);
    expect(react(level, 'correct', 3300, { seed: 'x' }).priority).toBe(EVENT_RULES.correct.priority);
  });

  it('micrófono activo: escucha en bucle hasta que se apaga', () => {
    let s = react(initialEmotion(), 'mic_on', 0);
    expect(s.emotion).toBe('listening');
    expect(settle(s, 60_000).emotion).toBe('listening');
    s = react(s, 'correct', 100); // no la interrumpe
    expect(s.emotion).toBe('listening');
    s = react(s, 'mic_off', 200);
    expect(s.emotion).toBe('thinking');
  });

  it('reproducción de voz: habla y suelta al terminar (sincronía básica)', () => {
    let s = followSpeech(initialEmotion(), true, 0);
    expect(s.emotion).toBe('speaking');
    expect(followSpeech(s, true, 10)).toBe(s);
    s = followSpeech(s, false, 20);
    expect(s.emotion).toBe('neutral');
  });

  it('cofre, logro, nivel, entrevista y regreso tienen reacción propia', () => {
    expect(react(initialEmotion(), 'chest', 0).emotion).toBe('surprised');
    expect(react(initialEmotion(), 'interview_start', 0).emotion).toBe('focused');
    expect(['waving', 'happy']).toContain(react(initialEmotion(), 'return_after_absence', 0).emotion);
    expect(['celebrating', 'proud']).toContain(react(initialEmotion(), 'achievement', 0).emotion);
  });

  it('variantes aleatorias controladas: misma semilla, misma secuencia; nunca repite seguida', () => {
    const run = (seed: string) => {
      let s = initialEmotion();
      const out: string[] = [];
      for (let i = 0; i < 12; i++) {
        s = react(settle(s, i * 5000), 'correct', i * 5000, { seed });
        out.push(s.emotion);
      }
      return out;
    };
    expect(run('s1')).toEqual(run('s1'));
    const seq = run('s2');
    for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
    expect(new Set(seq).size).toBeGreaterThan(1);
  });

  it('movimiento reducido conserva la emoción pero quita entradas animadas', () => {
    const s = react(initialEmotion(), 'level_up', 0, { reduced: true });
    expect(s.enter).toBe('none');
    expect(s.exit).toBe('none');
    expect(s.emotion).not.toBe('neutral');
  });
});

describe('reparto de personajes (S07)', () => {
  it('9 personajes con los campos de S07 y reparto coherente', () => {
    expect(CAST).toHaveLength(9);
    expect(validateCast()).toBeNull();
    expect(new Set(CAST.map((c) => c.role))).toEqual(new Set(ROLES));
    for (const c of CAST) {
      expect(c.voice.rate).toBeGreaterThan(0);
      expect(c.dialogueKeys.length).toBeGreaterThan(0);
      expect(c.provisional).toBe(true);
    }
  });

  it('el águila lleva las 19 expresiones y el resto cae a la más cercana', () => {
    expect(character('eagle')!.expressions).toHaveLength(19);
    const historian = character('historian')!;
    for (const e of EMOTIONS) expect(historian.expressions).toContain(resolveExpression(historian, e));
  });

  it('un personaje nuevo se añade solo con configuración', () => {
    const extra = { ...CAST[1]!, id: 'new-one' };
    expect(validateCast([...CAST, extra])).toBeNull();
    expect(validateCast([...CAST, CAST[0]!])).toMatch(/repetido/);
    expect(validateCast([{ ...CAST[0]!, expressions: ['happy'] }])).toMatch(/neutral/);
  });
});
