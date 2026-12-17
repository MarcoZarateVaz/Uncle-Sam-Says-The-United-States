# Despliegue en GitHub Pages y actualización

## Cómo se despliega

El flujo `.github/workflows/ci.yml` («CI y despliegue») hace en cada `push` a `main`:

1. `check`: integridad de `docs/`, grafo, lint, tipos, pruebas, idiomas, compilación y e2e.
2. Sube `dist/` como artefacto de Pages.
3. `deploy`: publica con `actions/deploy-pages` en el entorno `github-pages`.

Los `push` a ramas `claude/**` y los pull requests ejecutan `check` pero **no** publican.

### Preparación única (propietario del repositorio)

1. En *Settings → Pages*, origen «GitHub Actions».
2. En *Settings → Environments → github-pages*, permitir la rama `main`.
3. Opcional: crear la variable de repositorio `REPORTS_ENDPOINT` (*Settings → Secrets and variables → Actions → Variables*) con la URL `/exec` del Apps Script. La CI la pasa a la compilación. Si no existe, el envío queda desactivado.

La app queda en `https://<usuario>.github.io/Uncle-Sam-Says-The-United-States/`. Si se publica en otro dominio o ruta, se compila con `BASE_PATH`.

## Actualizar la app

1. Rama nueva desde `main`, cambios, y `npm run check`, `npm run build`, `npx playwright test --trace off`.
2. Pull request; la CI debe quedar en verde. Fusionar publica automáticamente.
3. Registrar en `CHANGELOG.md` y `PROGRESS.md`; si cambia una decisión, en `DECISIONS.md`.

### Qué ve el estudiante al actualizar

La PWA precarga sus archivos (Workbox, `registerType: 'prompt'`). Cuando hay una versión nueva, el service worker la descarga y queda en espera; la app muestra un aviso de actualización y solo la aplica cuando la persona lo acepta, **nunca en mitad de una lección** (`src/app/pwa.ts`). Los datos del estudiante (IndexedDB) no se tocan. Si cambia el esquema de datos, `src/database/db.ts` incluye una migración con número de versión (hoy v6); nunca se reduce.

### Volver atrás

Revertir el commit en `main` (nuevo commit `revert`) y dejar que la CI publique. No se reescribe el historial.

### Comprobar tras publicar

- Abrir la URL, recargar con conexión y de nuevo en modo avión: debe cargar.
- La lista de [COMPATIBILIDAD-E-INSTALACION.md](COMPATIBILIDAD-E-INSTALACION.md) se completa en dispositivos reales; la CI no la sustituye.
