// Genera guides/INVENTARIO-DEPENDENCIAS.md desde package.json y node_modules (S57: inventario de dependencias, licencias).
// Uso: node scripts/guides/inventory.mjs   (requiere `npm ci`). No contacta con ningún servicio.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
const lock = JSON.parse(readFileSync(new URL('package-lock.json', root), 'utf8'));

function info(name) {
  const f = new URL(`node_modules/${name}/package.json`, root);
  if (!existsSync(f)) return { version: '(sin instalar)', license: '?' };
  const p = JSON.parse(readFileSync(f, 'utf8'));
  const lic =
    typeof p.license === 'string' ? p.license : (p.license?.type ?? p.licenses?.map((l) => l.type).join(' OR ') ?? '?');
  return { version: p.version, license: lic };
}
const table = (deps) =>
  Object.keys(deps)
    .sort()
    .map((n) => {
      const i = info(n);
      return `| \`${n}\` | ${deps[n]} | ${i.version} | ${i.license} |`;
    })
    .join('\n');

const all = Object.entries(lock.packages).filter(([k]) => k.startsWith('node_modules/'));
const counts = {};
for (const [, v] of all) {
  const license = typeof v.license === 'string' ? v.license : '?';
  counts[license] = (counts[license] ?? 0) + 1;
}
const summary = Object.entries(counts)
  .sort((a, b) => b[1] - a[1])
  .map(([l, c]) => `| ${l} | ${c} |`)
  .join('\n');

const head = '| Paquete | Rango | Instalada | Licencia |\n| --- | --- | --- | --- |';
const out = `# Inventario de dependencias

Generado por \`node scripts/guides/inventory.mjs\` (no editar a mano). Lo escrito aquí sale de \`package.json\`, \`package-lock.json\` y \`node_modules\`.

## Dependencias de ejecución (se empaquetan en la app)

${head}
${table(pkg.dependencies)}

## Dependencias de desarrollo (no llegan a la app)

${head}
${table(pkg.devDependencies)}

## Todas las licencias del árbol instalado (${all.length} paquetes)

| Licencia | Paquetes |
| --- | --- |
${summary}

Las licencias deben revisarse al añadir o actualizar cualquier paquete (ver \`ATRIBUCIONES.md\`). Una licencia \`?\` significa que el paquete no la declara en su \`package.json\`: hay que mirar su repositorio antes de aceptarlo.
`;
writeFileSync(new URL('guides/INVENTARIO-DEPENDENCIAS.md', root), out);
console.log('ok', all.length);
