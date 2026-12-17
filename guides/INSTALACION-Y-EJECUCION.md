# Instalación, ejecución local y compilación

## Requisitos

- Node.js 22 o superior (CI usa 22) y npm.
- Python 3 solo para regenerar el grafo y los bancos de contenido (opcional).
- Para las pruebas de extremo a extremo: Chromium de Playwright (`npx playwright install chromium`; en Linux, `--with-deps`).

## Instalar y ejecutar

```bash
git clone https://github.com/MarcoZarateVaz/Uncle-Sam-Says-The-United-States.git
cd Uncle-Sam-Says-The-United-States
npm ci            # instala exactamente lo que fija package-lock.json
npm run dev       # servidor de desarrollo de Vite
```

La app se sirve bajo la ruta `/Uncle-Sam-Says-The-United-States/` (valor de `base` en `vite.config.ts`). Para otra ruta: `BASE_PATH=/ npm run dev`.

## Comprobar antes de entregar

| Orden | Qué hace |
| --- | --- |
| `npm run check` | ESLint, TypeScript estricto, Vitest, claves de idiomas y validación de contenido |
| `npm run build` | Valida contenido, compila y genera `dist/` con el service worker |
| `npx playwright test --trace off` | Pruebas e2e (móvil y escritorio) y axe WCAG 2.2 AA. Usan `dist/`: **recompila antes** si cambió el código |
| `npm run graph` | Regenera `graphify-out/` y `REQUIREMENTS_MATRIX.md`; falla si hay violaciones de capas |

## Compilar

```bash
npm run build     # resultado en dist/
npm run preview   # sirve dist/ localmente para probar PWA y modo sin conexión
```

El presupuesto de JavaScript inicial es de 170 KB comprimidos con gzip. Se mide con `npm run budget` (también en CI tras la compilación; falla si se supera).

### Variable opcional

`VITE_REPORTS_ENDPOINT`: URL `/exec` de la hoja de Google (ver la guía de Apps Script). Sin ella, los reportes se guardan en el dispositivo y se exportan en CSV. Se fija al compilar; no es un secreto, pero tampoco se sube al repositorio como valor fijo.

## Instalar la app en un dispositivo

La app es una PWA. Con la versión publicada abierta en el navegador: Android (Chrome) «Instalar app» o «Añadir a pantalla de inicio»; iPhone/iPad (Safari) Compartir → «Añadir a pantalla de inicio»; escritorio (Chrome/Edge) icono de instalar en la barra de direcciones. La instalación necesita HTTPS (o `localhost`). Lista de comprobación: [COMPATIBILIDAD-E-INSTALACION.md](COMPATIBILIDAD-E-INSTALACION.md).
