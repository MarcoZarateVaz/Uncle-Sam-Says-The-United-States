# GRAPH_REPORT · Uncle Sam Says v0.1

Generado por `scripts/spec-graph/build_graph.py` a partir de `docs/`, `TRACEABILITY.md`, `scripts/spec-graph/requirements.tsv` y `scripts/spec-graph/curated.py`. Abre [graph.html](graph.html) en un navegador (funciona sin conexión) o consume [graph.json](graph.json).

## Integridad de la fuente

- Segmentos S00–S57 encontrados: **58** de 58.
- Texto reconstruido: **90.040** caracteres y **92.306** bytes.
- SHA-256: `5b4ce9095905401a908e4e2f6779c5b8da4f66421a7e1413233d8fd1071091d3` → **coincide** con TRACEABILITY.md.

## Cobertura de los 57 apartados

- IDs en el índice: 57. IDs en el grafo: 57.
- Faltan en el grafo: ninguno. Faltan en el índice: ninguno. Sobrantes: ninguno.
- Requisitos derivados: **245**; todos los apartados tienen al menos uno: sí.
- Apartados sin ningún cruce entrante en el índice: S01, S04.
- Apartados cubiertos por los recorridos V01–V09: 23 de 57. Sin recorrido propio (se cubren con S55 y pruebas por requisito): S01, S02, S03, S04, S05, S06, S09, S11, S12, S13, S14, S15, S16, S17, S19, S20, S22, S23, S25, S26, S27, S28, S39, S40, S41, S42, S45, S46, S47, S53, S54, S55, S56, S57.

## Tamaño

| Tipo de nodo | Cantidad |
| --- | ---: |
| requisito | 245 |
| entidad | 74 |
| archivo | 60 |
| apartado | 57 |
| módulo | 53 |
| pantalla | 50 |
| incidencia | 24 |
| documento | 15 |
| fusión v16 | 14 |
| evento | 12 |
| recorrido | 9 |
| fase | 8 |
| prueba | 8 |
| navegación | 7 |

Relaciones: **1995** · explícitas 796 · derivadas 490 · inferidas 709.

Explícita = está escrita en el paquete (marcadores, cruces del índice, «Consultar también», recorridos, pantallas y entidades). Derivada = desglose S##-R## de este análisis. Inferida = criterio del análisis (dependencias, módulo responsable, flujo de eventos, incidencias); revísala antes de tratarla como requisito.

## Nodos más conectados

Grado sin contar pertenencias (contiene, desglosa, planificado en, define).

| Nodo | Grado |
| --- | ---: |
| Gestión de contenido | 37 |
| S51 · Instalación, uso offline y persistencia | 30 |
| S11 · Banco cívico y versiones | 27 |
| S20 · Evaluación de respuestas | 26 |
| S48 · Diseño y navegación | 25 |
| Onboarding.tsx | 25 |
| S31 · Rachas, calendario y protectores | 23 |
| S28 · Dominio y preparación | 21 |
| S09 · Bienvenida y perfil inicial | 21 |
| Motor educativo y ruta | 21 |
| data.ts | 21 |
| index.ts | 21 |
| S38 · Tienda e inventario | 20 |
| Fase 1 · Fundamentos | 20 |
| S52 · Modelo de datos | 19 |

## Recorridos verificados en el grafo

**Lección → Inventario** · SC14 · Lección interactiva → Lección completada → Cofre ganado en la ruta → SC21 · Apertura de cofre → Objeto entregado al inventario → SC29 · Inventario

**Día de estudio → Calendario** · Actividad de estudio registrada → Día local válido (actividad mínima) → Racha y récord recalculados → SC33 · Calendario

Ambos recorridos existen usando solo aristas de flujo y navegación. Las celebraciones (cofre, nivel, misión) son pasos intermedios; el estudiante siempre vuelve a la ruta desde Resultados (SC19 → SC11).

## Contradicciones, vacíos y ambigüedades

| ID | Tipo | Apartados | Hallazgo | Propuesta |
| --- | --- | --- | --- | --- |
| C01 | contradicción | S57 | S57 ordena empezar a programar tras documentar; START_PROMPT y CLAUDE.md limitan la primera sesión a documentación. | Prevalece la instrucción del propietario: programar solo con autorización expresa (ADR-001). |
| C02 | contradicción | S22, S06 | S22 sugiere rojo = diferencia y azul = palabra adicional; S06 usa rojo #B31942 y azul #0A3161 como colores de marca. | Colores semánticos separados de los de marca y siempre con símbolo y texto (ADR-008). |
| C03 | contradicción | S48, S32 | S48 exige un indicador de vidas en la barra superior; S32 hace las vidas opcionales y desactivables. | Indicador condicionado al feature flag; el hueco lo ocupa el nivel. |
| C04 | contradicción | S29, S35 | S29 premia la misión diaria con XP y S35 propone la misión «Obtener 50 XP»: bucle de retroalimentación. | El XP de misiones no cuenta para misiones de XP (ADR-010). |
| C05 | contradicción | S08, S41, S55 | S08 pide reacciones aleatorias; S41/S55 exigen resultados reproducibles en pruebas. | Un único RNG con semilla inyectable para animación, selección y cofres. |
| C06 | tensión | S31, S33, S04 | Vender protectores de racha (S33) roza el principio 19 de S04 (sin mecanismos manipuladores). | Protectores con tope, también ganables estudiando, sin mensajes de urgencia ni culpa. |
| C07 | tensión | S34, S33, S04 | Cofres aleatorios frente a la prohibición de apuestas y manipulación. | Cofres nunca comprables, probabilidades visibles, contenido cosmético o útil no indispensable. |
| C08 | incoherencia editorial | S49 | El refuerzo de 02-DESIGN cita «vistas de detalle de racha, logro y avatar que exige el apartado 49», pero S49 no enumera vistas de detalle. | Tratar los detalles como estados de las pantallas 27, 30 y 34; no se añaden pantallas. |
| C09 | ambigüedad | S49, S31 | S49 separa Calendario (33) y Rachas (34); los refuerzos hablan de un único «Calendario de rachas». | 33 = calendario mensual; 34 = detalle de racha con hitos y protectores; misma ruta /streak. |
| C10 | ambigüedad | S36, S49 | S49 dice «Logros» (27); los refuerzos dicen «Medallas». | Una colección: nombre visible «Medallas», entidad Achievement. |
| C11 | ambigüedad | S19, S40, S50 | Formato 20 con tiempo y entrevista con tiempo configurable frente a «sin temporizadores obligatorios». | Temporizador apagado por defecto y siempre opcional fuera del modo realista verificado. |
| C12 | riesgo técnico | S45 | Apps Script y CORS: el frontend puede no leer la respuesta y S45 prohíbe usar respuestas opacas como confirmación. | POST text/plain con acuse JSON que repite el id; si no se puede leer, queda pendiente (ADR-011). |
| C13 | tensión | S05, S50 | Rive y Lottie a la vez, más Motion, frente al rendimiento en gama baja. | Un único runtime de personajes (Rive) cargado bajo demanda, con SVG estático de respaldo (ADR-006). |
| C14 | ambigüedad | S16, S30, S17 | «Nivel» designa a la vez un escalón de contenido (S16) y el nivel de XP del usuario (S30). | Glosario: «tramo» para contenido en la interfaz, «nivel» solo para XP; entidades Level y UserLevel. |
| G01 | vacío | S02, S11, S12, S15 | Los ocho archivos de v16 no están en el paquete (legacy-reference/LEEME.md). Graphify muestra un repositorio MarcoZarateVaz/Uncle-Sam-Says con apps-script.gs, sw.js y standalone.html. | Autorizar su incorporación como copia de consulta antes de importar contenido. |
| G02 | vacío | S11, S13, S14, S40 | No hay aún fuentes oficiales capturadas: lista de 128 preguntas, reglas 2025 y funcionarios por estado. | CONTENT_SOURCES.md lista cada fuente y su estado de verificación. |
| G03 | vacío | S07, S33, S30, S28 | Sin nombres definitivos para el águila, la moneda, los rangos y el Readiness Score. | Nombres provisionales en configuración; decisión del propietario. |
| G04 | vacío | S50 | S50 pide objetivos de rendimiento medibles sin fijarlos. | Presupuesto propuesto en PLAN.md. |
| G05 | vacío | S31 | No se define la actividad mínima de un día válido. | Propuesta: una lección o repaso completado, o 5 minutos efectivos; configurable. |
| G06 | vacío | S11, S40 | Reglas especiales por edad y residencia y modalidades del test 2025 sin verificar. | Verificar en uscis.gov antes de la fase 1. |
| G07 | riesgo | S10, S23, S24 | Disponibilidad de voces y reconocimiento en tagalo y vietnamita no garantizada por Web Speech. | Detección por capacidades y alternativa textual por idioma. |
| G08 | vacío | S32 | «Modos determinados» de consumo de vidas sin especificar. | Propuesta: solo evaluaciones de unidad y desafíos; nunca práctica, repaso ni voz. |
| G09 | ambigüedad | S29 | «Lección perfecta 15 XP»: no se indica si sustituye o suma a los 10 de la lección normal. | Sustituye (15 en total); configurable. |
| G10 | vacío | S13 | Jurisdicciones adicionales (DC, territorios) sin reglas de senadores y representantes. | Modelar respuestas especiales por jurisdicción tras verificación oficial. |

## Enlaces del paquete

Todos los enlaces relativos y sus anclas resuelven.

## Cómo mantenerlo

1. Edita `requirements.tsv` o `curated.py` (nunca `graph.json` a mano).
2. Ejecuta `python3 -I scripts/spec-graph/build_graph.py` desde la raíz.
3. Revisa en este informe la cobertura (57/57), la huella y los recorridos.
4. Cuando exista código, añade a cada requisito su archivo y prueba en `REQUIREMENTS_MATRIX.md` y conecta el repositorio al servicio Graphify para el grafo de código.

## Código (Fase 1)

Generado desde `src/`, `e2e/` y `scripts/content-validation/` por `scripts/spec-graph/code_layer.py`. 68 archivos (8 de pruebas), 9477 líneas, 171 importaciones internas, 60 enlaces archivo → requisito tomados de `status.tsv`.

| Comprobación | Resultado |
| --- | --- |
| Ciclos de importación | ninguno |
| Saltos de capa (motores → otras capas; servicios o base de datos → interfaz) | ninguno |
| Archivos sin importar | `src/config/flags.ts` |
| Por carpeta | app 4, components 7, config 2, content 8, database 1, e2e 3, engines 11, features 11, i18n 6, raíz 3, scripts 2, services 6, styles 3, tests 1 |

**Más importados**: `src/content/index.ts` (15), `src/app/data.ts` (12), `src/components/Icons.tsx` (9), `src/engines/learning/exercises.ts` (8), `src/content/schema.ts` (7), `src/database/db.ts` (7), `src/components/Eagle.tsx` (6), `src/engines/assessment/types.ts` (6), `src/services/clock.ts` (5), `src/services/questions.ts` (5).

Tipos de nodo nuevos: *archivo* y *prueba*. Relaciones: *importa*, *prueba*, *pertenece a* (módulo), *implementa* (requisito), *implementa pantalla* (S49) y *verifica* (recorrido V01–V09).

