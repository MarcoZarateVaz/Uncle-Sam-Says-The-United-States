// Presupuesto de rendimiento (S50-R04): el JS inicial no puede superar 170 KB comprimido con gzip.
// Mide los scripts que carga index.html (los que se descargan al abrir la app), no los de pantallas diferidas.
// Uso: node scripts/check-budget.mjs   (después de `npm run build`)
import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const LIMIT = 170 * 1000;
const dist = new URL('../dist/', import.meta.url);
if (!existsSync(new URL('index.html', dist))) {
  console.error('No existe dist/. Ejecuta primero `npm run build`.');
  process.exit(2);
}
const html = readFileSync(new URL('index.html', dist), 'utf8');
const srcs = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="([^"]+\.js)"[^>]*>/g)].map((m) => m[1]);
const files = [...new Set(srcs.map((s) => s.replace(/^.*?\/assets\//, 'assets/')))];
let total = 0;
for (const f of files) {
  const size = gzipSync(readFileSync(new URL(f, dist))).length;
  total += size;
  console.log(`${f}: ${size} B gzip`);
}
console.log(`JS inicial: ${total} B de ${LIMIT} B`);
if (total > LIMIT) {
  console.error('Se supera el presupuesto de JS inicial.');
  process.exit(1);
}
