# PROGRESS · Continuidad entre sesiones

Léelo primero al retomar (CLAUDE.md, START_PROMPT.md § Reanudar). Distingue siempre **cobertura documental** de **implementación probada**.

## Estado actual · 13 dic 2026

- **Alcance vigente**: Fase 3 (voz y vocabulario) autorizada por el propietario e implementada en la rama `claude/fase-3`. Fases 0, 1 y 2 fusionadas en `main` y publicadas en GitHub Pages.
- **Implementación**: 65 requisitos «Implementada y probada», 42 «Implementada parcialmente», 2 «Demostración», 136 «Pendiente» (ver [REQUIREMENTS_MATRIX.md](REQUIREMENTS_MATRIX.md) y `scripts/spec-graph/status.tsv`).
- **Contenido**: 10 preguntas de **demostración** (no oficiales, marcadas en pantalla).

## Sesión 4 · Fase 3 (voz y vocabulario)

**Qué hay**: proveedores de voz intercambiables con Web Speech y detección real de capacidades (ADR-023); máquina de 10 estados del micrófono; alineación palabra a palabra con 7 estados (karaoke); cola de síntesis con exclusión mutua; 9 formatos de audio en las lecciones con alternativa escrita automática; nueva lección de demostración «Escuchar y hablar»; vocabulario personal con dominio por habilidad (Dexie v3, ADR-024). Pantallas: Práctica, Pronunciación, Seguimiento de palabras, Comprensión auditiva, Diccionario personal, Configuración de voz (voz, velocidad, micrófono en lecciones, diagnóstico del dispositivo) y de audio. Textos en los 5 idiomas.

**Comprobaciones ejecutadas** (13 dic 2026, en este contenedor):

| Comprobación | Resultado |
| --- | --- |
| `npm run lint` | 0 errores |
| `npm run typecheck` | 0 errores |
| `npm test` (Vitest) | 97/97 (20 nuevas: alineación, estados del micrófono, vocabulario, fallback, V08 a nivel de servicio, cola y exclusión, detección de capacidades) |
| `npm run i18n:check` | 557 claves × 5 idiomas, OK |
| `npm run content:check` | OK |
| `npm run build` | OK · JS inicial 161,2 KB gzip (límite 170) |
| `npx playwright test` (Pixel 7 y escritorio) | 64/64: lo anterior más V08 (micrófono denegado → texto → repaso del error; la práctica no cambia nota ni ruta), karaoke y diccionario, lección sin Web Speech, axe WCAG 2.2 AA en 7 pantallas nuevas |
| Hallmark `sloplint --scope app` | 0 FAIL, los mismos 2 avisos de acabado |
| Grafo | 0 ciclos, 0 saltos de capa |
| `docs/` sin cambios | huella 5b4ce909…91d3 |

En el navegador de pruebas la voz y el micrófono se sustituyen por dobles (`e2e/voice.spec.ts`): las pruebas no demuestran el comportamiento con voces y micrófonos reales.

**Matriz de compatibilidad (S24-R02)**: pendiente en dispositivos reales. La pantalla Configuración > Voz muestra lo que detecta cada dispositivo para rellenarla.

| Entorno | Síntesis | Reconocimiento | Estado |
| --- | --- | --- | --- |
| Chrome / Edge escritorio | por verificar | por verificar | pendiente |
| Safari macOS / iOS | por verificar | por verificar | pendiente |
| Firefox | por verificar | no esperado | pendiente |
| Chrome Android | por verificar | por verificar | pendiente |
| PWA instalada (Android, iOS) | por verificar | por verificar | pendiente |
| Chromium sin cabeza (CI) | sin voces | sin servicio | comprobado: lecciones en formatos escritos |

**Sin hacer en F3**: matriz real en dispositivos, evaluación fonética (sin proveedor), traducción de palabras sueltas, ejercicios desde el diccionario, voces por personaje, conversación (F5).

## Sesión 3 · Fase 2 (gamificación)

**Qué hay**: Dexie v2 con ledgers de XP, monedas, inventario (protectores), cofres, misiones y medallas, con clave de idempotencia única (ADR-021). Motores puros en `src/engines/gamification/` (recompensas con antifarmeo, 100 niveles y 10 rangos, misiones diarias y semanales por día local, medallas progresivas, cofres con contenido fijado por clave, vidas detrás de bandera) y rachas con días protegidos, hitos y calendario. Pantallas: premios en Resultados con celebración de nivel, calendario de rachas (desde la barra superior y Perfil), Misiones, Medallas (desde Misiones y Perfil), Cofres y Nivel. Chips de nivel y monedas en la barra superior. Sonido (Web Audio, tonos propios) y vibración opcionales en Configuración. Textos en los 5 idiomas.

**Comprobaciones ejecutadas** (13 dic 2026, en este contenedor):

| Comprobación | Resultado |
| --- | --- |
| `npm run lint` | 0 errores |
| `npm run typecheck` | 0 errores |
| `npm test` (Vitest) | 77/77 (35 nuevas: ledger, V02–V05 a nivel de servicio, DST, zona horaria, motores) |
| `npm run i18n:check` | 423 claves × 5 idiomas, OK |
| `npm run content:check` | OK (40 avisos: traducciones automáticas) |
| `npm run build` | OK · JS inicial 158,9 KB gzip (límite 170) |
| `npx playwright test` (Pixel 7 y escritorio) | 44/44: V01, V02 premio único (recarga y segunda pestaña), V03 día local (23:50 y día siguiente), V04 protección (barra superior y Perfil), V05 medalla, cofre, axe WCAG 2.2 AA en 11 pantallas |
| Hallmark `sloplint --scope app` | 0 FAIL, 2 avisos de acabado (iconos en círculo, píldoras en barras) |
| Grafo | 0 ciclos, 0 saltos de capa |
| `docs/` sin cambios | huella 5b4ce909…91d3 |

**Sin hacer en F2**: historial de ascensos y desbloqueos cosméticos (F4), misiones mensuales y especiales, interfaz de vidas, control de volumen, lector de pantalla y dispositivos reales.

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

## Siguiente acción

Revisión del propietario de la Fase 3 (PR a `main`) y prueba de voz y micrófono en su móvil para empezar la matriz de compatibilidad. Después, Fase 4 según [PLAN.md](PLAN.md), previa autorización.

## Cómo mantener este archivo

Al final de cada sesión: alcance, IDs revisados, decisiones nuevas (con ADR), archivos tocados, pruebas **realmente ejecutadas** con su resultado, bloqueos y siguiente acción. Regenera el grafo (especificación + código) y la matriz con `python3 -I scripts/spec-graph/build_graph.py`.
