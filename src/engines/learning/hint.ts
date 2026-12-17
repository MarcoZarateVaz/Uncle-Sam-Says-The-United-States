/**
 * Pista que no revela la respuesta: cuántas palabras tiene y cómo empieza (S19: pistas del ejercicio; S40: entrevista).
 * Ejemplo: «George Washington» → «2 · G_____».
 */
export function hintFor(answer: string): string {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const first = words[0] ?? '';
  return `${words.length} · ${first.slice(0, 1).toUpperCase()}${'_'.repeat(Math.max(0, first.length - 1))}`;
}
