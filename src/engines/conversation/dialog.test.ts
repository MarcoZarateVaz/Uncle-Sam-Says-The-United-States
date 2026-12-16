import { describe, expect, it } from 'vitest';
import scenariosJson from './scenarios.data.json';
import { answer, matchAccept, MAX_ATTEMPTS, newDialog, summarize, validateScenario, type Scenario } from './dialog.ts';

const scenarios = scenariosJson as unknown as Scenario[];
const get = (id: string) => scenarios.find((s) => s.id === id)!;

describe('escenarios', () => {
  it('son 8, con niveles 1 a 3 y árboles coherentes', () => {
    expect(scenarios).toHaveLength(8);
    expect(new Set(scenarios.map((s) => s.level))).toEqual(new Set([1, 2, 3]));
    for (const s of scenarios) expect(validateScenario(s)).toEqual([]);
  });

  it('cada primera opción se puede tocar y completa la conversación sin fallar', () => {
    for (const s of scenarios) {
      let st = newDialog(s);
      for (let i = 0; i < 10 && st.node; i++) {
        const r = answer(s, st, s.nodes[st.node]!.options[0]!);
        expect(r.kind).toBe('accepted');
        st = r.state;
      }
      expect(st.node).toBeNull();
      expect(summarize(st).firstTry).toBe(st.history.length);
    }
  });
});

describe('respuestas', () => {
  const s = get('greetings');
  it('acepta variantes válidas y rechaza lo negado o vacío', () => {
    const node = s.nodes.a!;
    expect(matchAccept(node, "I'm doing well, thank you.", [])).toBeTruthy();
    expect(matchAccept(node, 'FINE!!', [])).toBeTruthy();
    expect(matchAccept(node, "I'm not fine", [])).toBeUndefined();
    expect(matchAccept(node, '   ', [])).toBeUndefined();
    expect(matchAccept(node, 'banana', [])).toBeUndefined();
  });

  it('un fallo permite reintentar y el segundo recupera con el modelo y sigue', () => {
    let st = newDialog(s);
    const r1 = answer(s, st, 'banana');
    expect(r1.kind).toBe('retry');
    st = r1.state;
    const r2 = answer(s, st, 'apple');
    expect(MAX_ATTEMPTS).toBe(2);
    expect(r2.kind).toBe('recovered');
    if (r2.kind === 'recovered') expect(r2.model).toBe(s.nodes.a!.model);
    expect(r2.state.node).toBe('b');
    expect(r2.state.history[0]).toMatchObject({ result: 'recovered', attempts: 2 });
  });

  it('el resumen separa aciertos a la primera, recuperadas y habilidades', () => {
    let st = newDialog(s);
    st = answer(s, st, 'good').state;
    st = answer(s, answer(s, st, 'x').state, 'y').state;
    const sum = summarize(st);
    expect(sum).toMatchObject({ turns: 2, firstTry: 1, recovered: 1 });
    expect(sum.bySkill.listening).toEqual({ turns: 1, firstTry: 1 });
    expect(sum.bySkill.speaking).toEqual({ turns: 1, firstTry: 0 });
  });

  it('marca las respuestas dadas hablando y las cuenta en el resumen', () => {
    let st = newDialog(s);
    st = answer(s, st, 'good', { voice: true }).state;
    st = answer(s, st, 'yes I am ready').state;
    expect(st.history.map((h) => h.voice ?? false)).toEqual([true, false]);
    expect(summarize(st).voice).toBe(1);
  });

  it('las condiciones usan las banderas activadas antes', () => {
    const cond: Scenario = {
      id: 't',
      level: 1,
      title: { en: 't', es: 't' },
      start: 'a',
      nodes: {
        a: {
          id: 'a',
          say: 'q',
          options: ['red'],
          skill: 'vocabulary',
          model: 'red',
          accepts: [{ id: 'r', phrases: ['red'], next: 'b', sets: ['red'] }],
        },
        b: {
          id: 'b',
          say: 'q2',
          options: ['again'],
          skill: 'vocabulary',
          model: 'again',
          accepts: [{ id: 'x', phrases: ['again'], next: null, requires: ['red'] }],
        },
      },
    };
    expect(validateScenario(cond)).toEqual([]);
    const st = answer(cond, newDialog(cond), 'red').state;
    expect(st.flags).toEqual(['red']);
    expect(answer(cond, st, 'again').kind).toBe('accepted');
    expect(answer(cond, { ...st, flags: [] }, 'again').kind).toBe('retry');
  });

  it('detecta árboles rotos', () => {
    const broken: Scenario = {
      id: 'b',
      level: 1,
      title: { en: '', es: '' },
      start: 'a',
      nodes: {
        a: {
          id: 'a',
          say: '',
          options: ['x'],
          skill: 'vocabulary',
          model: 'x',
          accepts: [{ id: 'k', phrases: ['x'], next: 'zzz' }],
        },
        o: { id: 'o', say: '', options: [], skill: 'vocabulary', model: '', accepts: [] },
      },
    };
    const errs = validateScenario(broken);
    expect(errs.some((e) => e.includes('inexistente'))).toBe(true);
    expect(errs.some((e) => e.includes('huérfano'))).toBe(true);
  });
});
