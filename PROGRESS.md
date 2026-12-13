# PROGRESS · Continuidad entre sesiones

Léelo primero al retomar (CLAUDE.md, START_PROMPT.md § Reanudar). Distingue siempre **cobertura documental** de **implementación probada**.

## Estado actual · 13 dic 2026

- **Alcance vigente**: Fase 1 (fundamentos) autorizada por el propietario e implementada en la rama. Pendiente de revisión.
- **Implementación**: 28 requisitos «Implementada y probada», 28 «Implementada parcialmente», 2 «Demostración», 187 «Pendiente» (ver [REQUIREMENTS_MATRIX.md](REQUIREMENTS_MATRIX.md) y `scripts/spec-graph/status.tsv`).
- **Contenido**: 10 preguntas de **demostración** (no oficiales, marcadas en pantalla). Datos gubernamentales sin nombres hasta verificarlos.
- **Rama**: `claude/project-thread-oce305` · PR 1 contra `main`.

## Sesión 2 · Fase 1 (fundamentos)

**Qué hay**: PWA Vite + React 19 + TypeScript estricto. Motores puros (evaluación con 7 resultados, generación de 6 formatos con semilla, ruta con 7 estados, racha por día local). Dexie `uss-user` v1 con perfil, preferencias, Mi estado, progreso, intentos de lección reanudables e idempotentes, días de estudio. Copias de seguridad validadas (suma SHA-256) y borrado. Onboarding completo con diagnóstico opcional. Ruta, hoja de nodo, lección, resultados, perfil, Mi estado, configuración, datos, fuentes, instalación. Las 50 pantallas de S49 tienen ruta; las de fases posteriores dicen qué serán y en qué fase, sin datos simulados. Service worker con precarga, actualización diferida durante la lección y modo sin conexión. CSP en producción. Interfaz en 5 idiomas (es, zh, tl, vi: borradores automáticos marcados para revisión humana).

**Comprobaciones ejecutadas** (13 dic 2026, en este contenedor):

| Comprobación | Resultado |
| --- | --- |
| `npm run lint` | 0 errores |
| `npm run typecheck` | 0 errores |
| `npm test` (Vitest) | 42/42 |
| `npm run i18n:check` | 275 claves × 5 idiomas, OK |
| `npm run content:check` | OK (40 avisos: traducciones automáticas) |
| `npm run build` | OK · JS inicial 149 KB gzip (límite 170) |
| `npx playwright test` (Pixel 7 y escritorio 1280×800) | 26/26: onboarding y lección en los 5 idiomas, reanudación, sin conexión, axe WCAG 2.2 AA en 7 pantallas |
| Hallmark `sloplint --scope app` | limpio |
| `docs/` sin cambios | `git diff 22c6c85 -- docs/` vacío; huella 5b4ce909…91d3 |

**No ejecutado todavía**: el flujo de GitHub Actions (se ejecutará al subir), Lighthouse, lector de pantalla real, dispositivo Android/iOS real.

**Cómo trabajar**: `npm ci`, `npm run dev`; antes de subir, `npm run check`, `npm run build` y `npx playwright test --trace off`. Iconos: `node scripts/make-icons.mjs`. Matriz y grafo: `npm run graph`.

## Sesión 1 · Análisis y planificación

**Fuentes leídas**: START_PROMPT.md, README.md, CLAUDE.md, AGENTS.md, TRACEABILITY.md, legacy-reference/LEEME.md y los 15 documentos de `docs/`. El repositorio GitHub estaba vacío; el paquete se tomó de `Uncle-Sam-Says-v0.1.zip` (carpeta de Drive del proyecto) y se importó sin cambios en el primer commit.

**Evidencias obtenidas** (ejecutadas, no supuestas):

| Comprobación | Resultado | Cómo reproducir |
| --- | --- | --- |
| Integridad del texto maestro | 58 segmentos S00–S57, 90.040 caracteres, 92.306 bytes, SHA-256 `5b4ce909…91d3` = TRACEABILITY.md | `python3 -I scripts/spec-graph/build_graph.py` |
| Cobertura del grafo frente al índice | 57/57, sin faltantes ni sobrantes | GRAPH_REPORT.md § Cobertura |
| Enlaces y anclas del paquete | Todos resuelven | GRAPH_REPORT.md § Enlaces |
| Recorrido lección → inventario | SC14 → lección completada → cofre → SC21 → objeto → SC29 | GRAPH_REPORT.md § Recorridos |
| Recorrido día de estudio → calendario | actividad → día válido → racha → SC33 | GRAPH_REPORT.md § Recorridos |
| Visor `graph.html` | Abre sin errores de consola en Chromium (Playwright), resalta ambos recorridos y busca nodos | Abrir `graphify-out/graph.html` |
| Contraste de la paleta | Todos los pares de texto ≥ 4,5:1 y no textuales ≥ 3:1 en claro y oscuro | DESIGN_SYSTEM.md § 2 |

**Skills y herramientas realmente usadas**:

- **Hallmark** (skill disponible): flujo de análisis, reparto de tema (`theme.mjs deal`, elegido *Hum* 1/3), reglas de pantallas de aplicación, suelo y crítica previa. No se ejecutó `sloplint` porque no hay CSS ni pantallas (se hará en F1).
- **Graphify**: la skill `/graphify` **no está instalada** en esta sesión. El conector Graphify está listo, pero indexa repositorios de código y en el plan gratuito solo lee el README, así que no puede analizar `docs/`. Se usó para detectar el posible repositorio de v16. El grafo se generó con `scripts/spec-graph/build_graph.py` en el formato `graphify-out/` (ADR-003).
- Búsqueda web para datos que cambian (test 2025, soporte de Web Speech).
- Playwright para comprobar el visor del grafo.

**Entregables**: [ARCHITECTURE.md](ARCHITECTURE.md) · [DATA_MODEL.md](DATA_MODEL.md) · [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) · [REQUIREMENTS_MATRIX.md](REQUIREMENTS_MATRIX.md) · [PLAN.md](PLAN.md) · [ROADMAP.md](ROADMAP.md) · [CONTENT_SOURCES.md](CONTENT_SOURCES.md) · [DECISIONS.md](DECISIONS.md) · [CHANGELOG.md](CHANGELOG.md) · [graphify-out/](graphify-out/GRAPH_REPORT.md) · [scripts/spec-graph/](scripts/spec-graph/build_graph.py).

**Hallazgos principales**: 24 incidencias (14 contradicciones, tensiones o ambigüedades y 10 vacíos), listadas con propuesta en GRAPH_REPORT.md. Las que necesitan al propietario: C01 (autorización para programar), G01/ADR-016 (archivos v16), G03/ADR-015 (nombres).

## Bloqueos

1. Verificación oficial del banco 2025, reglas del examen y datos gubernamentales (CONTENT_SOURCES.md). Sin esto el contenido sigue siendo demostración.
2. Revisión humana de las traducciones es, zh, tl y vi.
3. Archivos de v16: confirmar si `MarcoZarateVaz/Uncle-Sam-Says` es la v16 y autorizar una copia de consulta (ADR-016).
4. Nombres del águila, la moneda y los rangos (ADR-015).
5. Activar GitHub Pages (Settings → Pages → GitHub Actions) y poner `main` como rama por defecto; la sesión no puede cambiar ajustes del repositorio.

## Siguiente acción

Revisión del propietario de la Fase 1. Después, Fase 2 (gamificación: ledger, XP, niveles, rachas con calendario y protectores, monedas, misiones, medallas) según [PLAN.md](PLAN.md).

## Cómo mantener este archivo

Al final de cada sesión: alcance, IDs revisados, decisiones nuevas (con ADR), archivos tocados, pruebas **realmente ejecutadas** con su resultado, bloqueos y siguiente acción. Regenera el grafo (especificación + código) y la matriz con `python3 -I scripts/spec-graph/build_graph.py`.
