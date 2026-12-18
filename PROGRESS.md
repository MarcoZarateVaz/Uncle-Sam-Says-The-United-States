# PROGRESS · Continuidad entre sesiones

Léelo primero al retomar (CLAUDE.md, START_PROMPT.md § Reanudar). Distingue siempre **cobertura documental** de **implementación probada**.

## Estado actual · 13 dic 2026

- **Alcance vigente**: Fase 3 (voz y vocabulario) autorizada por el propietario e implementada en la rama `claude/fase-3`. Fases 0, 1 y 2 fusionadas en `main` y publicadas en GitHub Pages.
- **Implementación**: 65 requisitos «Implementada y probada», 42 «Implementada parcialmente», 2 «Demostración», 136 «Pendiente» (ver [REQUIREMENTS_MATRIX.md](REQUIREMENTS_MATRIX.md) y `scripts/spec-graph/status.tsv`).
- **Contenido**: bancos oficiales 2008 (100) y 2025 (128) integrados en la rama `claude/bancos-uscis` (Sesión 5; 18 respuestas variables pendientes); el DEMO de 10 preguntas queda solo para quien aún no ha elegido versión.

## Sesión 13 · Fase 5, parte 6: cierre de la fase (17 dic 2026)

**Alcance**: lo pendiente de la Fase 5 que no depende de fuentes externas. Rama `claude/fase5-parte6`.

**Qué hay**: pistas en lecciones (`engines/learning/hint.ts`, botón en `LessonScreen`, `submitAnswer(..., hints)` guarda `hints` en el intento y en `questionStats.hintsUsed`); `WritingPractice.tsx` (dictado, 12 frases originales, historial `kind: 'writing'`); `RepeatAfter` en conversaciones; el centro de práctica tiene entrada para los 17 modos mínimos; textos en `scripts/i18n/add-f5f.py`.

**Comprobaciones ejecutadas**: `npm run check` OK (229 pruebas, 988 claves); `npm run build` OK, JS inicial 167,4 KB; Playwright 150/150.

**Fase 5: lo que NO se hizo y por qué**
- **Casos especiales de la entrevista (S40-R03)**: 50/20, 55/15, exención por discapacidad y otras circunstancias cambian el idioma o el formato del examen. Requieren verificar las reglas en fuentes oficiales y, para el civismo en otro idioma, respuestas oficiales traducidas que no tenemos. Solo está 65/20. Decisión del propietario.
- **Repaso por palabra con el planificador FSRS**: el vocabulario conserva su propio calendario por días (Fase 3, filtro «pendientes»); unificarlo es un cambio de modelo de datos que no hice sin tu visto bueno.
- Sin tiempo por respuesta, cola de evaluaciones, formatos 17–23 y 25 de S19 (10 de 25 pendientes), diálogos y frases originales sin revisión humana, zh/tl/vi sin revisar, voz solo probada con reconocimiento simulado (S24-R02 pendiente en dispositivos reales).

## Sesión 12 · Fase 5, parte 5: voz e historial (17 dic 2026)

**Alcance**: S39 y S40 (voz) y su historial, sobre `main` (partes 1 a 4 fusionadas). Rama `claude/fase5-parte5`.

**Qué hay**: `VoiceAnswer.tsx` (micrófono bajo petición que rellena el cuadro de respuesta; reutiliza `useMic` y `MicPanel`); `answer()` de conversaciones y `ItemResult` de la entrevista marcan lo hablado; el resumen de la entrevista calcula respuestas habladas y confianza media; `src/services/history.ts` y tabla `practiceRuns` (Dexie v5, en copia de seguridad); historial en las pantallas de conversaciones y entrevista; `stubSpeech` movido a `e2e/helpers.ts`; textos en `scripts/i18n/add-f5e.py` (zh, tl y vi sin revisar).

**Comprobaciones ejecutadas**: `npm run check` OK (228 pruebas, 983 claves); `npm run build` OK, JS inicial 167,3 KB; Playwright 142/142 (con el reconocimiento simulado, no un micrófono real).

**Pendiente (no hecho)**: probar la voz en micrófonos y navegadores reales (compatibilidad S24-R02), repetir con voz en conversaciones, evaluación fonética (fase 7), casos especiales por circunstancia (S40-R03), traducción de los diálogos a zh/tl/vi, modo escritura del centro de práctica, pistas en lecciones, repaso por palabra, revisión humana de textos y frases. La prueba offline V01 es intermitente en CI.

## Sesión 11 · Fase 5, parte 4: simulador de entrevista (17 dic 2026)

**Alcance**: S40 y S41-R02 sobre `main` (partes 1 a 3 fusionadas). Rama `claude/fase5-parte4`.

**Qué hay**: `src/engines/interview/` (10 modos, plan, pistas, resultados, parada anticipada; 11 pruebas) con `sentences.data.json` (6 lecturas y 6 frases de escritura originales); `src/services/interview.ts` (reglas de la versión activa, preguntas calificables hoy, orden por modo); `InterviewScreen.tsx` en `/interview`; textos en `scripts/i18n/add-f5d.py` (zh, tl y vi sin revisar); `e2e/interview.spec.ts` (12 pruebas, con axe en 3 vistas). El realista guarda un simulacro oficial en `simulations`; el entrenamiento nunca cuenta.

**Comprobaciones ejecutadas**: `npm run check` OK (225 pruebas, 976 claves); `npm run build` OK, JS inicial 167,3 KB; Playwright 136/136.

**Pendiente (no hecho)**: responder por voz y registrar reconocimiento de voz (hoy «sin datos»), temporizador por pregunta, más frases de lectura y escritura con fuente oficial (las actuales son originales de práctica), casos especiales por circunstancia de la persona (S40-R03), historial persistente de entrevistas, revisión humana de textos y de las frases, modo escritura del centro y pistas en lecciones.

## Sesión 10 · Fase 5, parte 3: conversaciones (17 dic 2026)

**Alcance**: S39 sobre `main` (partes 1 y 2 fusionadas). Rama `claude/fase5-parte3`. El simulador de entrevista (S40) no se tocó.

**Qué hay**: `src/engines/conversation/dialog.ts` (+ `dialog.test.ts`, 7 pruebas, valida cada árbol), `scenarios.data.json` (8 escenarios: saludos, presentaciones, cotidianas, instrucciones, información ficticia, EE. UU., educativas y entrevista; niveles 1 a 3), `ConversationScreen.tsx`, `e2e/conversation.spec.ts`, textos en `scripts/i18n/add-f5c.py` (zh, tl y vi sin revisar). Los diálogos son originales y el perfil es ficticio («Alex Rivera»); requieren revisión humana.

**Comprobaciones ejecutadas**: `npm run check` OK (214 pruebas, 903 claves); `npm run build` OK, JS inicial 167,2 KB; Playwright 124/124.

**Pendiente (no hecho)**: simulador de entrevista de 10 modos y resultados con 11 dimensiones (S40), responder por voz y repetir con voz en conversaciones, historial persistente, traducciones del diálogo a zh/tl/vi, proveedor dinámico (S39-R03, fase 7), modo escritura, S41-R02, pistas, SRS por palabra.

## Sesión 9 · Fase 5, parte 2: centro de práctica (16 dic 2026)

**Alcance**: S42 (centro de práctica) sobre `main` con la parte 1 ya fusionada. Rama `claude/fase5-parte2`.

**Qué hay**: `PracticeHub` convertido en centro (sugerencia diaria, duración 2/5/10/15 min → 3/8/15/23 preguntas, 16 entradas); modos `due`, `new`, `quick`, `random` y `topic` en `selectForPractice`; ruta única `/practice/:mode`; textos de pantallas diferidas en `locales/<l>.more.json` (`featureStrings()` en `src/i18n/index.ts`, comprobado por `i18n-keys.ts`); `scripts/i18n/add-f5b.py` (histórico: escribe en el JSON principal, hay que repartir a `.more.json`). Corregidas las filas S26-R01 y S41-R01 de la parte 1, que apuntaban a requisitos distintos.

**Comprobaciones ejecutadas**: `npm run check` OK (207 pruebas); `npm run build` OK, JS inicial 167,2 KB gzip (límite 170); Playwright 118/118 en la última pasada completa salvo una prueba nueva ajustada y repetida en verde (26/26 en `adaptive.spec.ts`).

**Pendiente (no hecho)**: conversaciones (S39), simulador de 10 modos y entrevista (S40), modo escritura y duración personalizada, unidad menos dominada y palabras difíciles como práctica de preguntas, entrenamiento adaptativo con etiqueta en simulacros (S41-R02), formatos restantes de S19, pistas y SRS por palabra. Nota: esas dos últimas áreas necesitan contenido nuevo (diálogos, perfiles ficticios) que debe revisarse.

## Sesión 8 · Fase 5, parte 1: aprendizaje adaptativo (16 dic 2026)

**Alcance**: Fase 5 de PLAN.md (apartados S26, S27, S28, S41), rama `claude/fase5-aprendizaje` desde `main` (PR 4 y PR 5 ya fusionados). ADR-029.

**Qué hay**: motores `src/engines/adaptive/` (fsrs, skills, stats, mastery, rotation con semilla, queues, readiness, recommend; 28 pruebas); servicio `src/services/adaptive.ts` (6 pruebas); Dexie v4; ganchos en `lessonSession.ts` y `MockExam.tsx`; pantallas `/stats`, `/practice/review`, `/practice/errors`, `/practice/question`; textos en 5 idiomas (`scripts/i18n/add-f5.py`).

**Comprobaciones ejecutadas**: `npm run check` OK; `npm run build` OK (JS inicial 169,9 KB de 170: margen mínimo, hay que vigilarlo); Playwright 105/106 en la pasada completa, el fallo (axe en /store, móvil) pasó al repetirlo; E2E nuevos en `e2e/adaptive.spec.ts` (V09, errores, repaso sin conexión, axe en 4 rutas). La prueba `voice.test.ts` de Fase 3 es intermitente.

**Pendiente (no hecho)**: centro de práctica de 17 modos, conversaciones, simulador de 10 modos y entrevista; entrenamiento adaptativo con semilla en simulacros; formatos restantes de S19; componente de evaluaciones en la preparación; seguimiento de pistas (las lecciones no tienen, `hintsUsed` = 0); SRS por palabra; recomendaciones que fuercen lecciones; optimizar pesos. Presupuesto de JS casi agotado: dividir el bundle antes de la parte 2.

## Sesión 7 · Fase 4: personajes y personalización (16 dic 2026)

**Alcance**: Fase 4 de PLAN.md, autorizada por el propietario. Rama `claude/fase4-personajes` desde `claude/bancos-uscis` (sin rehacer bancos ni Fase 3). Apartados: S07, S08, S09-R06, S37, S38 (S33-R01 en uso).

**Qué hay**: motor de emociones y reparto (`src/engines/characters/`, `characters.data.json`); catálogo, compra y avatar (`src/engines/store/`, `catalog.data.json`, `src/services/store.ts`); águila con 19 poses (`Eagle.tsx`); avatar por capas (`AvatarLayers.tsx`); pantallas Tienda, Inventario y Avatar (`src/features/store/`) que sustituyen a «próximamente»; textos en los 5 idiomas (`scripts/i18n/add-f4.py`; zh, tl y vi son borradores sin revisar). ADR-027 y ADR-028.

**Comprobaciones ejecutadas** (16 dic 2026, en este contenedor): `npm run check` OK; `npm run build` OK (JS inicial 168,6 KB gzip, límite 170); Playwright 92/92 en la pasada final. E2E nuevos: V06 (compra), V07 (avatar sin conexión) y axe en /store, /inventory, /avatar.

**Pendiente (no hecho)**: archivo Rive y diseño final del águila; dibujos de los otros 8 personajes; sincronía con voz y movimiento reducido sin prueba E2E; mecánica de Potenciadores; desbloqueo por desafíos; revisión de representación y de las traducciones; nombres (ADR-015); capturas en dispositivos reales.

## Sesión 6 · Respuestas que cambian: cargos y datos por estado, con cambio de mandato automático (16 dic 2026)

**Pedido del propietario**: que el usuario solo elija su estado y salgan solas las respuestas; investigar las pendientes por estado y los ganadores de las últimas elecciones para que el cambio de mandato ocurra solo. **Excluidos por decisión suya**: representantes de la Cámara (quedan para una actualización).

**Qué hay** (rama `claude/bancos-uscis`, sin push):
- `src/content/officials.json` (generado con `scripts/content/build-officials.py`): por cargo o escaño, una lista de **mandatos** con `startsOn`, `endsOn`, partido, variantes del nombre, fuentes y estado. `src/content/officials.ts` resuelve «quién ocupa el cargo hoy» solo con la fecha. Cubre presidente, vicepresidente, Presidente de la Cámara, presidente del Tribunal Supremo, nº de jueces, partido del presidente y, en los 50 estados, capital, gobernador y senadores. D.C. según USCIS: sin capital, gobernador ni senadores.
- Las preguntas oficiales que remitían a `testupdates` (6 en 2008, 4 en 2025) y las de «tu estado» (senador, gobernador, capital) se resuelven con esos datos; entran en lecciones, práctica y simulacro. «Mi estado» muestra solo valores verificados.
- **Regla de seguridad**: solo se califica un mandato `verified` (2 o más fuentes que coinciden). Sin mandato aplicable no se inventa nada: la pregunta queda sin calificar. Las fechas de inicio que son una estimación (regla del estado) tienen un margen de ±7 días sin calificar.
- Cambios ya programados: senadores del 3 ene 2027 (16 escaños que cambian de titular: AL, AK, IL, IA, KS, KY, LA, ME, MI, MN, MS, MT, NH, NC, TX, WY), 20 gobernadores nuevos en enero de 2027, Presidente de la Cámara hasta el 3 ene 2027 (después queda sin calificar hasta que se verifique al nuevo), presidente/vicepresidente hasta el 20 ene 2029. Hechos ya consumados: Hern (OK) juró el 30 nov 2026 y Kreiss-Tomkins (AK) asumió el 7 dic 2026.

**Fuentes** (17, con fecha y URL en `officials.json`): senate.gov (10 nov y 1 dic 2026), NGA (15 dic), MultiState (9 dic), Wikipedia (listas de senadores, gobernadores y elecciones 2026), CBS News y Roll Call (nuevos senadores), whitehouse.gov (12 dic), RealClearPolitics (Presidente de la Cámara), lista oficial USCIS 2025 (nº de jueces). **La copia de uscis.gov/citizenship/testupdates que pude leer estaba obsoleta (decía Biden/Harris) y no se usó**; las páginas llegaron como copia guardada, con la fecha de la propia página.

**Pendiente o con dudas** (no se califica hasta resolver):
- **Ohio** (Husted → Sherrod Brown: la ley de Ohio termina el mandato de Husted el 15 dic 2026, sin confirmar la toma de posesión) y **Carolina del Sur** (Darline Graham → Annie Andrews): solo se acepta el otro senador.
- **Fechas de investidura de los 20 gobernadores nuevos**: estimadas por la regla de cada estado, no verificadas una a una.
- **Minnesota y Tennessee**: Klobuchar y Blackburn ganan la gobernación y dejarán el Senado; el sucesor no está confirmado.
- Presidente de la Cámara desde el 3 ene 2027, y cualquier cambio de último momento (renuncias, fallecimientos, recuentos).
- Los datos del Presidente, VP y Speaker no se pudieron contrastar con la página oficial de USCIS (bloqueada en el entorno): conviene comprobarlos allí.
- Representantes de la Cámara: aplazados.
- Los resultados electorales de Wikipedia y MultiState son de diciembre de 2026 y algunos aún sin certificar (p. ej. Kansas, Oregón).

**Comprobaciones**: `npm run check` OK (lint, typecheck, Vitest 133/133, i18n, contenido: valida fuentes, solapes de mandatos, cobertura de 50 estados), `npm run build` OK (JS inicial 166,8 KB gzip, límite 170), Playwright 80/80.

## Sesión 5 · Integración de los bancos oficiales de USCIS (16 dic 2026)

**Alcance**: antes de la Fase 4, conectar los bancos oficiales 2008 (100 preguntas) y 2025 (128) a lecciones, práctica y simulacro. No es una fase nueva; la Fase 3 no se rehízo. Rama local `claude/bancos-uscis` desde `main` (276e13f). **Sin push ni publicación**, como pidió el propietario.

**Estado inicial comprobado**: `src/content/index.ts` cargaba solo `questions.demo.json` (10 preguntas) y no existía ninguna integración oficial previa ni simulacro. El flujo es `content/index.ts` → `lessonSession` (lecciones y práctica) → pantallas de voz (`PracticeScreens`, `speak_answer`).

**Fuentes** (carpeta `content-sources/uscis/`, copia literal):

| Versión | Documento | Fecha de comprobación |
| --- | --- | --- |
| 2008 | «Civics Questions and Answers (2008 version)», rev. 08/21 | 16 dic 2026 |
| 2025 | «128 Civics Questions and Answers (2025 version)», M-1778 (09/25) | 16 dic 2026 |

Las dos listas las aportó el propietario como documentos oficiales de USCIS. **www.uscis.gov no era accesible desde el entorno** (proxy 403), así que no se contrastó en línea la página «Study for the test» ni «Check for test updates». La procedencia de los archivos es la que declara el propietario; el texto y las respuestas fijas se copiaron del documento.

**Qué hay**:
- `scripts/content/build-uscis-banks.py` convierte cada lista en `src/content/banks/uscis-2008.json` y `uscis-2025.json`. Por pregunta: ID oficial (`2008-017`), versión, texto original en inglés, respuestas aceptadas con variantes opcionales (los paréntesis oficiales), cuántas respuestas distintas se piden, marca 65/20, notas oficiales, fuente y fecha. Sin traducciones ni explicaciones: viven aparte y hoy están vacías.
- Recuentos: 2008 → 100 preguntas, 20 con 65/20, 6 piden varias respuestas (9, 36, 51, 55, 64×3, 100). 2025 → 128, 20 con 65/20, 7 piden varias (10, 48, 65×3, 67, 69, 81×5, 126×3).
- **Pendientes y fuera de la calificación (superado en la Sesión 6 por los cargos con mandato)**: 2008 → 10 (presidente, vicepresidente, nº de jueces, presidente del Tribunal Supremo, partido, portavoz, y las locales: senadores, representante, gobernador, capital). 2025 → 8 (portavoz, presidente, vicepresidente, presidente del Tribunal Supremo y las locales). Las que remiten a `testupdates` no entran en ninguna lección ni simulacro; las locales dependen de «Mi estado» y se saltan si falta el dato verificado.
- `src/content/official.ts` deriva conceptos, distractores (de otras respuestas del mismo banco, comprobados con el evaluador real) y un curso por versión. `index.ts` activa el contenido con `activateExamVersion` (bancos como fragmentos aparte, precargados por el service worker). IDs con la versión (`q.2008.001`, `lesson.2025.s1.1`): el mismo número de dos versiones nunca se mezcla y el progreso queda aparte.
- Elección de versión: por fecha de presentación (19/10/2025 → 2008; 20/10/2025 → 2025) o a mano en el perfil/onboarding. **Sin fecha ni elección no se asume nada**: se ve el DEMO con aviso y enlace para elegir. El DEMO no rellena nunca un banco oficial.
- Simulacro nuevo (`/practice/mock`) con las reglas de la versión: 2008 → 10 preguntas y 6 aciertos; 2025 → 20 y 12; 65/20 → 10 de las 20 marcadas y 6 aciertos. Se detiene al aprobar o cuando ya no se puede. Con varias respuestas pedidas, repetir una no cuenta dos veces.

**Comprobaciones ejecutadas** (16 dic 2026, en este contenedor):

| Comprobación | Resultado |
| --- | --- |
| `npm run check` (lint, typecheck, Vitest, i18n, contenido) | OK · 119/119 pruebas (22 nuevas en `official.test.ts`) · 589 claves × 5 idiomas |
| `npm run content:check` | OK · valida los dos bancos (IDs únicos, 20 marcas 65/20, respuestas calificables, distractores seguros, curso sin respuestas pendientes) |
| `npm run build` | OK |
| `npx playwright test --trace off` (Pixel 7 y escritorio) | 76/76: 64 anteriores más 12 nuevas (fecha → banco, sin fecha → DEMO, recarga **sin conexión** con lección y simulacro del banco elegido, reglas del simulacro, axe de `/practice/mock`) |

**Pendiente (no hecho)**:
- Contrastar con uscis.gov (no accesible): páginas «Study for the test» y «Check for test updates», y rellenar las 18 respuestas pendientes una vez verificadas.
- Traducciones y explicaciones de las preguntas oficiales (es, zh, tl, vi): hoy solo inglés; no se inventaron.
- Datos verificados de senadores, gobernadores y representantes por estado (siguen sin verificar).
- Simulacro: sin historial guardado ni respuesta por voz (la voz sigue en lecciones y práctica; los ejercicios orales usan las preguntas oficiales). Probado con dobles de voz, no con micrófonos reales.
- Ejercicios de «ordenar palabras» y «completar» con preguntas oficiales largas: revisar la dificultad con personas.
- Matriz de compatibilidad real de voz (S24-R02) sigue pendiente.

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

## Sesión 14 · Cierre de la Fase 5 (parte 7)

PR 11 fusionado (cb77ddd). Joker aprobó los tres puntos. Hecho: 50/20 y 55/15 (`englishWaived` en `buildPlan`, selector en `/interview`), texto informativo de N-648, tarjeta FSRS por palabra (`scheduleWord`, `VocabularyEntry.card` opcional, sin migración). Pruebas: ver el PR. NO se hizo: contrastar con la página oficial de USCIS (no se pudo abrir; fuente secundaria), civismo traducido con intérprete, N-648 más allá de informar.

## Sesión 15 · Fase 6, parte 1: reportes y CSV

PR 12 fusionado (7c87171). Joker pidió continuar con la Fase 6. Hecho: motor puro `src/engines/reports`, servicio `src/services/reports.ts`, Dexie v6 (`reports`), pantallas `/report`, `/report/exercise`, `/reports`, `/help`, enlaces desde lección, resultados y ajustes, CSV seguro. Pruebas: ver el PR. NO se hizo (siguientes partes): adaptador de Google Apps Script con acuse verificable (S45-R06/R07/R08), gesto de agitar (S45-R03), notificaciones locales, actualización gubernamental en Actions, compatibilidad, auditoría de accesibilidad, optimización y guías de S57. Sin integración configurada ningún reporte puede pasar a «confirmado».

## Sesión 16 · Fase 6, parte 2: envío opcional de reportes

PR 13 fusionado (51fb7df). Hecho: `transport.ts` (cuerpo, tamaño, verificación del acuse), `reportSync.ts` (envío, reintentos, sincronización al abrir y al volver la conexión), `Code.gs` + guía, CSP condicionada a `VITE_REPORTS_ENDPOINT`, variable `REPORTS_ENDPOINT` en el flujo de CI, ADR-030. NO se hizo: probar contra un Apps Script real (requiere que Joker lo despliegue; el contrato se probó con dobles de los servicios de Google), el gesto de agitar. El propietario debe crear la variable de Actions `REPORTS_ENDPOINT` si quiere activar el envío.

## Sesión 17 · Fase 6, parte 3: recordatorios y notificaciones

PR 14 fusionado (4d9a92c). Hecho: motor puro `src/engines/notifications/reminders.ts`, servicio `src/services/reminders.ts` (ajustes en `settings`, claves ya mostradas, contexto desde Dexie), `ReminderBanner` en el shell, pantalla `/settings/notifications`, `notificationclick` en `sw.ts`. Sin cambios de esquema. NO se hizo: Web Push y avisos con la app cerrada (la plataforma no lo garantiza; F7), aviso de «unidades nuevas» (no hay dato fiable: el tipo existe pero no se dispara), probar notificaciones del sistema en dispositivos reales (S24-R02 / matriz de compatibilidad pendiente).

## Sesión 18 · Fase 6, parte 4: vigencia de datos gubernamentales

PR 15 fusionado (2c7e5de). Hecho: `src/content/freshness.ts`, `scripts/content/check-officials-freshness.ts` + `npm run content:fresh`, flujo semanal, procedimiento manual y aviso en «Mi estado». NO se hizo: ejecutar el flujo programado en GitHub (se probará al fusionar y con «Run workflow»), avisos de reverificación dentro de las lecciones, integración con APIs oficiales (futuro), datos de representantes de la Cámara (aplazados por Joker).

## Sesión 19 · Fase 6, parte 5: guías y entregables

Hecho: `guides/` (11 documentos; ver `guides/README.md`), inventario de dependencias generado, `npm run budget` en CI (S50-R04), S57-R02 parcial. Las guías describen lo que existe hoy y verifican cada afirmación con el código (p. ej. actualización de la PWA con aviso, esquema v6, textos de ajustes). NO se hizo: completar la matriz de dispositivos reales (`guides/COMPATIBILIDAD-E-INSTALACION.md` queda para Joker), auditoría con lector de pantalla real, licencia propia del código (decisión de Joker), guía de actualización gubernamental y de Google Sheets viven en `scripts/content/` e `integrations/` (PR de vigencia y PR 14). Informe de pruebas: ver el PR.


## Sesión 20 · Ajustes de uso (peticiones de Joker, 17 dic)

Joker pidió: todas las respuestas aceptadas en el mensaje correcto/incorrecto, reportar mientras se contesta, y arreglar la ruta en el móvil. Hecho: `acceptedAnswers()` en `LessonScreen.tsx` (filas por concepto con variantes; formatos de frase exacta conservan «Una respuesta válida»), botón `lesson-report-top`, zigzag de la ruta solo hacia la derecha con `margin-inline-start` acotado, `e2e/feedback.spec.ts` y `e2e/path-layout.spec.ts`, `scripts/i18n/add-f7a.py`. Nombres genéricos (águila, moneda, rangos) se mantienen hasta que Joker traiga los definitivos. Siguiente: reporte al agitar, contraste 50/20, 55/15 y N-648 con USCIS, auditoría de accesibilidad.

## Sesión 21 · Agitar para reportar, USCIS y accesibilidad

Hecho: `shake.ts` (detector puro), `services/shake.ts`, `ShakeWatcher` (perezoso en `AppShell`), casilla en Ajustes con permiso de movimiento (Chromium reciente también expone `DeviceMotionEvent.requestPermission`), `add-f7b.py`; `a11y-audit.spec.ts` y guía de auditoría; contraste de 50/20 y 55/15 con la hoja oficial de USCIS (CONTENT_SOURCES). NO se hizo: contrastar N-648 (uscis.gov devuelve error desde el contenedor; Joker puede abrir las instrucciones del formulario y anotar la edición), probar el agitado en un móvil real, auditoría con lector de pantalla.

## Sesión 22 · Fase 7, parte 1: plan de cuentas y sincronización (solo documental)

Joker decidió (18 dic): se queda como PWA; orden cuentas/sincronización, push, y al final voz avanzada, tutor y ligas; acceso con Google y enlace por correo; Supabase gratis al inicio; unión automática entre dispositivos; correo de Supabase para pruebas. Hecho: `PLAN-FASE7.md` (decisiones, qué se sincroniza, costes, pasos de Joker en Supabase y Google, riesgos). NO se hizo: código, proyecto Supabase, ADR (se escribirá al aprobar el plan). Graphify tenía la sesión caducada; se buscó en el repo directamente. Siguiente: Joker aprueba el plan y crea Supabase/Google.

## Sesión 23 · Fase 7, parte 1: cuentas y sincronización construidas (apagadas)

Joker pidió hacer todo lo pendiente antes de publicar en Supabase. Hecho: SQL con RLS (`supabase/migrations/0001_…sql`), esquema local v7 (`syncState`), motor de unión puro (`src/engines/sync/merge.ts`), servicio de sincronización con transporte inyectable (`src/services/sync.ts`), cliente Supabase perezoso (`src/services/account.ts`), pantalla `/settings/account` (visible solo con claves), CSP condicionada, variables de CI `SUPABASE_URL` y `SUPABASE_ANON_KEY`, textos en 5 idiomas (`scripts/i18n/add-f7c.py`), ADR-031, `guides/CUENTAS-SUPABASE.md`, CHANGELOG. Pruebas ejecutadas: `npm run check` (298 pruebas de Vitest, lint, tipos, i18n, contenido), `npm run build`, `npm run budget` (168 978 B de 170 000 B: queda poco margen), `npm run graph` y e2e de cuenta sin claves y con claves falsas (accesibilidad AA). NO se hizo: probar con un Supabase real (el servidor se simula en memoria), pantalla con sesión iniciada en un navegador (necesita servidor real), push, tutor, ligas y voz avanzada. Siguiente: Joker sigue la guía, prueba en su móvil y confirma; después, notificaciones push.

## Bloqueos

1. Verificación oficial del banco 2025, reglas del examen y datos gubernamentales (CONTENT_SOURCES.md). Sin esto el contenido sigue siendo demostración.
2. Revisión humana de las traducciones es, zh, tl y vi.
3. Archivos de v16: confirmar si `MarcoZarateVaz/Uncle-Sam-Says` es la v16 y autorizar una copia de consulta (ADR-016).
4. Nombres del águila, la moneda y los rangos (ADR-015).

## Siguiente acción

Revisión del PR de la Fase 6 parte 1. Después: Apps Script con acuse verificable, notificaciones, actualización gubernamental. Quedan de la Fase 5: contrastar 50/20, 55/15 y N-648 con USCIS, revisión humana de textos y voz en dispositivos reales. Después, Fase 6.

## Cómo mantener este archivo

Al final de cada sesión: alcance, IDs revisados, decisiones nuevas (con ADR), archivos tocados, pruebas **realmente ejecutadas** con su resultado, bloqueos y siguiente acción. Regenera el grafo (especificación + código) y la matriz con `python3 -I scripts/spec-graph/build_graph.py`.
