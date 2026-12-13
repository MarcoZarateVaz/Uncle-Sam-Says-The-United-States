# Uncle Sam Says · Inicio de sesión

Abre la carpeta `Uncle-Sam-Says/` en tu herramienta y pega **una** de estas líneas. Las dos conducen al mismo encargo.

- **Claude Code** — Lee `CLAUDE.md` y ejecuta solo el encargo de `START_PROMPT.md` con Graphify y Hallmark. Limita la sesión a análisis, grafo y diseño documental.
- **Codex** — Lee `AGENTS.md` y ejecuta solo el encargo de `START_PROMPT.md` con Graphify y Hallmark. Limita la sesión a análisis, grafo y diseño documental.

<a id="encargo"></a>

## Encargo para cualquiera de los dos agentes

También puedes pegar directamente el bloque siguiente.

```text
Lee README.md y TRACEABILITY.md. Consulta también CLAUDE.md en Claude Code o AGENTS.md en Codex. Revisa por bloques los 15 archivos Markdown de docs/ y comprueba que cubren los 57 apartados de Uncle Sam Says v0.1.

Usa la skill Graphify para crear y verificar un grafo navegable de requisitos, dependencias, pantallas y pruebas. Vincula cada apartado a su fuente y señala vacíos o contradicciones.

Usa la skill Hallmark para proponer en Markdown un diseño móvil original y accesible. Haz que la ruta interactiva sea la pantalla de inicio. Da acceso claro a Tienda, Inventario, Calendario de rachas y Medallas. Explica cómo se reflejan el progreso, las misiones y las recompensas al terminar una lección.

Entrégame el grafo, la propuesta visual y un plan por fases. Indica qué skills usaste y qué quedó pendiente. Detente antes de crear, modificar o desplegar la PWA.
```

## Qué debe quedar al terminar

1. **Grafo de requisitos.** Sigue las instrucciones de la skill `graphify`. Si ya existe un grafo, comprueba su cobertura y actualízalo. Analiza los 15 archivos de `docs/` y usa [la matriz](TRACEABILITY.md) para contrastar el resultado. Excluye el material histórico y las salidas generadas del conjunto de fuentes. Trata `S01` a `S57` como identificadores estables. Cada nodo de apartado debe remitir a archivo y ancla. Distingue relaciones expresas e inferidas. Anota las ausencias antes de proponer cómo resolverlas.
2. **Entrega de Graphify.** Comprueba que se abren la visualización local `graph.html`, los datos `graph.json` y el informe `GRAPH_REPORT.md` de `graphify-out/` cuando la versión instalada los genere. Indica las rutas reales. Revisa un recorrido de la lección hasta el inventario y otro desde el día de estudio hasta el calendario. Contrasta el conjunto de identificadores del grafo con los 57 del índice y enumera cualquier diferencia.
3. **Dirección visual.** Lee la skill `hallmark` y usa sus pasos de análisis, dirección y crítica de diseño. Documenta en `DESIGN_SYSTEM.md` la jerarquía, tipografía, color, espaciado, componentes, estados, movimiento y alternativas accesibles. Incluye el papel del águila y la adaptación a escritorio. Trabaja con los [recorridos de diseño](docs/02-DESIGN.md#visibilidad) y las [pruebas de experiencia](docs/13-TESTING.md#recorridos). Reserva la construcción de pantallas y las comprobaciones sobre una aplicación ejecutable para la fase autorizada.
4. **Plan y continuidad.** Registra en `PLAN.md` dependencias, decisiones reversibles y trabajo por fases. En `PROGRESS.md` deja los IDs revisados, las evidencias obtenidas y la próxima acción. Conserva la especificación original. Si alguna skill está ausente, documenta qué parte sigue pendiente y continúa con el análisis posible. Informa de las herramientas realmente utilizadas.

## Reanudar una revisión

```text
Lee PROGRESS.md si existe y comprueba el alcance vigente en START_PROMPT.md. Retoma los IDs pendientes desde TRACEABILITY.md. Consulta el grafo de Graphify, contrasta los apartados afectados y revisa con Hallmark las decisiones de diseño pendientes. Actualiza las evidencias y el siguiente paso. Sigue en revisión documental.
```
