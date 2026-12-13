/** Siete estados de nodo de la ruta (S18). */
export type NodeState =
  'locked' | 'available' | 'in_progress' | 'completed' | 'needs_review' | 'mastered' | 'legendary';

export interface LessonProgress {
  completedCount: number;
  bestAccuracy: number;
  lastAccuracy: number;
  inProgress: boolean;
}

export interface PathRules {
  reviewBelowAccuracy: number;
  masteredMinCompletions: number;
  masteredMinAccuracy: number;
}

export interface PathNode {
  lessonId: string;
  kind: string;
  state: NodeState;
  /** Requisito pendiente cuando está bloqueado (S18: explicar qué falta). */
  blockedBy: string | null;
}

/**
 * El desbloqueo depende solo del progreso académico (S18): nunca de monedas, vidas ni accesorios.
 */
export function computePath(
  lessons: { id: string; kind: string }[],
  progress: Record<string, LessonProgress | undefined>,
  rules: PathRules,
  /** Punto de partida sugerido por el diagnóstico opcional (S08): abre lecciones hasta ese índice, sin darlas por completadas. */
  placementIndex = 0,
): { nodes: PathNode[]; currentIndex: number } {
  const nodes: PathNode[] = lessons.map((l, i) => {
    const p = progress[l.id];
    const prev = i > 0 ? lessons[i - 1] : undefined;
    const prevDone = !prev || (progress[prev.id]?.completedCount ?? 0) > 0;
    let state: NodeState;
    if (p && p.completedCount > 0) {
      if (l.kind === 'legendary') state = 'legendary';
      else if (p.lastAccuracy < rules.reviewBelowAccuracy) state = 'needs_review';
      else if (p.completedCount >= rules.masteredMinCompletions && p.bestAccuracy >= rules.masteredMinAccuracy)
        state = 'mastered';
      else state = 'completed';
      if (p.inProgress) state = 'in_progress';
    } else if (p?.inProgress) state = 'in_progress';
    else state = prevDone || i <= placementIndex ? 'available' : 'locked';
    return { lessonId: l.id, kind: l.kind, state, blockedBy: state === 'locked' && prev ? prev.id : null };
  });
  const firstOpen = nodes.findIndex(
    (n, i) => i >= placementIndex && (n.state === 'in_progress' || n.state === 'available'),
  );
  let currentIndex = nodes.findIndex((n) => n.state === 'in_progress');
  if (currentIndex < 0) currentIndex = firstOpen >= 0 ? firstOpen : nodes.findIndex((n) => n.state === 'available');
  if (currentIndex < 0) currentIndex = Math.max(0, nodes.length - 1);
  return { nodes, currentIndex };
}

export function accuracy(correct: number, total: number): number {
  return total === 0 ? 0 : correct / total;
}
