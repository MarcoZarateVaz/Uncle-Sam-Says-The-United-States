import { describe, expect, it } from 'vitest';
import { evaluate, evaluateSelection } from './evaluate.ts';
import { tokenize } from './normalize.ts';

const supreme = [{ id: 'constitution', answers: ['the Constitution', 'U.S. Constitution'] }];
const gov = [
  { id: 'republic', answers: ['Republic'] },
  { id: 'cbfr', answers: ['Constitution-based federal republic'] },
  { id: 'rd', answers: ['Representative democracy'] },
];
const rights = [
  { id: 'life', answers: ['Life'] },
  { id: 'liberty', answers: ['Liberty', 'freedom'] },
  { id: 'poh', answers: ['Pursuit of happiness'] },
];
const civ = (answer: string, concepts = supreme, requiredCount = 1, knownWrong: string[] = []) =>
  evaluate({ policy: 'civics', answer, concepts, requiredCount, knownWrong });

describe('normalización (S20)', () => {
  it('quita mayúsculas, puntuación, artículos y expande contracciones y números', () => {
    expect(tokenize("It's the CONSTITUTION!!")).toEqual(['constitution']);
    expect(tokenize("don't")).toEqual(['do', 'not']);
    expect(tokenize('twenty-seven')).toEqual(['27']);
    expect(tokenize('July 4th')).toEqual(['month7', '4']);
  });
});

describe('verdaderos positivos', () => {
  it.each([
    'The Constitution',
    'constitution',
    'the U.S. Constitution.',
    '  THE constitution  ',
    'It is the Constitution',
  ])('acepta «%s»', (a) => {
    expect(civ(a).outcome).toBe('correct');
  });
  it('acepta cualquiera de las alternativas válidas', () => {
    expect(civ('representative democracy', gov).outcome).toBe('correct');
    expect(civ('a republic', gov).outcome).toBe('correct');
  });
  it('acepta números en cifras o en palabras', () => {
    const am = [{ id: '27', answers: ['Twenty-seven (27)', '27'] }];
    expect(civ('27', am).outcome).toBe('correct');
    expect(civ('twenty seven', am).outcome).toBe('correct');
  });
});

describe('falsos positivos que deben rechazarse (S12)', () => {
  it('una negación no es un acierto', () => {
    expect(civ("It's not the Constitution").outcome).toBe('incorrect');
    expect(civ("I don't think it is the Constitution").outcome).toBe('ambiguous');
  });
  it('una palabra en común no basta', () => {
    expect(civ('the Declaration of Independence').outcome).toBe('incorrect');
    expect(civ('federal', gov).outcome).not.toBe('correct');
    expect(civ('democracy', gov).outcome).not.toBe('correct');
  });
  it('mezclar una válida con una incorrecta conocida es ambiguo', () => {
    const r = civ('the Constitution or the Declaration of Independence', supreme, 1, [
      'the Declaration of Independence',
    ]);
    expect(r.outcome).toBe('ambiguous');
  });
  it('vacío no es evaluable', () => {
    expect(civ('   ').outcome).toBe('not_evaluable');
  });
  it('un número distinto no es correcto', () => {
    expect(civ('26', [{ id: '27', answers: ['27'] }]).outcome).toBe('incorrect');
  });
});

describe('conceptos distintos (S12)', () => {
  it('dos conceptos distintos cumplen una pregunta que exige dos', () => {
    expect(civ('life and liberty', rights, 2).outcome).toBe('correct');
  });
  it('dos formulaciones del mismo concepto cuentan una vez', () => {
    const r = civ('liberty and freedom', rights, 2);
    expect(r.outcome).toBe('incomplete');
    expect(r.matchedConceptIds).toEqual(['liberty']);
  });
  it('uno de dos es incompleto', () => {
    expect(civ('the pursuit of happiness', rights, 2).outcome).toBe('incomplete');
  });
});

describe('políticas distintas por modalidad (S20)', () => {
  it('escritura exige la frase exacta salvo mayúsculas y punto final', () => {
    const c = [{ id: 's', answers: ['The President lives in the White House.'] }];
    expect(
      evaluate({ policy: 'writing', answer: 'the president lives in the white house', concepts: c, requiredCount: 1 })
        .outcome,
    ).toBe('correct');
    expect(
      evaluate({ policy: 'writing', answer: 'The President live in the White House', concepts: c, requiredCount: 1 })
        .outcome,
    ).toBe('incorrect');
  });
});

describe('selección múltiple', () => {
  const map = { a: 'life', b: 'liberty', c: 'poh' };
  it('exige conceptos válidos y suficientes', () => {
    expect(evaluateSelection(['a', 'b'], map, 2).outcome).toBe('correct');
    expect(evaluateSelection(['a'], map, 2).outcome).toBe('incomplete');
    expect(evaluateSelection(['a', 'x'], map, 2).outcome).toBe('incorrect');
    expect(evaluateSelection([], map, 2).outcome).toBe('not_evaluable');
  });
});
