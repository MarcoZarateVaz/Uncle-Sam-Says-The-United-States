// Comprobación programada de vigencia de los datos gubernamentales (S14-R03).
// Uso: node --experimental-strip-types scripts/content/check-officials-freshness.ts [--today=AAAA-MM-DD]
// Sale con 1 si hay que volver a verificar (datos antiguos o un cambio de mandato posterior a la verificación).
import { appendFileSync, readFileSync } from 'node:fs';
import { needsReverification, reviewFindings, STALE_DAYS, type Finding } from '../../src/content/freshness.ts';
import type { OfficialsData } from '../../src/content/officials.ts';

const arg = process.argv.find((a) => a.startsWith('--today='))?.slice(8);
const today = arg ?? new Date().toISOString().slice(0, 10);
const data = JSON.parse(
  readFileSync(new URL('../../src/content/officials.json', import.meta.url), 'utf8'),
) as OfficialsData;
const findings = reviewFindings(data, today);

const line = (f: Finding): string => {
  switch (f.kind) {
    case 'stale':
      return `- **Datos antiguos**: verificados hace ${f.days} días (límite ${STALE_DAYS}).`;
    case 'changed':
      return `- **Cambio de mandato desde la última verificación**: \`${f.scope}\` el ${f.date}. Comprobar quién ocupa el cargo.`;
    case 'soon':
      return `- Cambio próximo: \`${f.scope}\` el ${f.date} (en ${f.days} días).`;
    case 'pending':
      return `- Mandato pendiente de verificar: \`${f.scope}\`.`;
  }
};
const bad = needsReverification(findings);
const by = (k: Finding['kind']) => findings.filter((f) => f.kind === k).map(line);
const out = [
  `## Datos gubernamentales · ${data.versionId}`,
  `Última verificación: ${data.verifiedAt} · Hoy: ${today} · ${bad ? '**REQUIERE REVERIFICACIÓN**' : 'vigentes'}`,
  '',
  ...by('stale'),
  ...by('changed'),
  ...(by('soon').length ? ['', '### Próximos cambios', ...by('soon')] : []),
  ...(by('pending').length ? ['', '### Pendientes (informativo)', ...[...new Set(by('pending'))]] : []),
  '',
  'Procedimiento: `scripts/content/ACTUALIZAR-GOBIERNO.md`.',
].join('\n');
console.log(out);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${out}\n`);
process.exit(bad ? 1 : 0);
