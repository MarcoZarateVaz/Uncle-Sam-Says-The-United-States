/** Normalización configurable (S20). Funciones puras. */

const CONTRACTIONS: Record<string, string> = {
  "can't": 'can not',
  cannot: 'can not',
  "won't": 'will not',
  "n't": ' not',
  "'re": ' are',
  "'s": ' is',
  "'m": ' am',
  "'ll": ' will',
  "'ve": ' have',
  "'d": ' would',
};

const UNITS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

/** Palabras que no cambian el significado de una respuesta cívica. */
export const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'to',
  'and',
  'or',
  'in',
  'on',
  'is',
  'are',
  'it',
  'its',
  'our',
  'we',
  'that',
  'by',
  'for',
  'be',
]);
export const NEGATIONS = new Set(['not', 'no', 'never', 'none', 'neither', 'nor']);

export function stripDiacritics(s: string): string {
  return s.normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

export function expandContractions(s: string): string {
  let out = s.replace(/[‘’]/g, "'");
  for (const [k, v] of Object.entries(CONTRACTIONS)) {
    out = out.split(k).join(v);
  }
  return out;
}

/** Convierte números escritos (hasta 99) y ordinales simples a dígitos. */
export function wordsToNumbers(tokens: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i] as string;
    const tens = TENS[t];
    if (tens !== undefined) {
      const nextUnit = UNITS.indexOf(tokens[i + 1] ?? '');
      if (nextUnit > 0 && nextUnit < 10) {
        out.push(String(tens + nextUnit));
        i++;
      } else out.push(String(tens));
      continue;
    }
    const u = UNITS.indexOf(t);
    if (u >= 0) out.push(String(u));
    else {
      const ord = t.match(/^(\d+)(st|nd|rd|th)$/);
      out.push(ord ? (ord[1] as string) : t);
    }
  }
  return out;
}

export function tokenize(text: string, opts: { keepStopwords?: boolean } = {}): string[] {
  const base = expandContractions(stripDiacritics(text.toLowerCase()))
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/[-–—/]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const numbered = wordsToNumbers(base).map((t) => {
    const m = MONTHS.indexOf(t);
    return m >= 0 ? `month${m + 1}` : t;
  });
  return opts.keepStopwords ? numbered : numbered.filter((t) => !STOPWORDS.has(t));
}

/** Normalización para escritura y dictado: solo mayúsculas, espacios y puntuación final. */
export function normalizeStrict(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '')
    .toLowerCase();
}
