/**
 * Motor de árboles de diálogo (S39): ramas, condiciones, respuestas aceptadas, recuperación ante errores,
 * niveles, retroalimentación, historial y habilidades evaluadas. Puro: sin contenido, DOM ni almacenamiento.
 * Las respuestas son predefinidas; un proveedor dinámico (IA) podría sustituir `answer` sin cambiar el árbol.
 */
export type ConversationSkill = 'listening' | 'speaking' | 'reading' | 'writing' | 'vocabulary' | 'civics';

export interface Accept {
  id: string;
  /** Frases aceptadas (en inglés). Basta con que la respuesta contenga una, como palabras completas. */
  phrases: string[];
  /** Nodo al que se pasa. `null` termina la conversación. */
  next: string | null;
  /** Clave de retroalimentación breve (traducible). */
  feedback?: string;
  /** Condición: solo se acepta si todas las banderas están activas. */
  requires?: string[];
  /** Banderas que se activan al aceptar. */
  sets?: string[];
}

export interface DialogNode {
  id: string;
  /** Lo que dice el personaje (inglés). */
  say: string;
  /** Opciones sugeridas para responder tocando (la primera es una respuesta aceptada). */
  options: string[];
  accepts: Accept[];
  skill: ConversationSkill;
  /** Respuesta modelo que se muestra al recuperar tras fallar. */
  model: string;
  /** Nodo siguiente tras recuperarse (por defecto, el de la primera respuesta aceptada). */
  recoverTo?: string | null;
  /** Traducción de lo que dice el personaje (solo español por ahora) y explicación breve (inglés y español). */
  tr?: { es?: string };
  tip?: { en: string; es: string };
}

export interface Scenario {
  id: string;
  level: 1 | 2 | 3;
  title: { en: string; es: string };
  start: string;
  nodes: Record<string, DialogNode>;
}

export interface Turn {
  nodeId: string;
  said: string;
  answer: string;
  /** `accepted`: respuesta válida; `recovered`: se mostró el modelo tras fallar. */
  result: 'accepted' | 'recovered';
  attempts: number;
  skill: ConversationSkill;
  feedback?: string;
  /** La respuesta se dio hablando. */
  voice?: boolean;
}

export interface DialogState {
  node: string | null;
  attempts: number;
  flags: string[];
  history: Turn[];
}

export const MAX_ATTEMPTS = 2;

export const newDialog = (s: Scenario): DialogState => ({ node: s.start, attempts: 0, flags: [], history: [] });

const norm = (text: string): string =>
  ` ${text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;

/** Respuesta que cumple una opción aceptada, o `undefined`. Cuenta lo negado como no válido («I am not ready»). */
export function matchAccept(node: DialogNode, answer: string, flags: readonly string[]): Accept | undefined {
  const a = norm(answer);
  if (a.trim() === '') return undefined;
  return node.accepts.find(
    (acc) =>
      (acc.requires ?? []).every((f) => flags.includes(f)) &&
      acc.phrases.some((p) => {
        const phrase = norm(p);
        const at = a.indexOf(phrase);
        if (at < 0) return false;
        const before = a.slice(0, at).trim().split(' ').slice(-2);
        return !before.some((w) => w === 'not' || w === "don't" || w === "isn't" || w === "aren't" || w === 'no');
      }),
  );
}

export type StepResult =
  | { kind: 'accepted'; state: DialogState; feedback?: string }
  | { kind: 'retry'; state: DialogState; attemptsLeft: number }
  | { kind: 'recovered'; state: DialogState; model: string };

/** Procesa una respuesta de la persona. Dos fallos seguidos muestran la respuesta modelo y la conversación continúa. */
export function answer(s: Scenario, st: DialogState, text: string, opts: { voice?: boolean } = {}): StepResult {
  const node = st.node ? s.nodes[st.node] : undefined;
  if (!node) return { kind: 'accepted', state: st };
  const hit = matchAccept(node, text, st.flags);
  if (hit) {
    const turn: Turn = {
      nodeId: node.id,
      said: node.say,
      answer: text.trim(),
      result: 'accepted',
      attempts: st.attempts + 1,
      skill: node.skill,
      feedback: hit.feedback,
      ...(opts.voice ? { voice: true } : {}),
    };
    return {
      kind: 'accepted',
      feedback: hit.feedback,
      state: {
        node: hit.next,
        attempts: 0,
        flags: [...new Set([...st.flags, ...(hit.sets ?? [])])],
        history: [...st.history, turn],
      },
    };
  }
  const attempts = st.attempts + 1;
  if (attempts < MAX_ATTEMPTS)
    return { kind: 'retry', state: { ...st, attempts }, attemptsLeft: MAX_ATTEMPTS - attempts };
  const first = node.accepts[0];
  const next = node.recoverTo !== undefined ? node.recoverTo : (first?.next ?? null);
  const turn: Turn = {
    nodeId: node.id,
    said: node.say,
    answer: text.trim(),
    result: 'recovered',
    attempts,
    skill: node.skill,
    ...(opts.voice ? { voice: true } : {}),
  };
  return {
    kind: 'recovered',
    model: node.model,
    state: {
      node: next,
      attempts: 0,
      flags: [...new Set([...st.flags, ...(first?.sets ?? [])])],
      history: [...st.history, turn],
    },
  };
}

export interface DialogSummary {
  turns: number;
  /** Respuestas válidas a la primera. */
  firstTry: number;
  recovered: number;
  /** Respuestas dadas hablando. */
  voice: number;
  bySkill: Partial<Record<ConversationSkill, { turns: number; firstTry: number }>>;
}

export function summarize(st: DialogState): DialogSummary {
  const bySkill: DialogSummary['bySkill'] = {};
  let firstTry = 0;
  for (const t of st.history) {
    const ok = t.result === 'accepted' && t.attempts === 1;
    if (ok) firstTry++;
    const s = (bySkill[t.skill] ??= { turns: 0, firstTry: 0 });
    s.turns++;
    if (ok) s.firstTry++;
  }
  return {
    turns: st.history.length,
    firstTry,
    recovered: st.history.filter((t) => t.result === 'recovered').length,
    voice: st.history.filter((t) => t.voice).length,
    bySkill,
  };
}

/** Comprueba que el árbol es coherente: nodos existentes, sin huérfanos y con salida (para la validación de contenido). */
export function validateScenario(s: Scenario): string[] {
  const errors: string[] = [];
  if (!s.nodes[s.start]) errors.push(`${s.id}: falta el nodo inicial`);
  const reached = new Set<string>();
  const walk = (id: string | null) => {
    if (id === null || reached.has(id)) return;
    reached.add(id);
    const n = s.nodes[id];
    if (!n) return errors.push(`${s.id}: nodo inexistente ${id}`);
    if (n.accepts.length === 0) errors.push(`${s.id}/${id}: sin respuestas aceptadas`);
    const first = n.options[0];
    if (
      !first ||
      !matchAccept(
        n,
        first,
        n.accepts.flatMap((a) => a.requires ?? []),
      )
    ) {
      errors.push(`${s.id}/${id}: la primera opción no es una respuesta aceptada`);
    }
    for (const a of n.accepts) walk(a.next);
    if (n.recoverTo !== undefined) walk(n.recoverTo);
  };
  walk(s.start);
  for (const id of Object.keys(s.nodes)) if (!reached.has(id)) errors.push(`${s.id}/${id}: nodo huérfano`);
  return errors;
}
