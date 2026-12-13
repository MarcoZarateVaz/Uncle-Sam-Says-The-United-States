import { stripDiacritics } from '../assessment/normalize.ts';

/**
 * Alineación palabra a palabra para el seguimiento tipo karaoke (S22).
 * Tokeniza, normaliza y alinea con programación dinámica (Levenshtein sobre palabras):
 * coincidencias, sustituciones, omisiones e inserciones. Solo mide la transcripción:
 * no dice nada de fonemas, entonación ni fluidez (S22-R06).
 */
export type WordState = 'match' | 'different' | 'partial' | 'uncertain' | 'omitted' | 'extra' | 'pending';

export interface AlignedWord {
  /** Palabra esperada tal como se muestra (con mayúsculas y signos). Vacía si es adicional. */
  expected: string;
  /** Palabra reconocida, o null si se omitió o aún no llegó. */
  heard: string | null;
  state: WordState;
  /** Índice en la frase esperada; null para palabras adicionales. */
  index: number | null;
}

export interface Alignment {
  words: AlignedWord[];
  matched: number;
  total: number;
  /** Proporción de palabras esperadas reconocidas igual (exactitud de transcripción). */
  transcriptionAccuracy: number;
  /** El resultado aún puede cambiar (transcripción parcial). */
  final: boolean;
  /** Palabras que conviene practicar: diferentes, parciales, inciertas u omitidas. */
  practice: string[];
}

export interface AlignOptions {
  final: boolean;
  /** Confianza del proveedor (0–1) si la da; por debajo del umbral, las coincidencias quedan inciertas. */
  confidence?: number | null;
  uncertainBelow?: number;
  /** Similitud de letras a partir de la cual una sustitución es «parcial» (p. ej. lives/live). */
  partialSimilarity?: number;
}

/** Tokens visibles de una frase: palabras con su puntuación pegada. */
export function displayTokens(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

export function normalizeWord(word: string): string {
  return stripDiacritics(word.toLowerCase())
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}']/gu, '')
    .replace(/^'+|'+$/g, '');
}

/** Distancia de Levenshtein entre dos cadenas (letras). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min((prev[j] as number) + 1, (cur[j - 1] as number) + 1, (prev[j - 1] as number) + cost);
    }
    prev = cur;
  }
  return prev[b.length] as number;
}

export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

type Op = { op: 'match' | 'sub'; e: number; h: number } | { op: 'del'; e: number } | { op: 'ins'; h: number };

/** Alineación de secuencias con coste 0 para iguales, 1 para sustitución, inserción u omisión. */
function alignSequences(exp: readonly string[], heard: readonly string[]): Op[] {
  const n = exp.length;
  const m = heard.length;
  const w = m + 1;
  const d = new Float64Array((n + 1) * w);
  const at = (i: number, j: number) => d[i * w + j] ?? 0;
  // Una sustitución parecida cuesta un poco menos que una muy distinta: empareja «lives» con «live».
  const subCost = (i: number, j: number) => {
    const a = exp[i] ?? '';
    const b = heard[j] ?? '';
    return a === b ? 0 : 1 - 0.01 * similarity(a, b);
  };
  for (let i = 0; i <= n; i++) d[i * w] = i;
  for (let j = 0; j <= m; j++) d[j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      d[i * w + j] = Math.min(at(i - 1, j - 1) + subCost(i - 1, j - 1), at(i - 1, j) + 1, at(i, j - 1) + 1);
    }
  }
  const ops: Op[] = [];
  let i = n;
  let j = m;
  const near = (x: number, y: number) => Math.abs(x - y) < 1e-9;
  while (i > 0 || j > 0) {
    const here = at(i, j);
    if (i > 0 && j > 0 && near(here, at(i - 1, j - 1) + subCost(i - 1, j - 1))) {
      ops.push({ op: exp[i - 1] === heard[j - 1] ? 'match' : 'sub', e: i - 1, h: j - 1 });
      i--;
      j--;
    } else if (i > 0 && near(here, at(i - 1, j) + 1)) {
      ops.push({ op: 'del', e: i - 1 });
      i--;
    } else {
      ops.push({ op: 'ins', h: j - 1 });
      j--;
    }
  }
  return ops.reverse();
}

export function alignWords(expectedText: string, heardText: string, opts: AlignOptions): Alignment {
  const shown = displayTokens(expectedText);
  const exp = shown.map(normalizeWord).filter(Boolean);
  const shownByNorm = shown.filter((w) => normalizeWord(w));
  const heardShown = displayTokens(heardText).filter((w) => normalizeWord(w));
  const heard = heardShown.map(normalizeWord);
  const uncertain = opts.confidence != null && opts.confidence < (opts.uncertainBelow ?? 0.5);
  const partialAt = opts.partialSimilarity ?? 0.6;
  const ops = alignSequences(exp, heard);
  // Transcripción parcial: lo que falta al final aún no se ha dicho; queda pendiente, no omitido.
  const lastHeard = opts.final ? Infinity : ops.reduce((acc, o, k) => (o.op !== 'del' ? k : acc), -1);
  const words: AlignedWord[] = ops.map((o, k) => {
    if (o.op === 'ins') return { expected: '', heard: heardShown[o.h] ?? null, state: 'extra', index: null };
    const expected = shownByNorm[o.e] ?? '';
    if (o.op === 'del') return { expected, heard: null, state: k > lastHeard ? 'pending' : 'omitted', index: o.e };
    const h = heardShown[o.h] ?? null;
    if (o.op === 'match') return { expected, heard: h, state: uncertain ? 'uncertain' : 'match', index: o.e };
    const sim = similarity(exp[o.e] ?? '', heard[o.h] ?? '');
    return { expected, heard: h, state: sim >= partialAt ? 'partial' : 'different', index: o.e };
  });
  const matched = words.filter((w) => w.state === 'match').length;
  const total = exp.length;
  const practice = [
    ...new Set(
      words
        .filter((w) => w.index !== null && ['different', 'partial', 'uncertain', 'omitted'].includes(w.state))
        .map((w) => normalizeWord(w.expected)),
    ),
  ];
  return {
    words,
    matched,
    total,
    transcriptionAccuracy: total ? matched / total : 0,
    final: opts.final,
    practice: opts.final ? practice : [],
  };
}
