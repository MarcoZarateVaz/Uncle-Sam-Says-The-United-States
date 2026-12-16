/**
 * Reparto de personajes (S07): configuración y recursos independientes del código.
 * Añadir un personaje es añadir un objeto a characters.json y sus textos a i18n; no se toca ningún componente.
 */
import data from '../../content/characters.json';
import { EMOTIONS, type Emotion } from './emotions.ts';

export interface CharacterDef {
  id: string;
  /** Nombre provisional (ADR-015): el definitivo cambia solo en i18n. */
  nameKey: string;
  role:
    | 'guide'
    | 'history'
    | 'government'
    | 'english'
    | 'pronunciation'
    | 'vocabulary'
    | 'conversation'
    | 'interviewer'
    | 'uncle';
  personalityKey: string;
  style: { palette: string; accessory: string };
  /** Emociones con dibujo propio; el resto cae a la más cercana de la lista. */
  expressions: readonly Emotion[];
  /** Qué rol educativo cumple en cada parte de la app. */
  appearsIn: readonly string[];
  voice: { rate: number; pitch: number; preferredLang: string };
  /** Claves de diálogo en i18n por evento. */
  dialogueKeys: readonly string[];
  /** Recurso visual: dibujo SVG por capas o archivo Rive (futuro). */
  asset: { kind: 'svg' | 'rive'; ref: string };
  /** `true` hasta que el propietario apruebe diseño y nombre (ADR-015). */
  provisional: boolean;
}

export const CAST = data.characters as unknown as readonly CharacterDef[];

export const ROLES = [
  'guide',
  'history',
  'government',
  'english',
  'pronunciation',
  'vocabulary',
  'conversation',
  'interviewer',
  'uncle',
] as const;

export function character(id: string): CharacterDef | undefined {
  return CAST.find((c) => c.id === id);
}

/** Primer problema del reparto, o null si es coherente. */
export function validateCast(cast: readonly CharacterDef[] = CAST): string | null {
  const ids = new Set<string>();
  for (const c of cast) {
    if (ids.has(c.id)) return `id repetido: ${c.id}`;
    ids.add(c.id);
    for (const f of ['nameKey', 'personalityKey'] as const) if (!c[f]) return `${c.id}: falta ${f}`;
    if (!c.expressions.length) return `${c.id}: sin expresiones`;
    const bad = c.expressions.find((e) => !EMOTIONS.includes(e));
    if (bad) return `${c.id}: expresión desconocida ${bad}`;
    if (!c.expressions.includes('neutral')) return `${c.id}: debe incluir neutral`;
    if (!c.asset.ref) return `${c.id}: sin recurso`;
  }
  return null;
}

/** Emoción con dibujo propio más cercana: el reparto nunca queda sin expresión (S08). */
const FALLBACK: Partial<Record<Emotion, Emotion>> = {
  idle: 'neutral',
  celebrating: 'happy',
  clapping: 'happy',
  proud: 'happy',
  waving: 'happy',
  motivating: 'happy',
  understanding: 'neutral',
  confused: 'thinking',
  flying: 'celebrating',
  waiting: 'neutral',
  resting: 'neutral',
  teaching: 'focused',
  speaking: 'neutral',
  listening: 'focused',
  surprised: 'happy',
  focused: 'neutral',
  thinking: 'neutral',
  happy: 'neutral',
};

export function resolveExpression(c: CharacterDef, emotion: Emotion): Emotion {
  let e: Emotion | undefined = emotion;
  for (let i = 0; i < 4 && e; i++) {
    if (c.expressions.includes(e)) return e;
    e = FALLBACK[e];
  }
  return 'neutral';
}
