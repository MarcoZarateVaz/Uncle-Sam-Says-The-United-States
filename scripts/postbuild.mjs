// GitHub Pages: 404.html = index.html para que las rutas profundas abran la app (S05).
// .nojekyll evita que Pages ignore archivos que empiezan por guion bajo.
import { copyFileSync, writeFileSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url);
copyFileSync(new URL('index.html', dist), new URL('404.html', dist));
writeFileSync(new URL('.nojekyll', dist), '');
console.log('postbuild: 404.html y .nojekyll listos');
