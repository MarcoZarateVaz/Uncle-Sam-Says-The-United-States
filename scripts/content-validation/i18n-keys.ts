// Comprueba que los cinco idiomas tienen las mismas claves y variables, y que cada clave usada existe (S10).
// Uso: node --experimental-strip-types scripts/content-validation/i18n-keys.ts
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LOCALES = ['en', 'es', 'zh', 'tl', 'vi'];
const dir = new URL('../../src/i18n/locales/', import.meta.url);
type Tree = { [k: string]: string | Tree };
const flat = (t: Tree, p = ''): Record<string, string> =>
  Object.entries(t).reduce<Record<string, string>>(
    (acc, [k, v]) => (typeof v === 'string' ? { ...acc, [p + k]: v } : { ...acc, ...flat(v, `${p}${k}.`) }),
    {},
  );
const data = Object.fromEntries(
  // Cada idioma se reparte en `<l>.json` (arranque) y `<l>.more.json` (pantallas de carga diferida).
  LOCALES.map((l) => [
    l,
    {
      ...flat(JSON.parse(readFileSync(new URL(`${l}.json`, dir), 'utf8')) as Tree),
      ...flat(JSON.parse(readFileSync(new URL(`${l}.more.json`, dir), 'utf8')) as Tree),
    },
  ]),
);
const vars = (s: string) =>
  [...s.matchAll(/\{\{(\w+)\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');
const errors: string[] = [];
const en = data.en!;
for (const l of LOCALES.slice(1)) {
  const other = data[l]!;
  for (const k of Object.keys(en)) {
    if (!(k in other)) errors.push(`${l}: falta ${k}`);
    else if (!other[k]!.trim()) errors.push(`${l}: vacía ${k}`);
    else if (vars(en[k]!) !== vars(other[k]!)) errors.push(`${l}: variables distintas en ${k}`);
  }
  for (const k of Object.keys(other)) if (!(k in en)) errors.push(`${l}: sobra ${k}`);
}

// Claves literales usadas en el código: t('a.b') o key: 'a.b'
const used = new Set<string>();
const walk = (p: string) => {
  for (const name of readdirSync(p)) {
    const f = join(p, name);
    if (statSync(f).isDirectory()) walk(f);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith('.test.ts')) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'/g)) used.add(m[1]!);
      for (const m of src.matchAll(/\b(?:key|title): '([a-z][a-zA-Z0-9]*\.[a-zA-Z0-9_.]+)'/g)) used.add(m[1]!);
    }
  }
};
walk(new URL('../../src/', import.meta.url).pathname);
const plural = (k: string) => `${k}_one` in en && `${k}_other` in en;
for (const k of used) if (!(k in en) && !plural(k)) errors.push(`clave usada y no definida: ${k}`);

console.log(
  `i18n: ${Object.keys(en).length} claves × ${LOCALES.length} idiomas, ${used.size} claves literales usadas en el código.`,
);
if (errors.length) {
  console.error(`${errors.length} errores:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('i18n: OK');
