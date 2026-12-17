# REQUIREMENTS_MATRIX · Uncle Sam Says v0.1

Generada desde `scripts/spec-graph/requirements.tsv` por `build_graph.py`. No la edites a mano: edita el TSV y regenera.

**Estado** según [S55](docs/13-TESTING.md#s55), tomado de `scripts/spec-graph/status.tsv` (solo con evidencia ejecutada); el resto sigue en **Pendiente**. La cobertura documental es completa (57/57).

**Estados** · Demostración 2 · Implementada parcialmente 70 · Implementada y probada 89 · Pendiente 84

**Totales** · 245 requisitos · F0 20 · F1 105 · F2 30 · F3 23 · F4 16 · F5 32 · F6 14 · F7 5

Pruebas: U Unitaria · I Integración · E E2E · A Accesibilidad · C Validación de contenido · D Revisión documental · M Manual en dispositivo.


### [S01 · Equipo y responsabilidades](docs/00-PROJECT.md#s01)

Límite: Autoría y recursos originales.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S01-R01 | Asignar responsables revisables para contenido, accesibilidad, diseño, voz, pruebas, seguridad e internacionalización (23 perfiles del equipo). | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S01-R02 | Experiencia inspirada conceptualmente en Duolingo (progresión, gamificación, ejercicios, personajes, recompensas, adaptación) con identidad, personajes, código, recursos y arquitectura propios. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S01-R03 | Ningún elemento protegido de Duolingo copiado literalmente (búho, nombres, ilustraciones, sonidos, textos). | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |

### [S02 · Alcance de la versión anterior](docs/00-PROJECT.md#s02)

Incidencias G01 · Límite: La referencia histórica requiere revisión.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S02-R01 | No reutilizar arquitectura, interfaz, HTML monolítico, CSS, mapa de niveles, algoritmos de evaluación ni código de v16; proyecto nuevo. | Gestión de contenido | F0 | Revisión documental | Pendiente | — | — |
| S02-R02 | Extraer de v16 solo los 14 elementos autorizados (banco 128, respuestas, multirrespuesta, categorías, traducciones, explicaciones, estados, reglas estatales, dificultad, rotación, repaso de errores, reportes, offline, identidad/águila). | Gestión de contenido | F0 | Validación de contenido | Pendiente | — | — |
| S02-R03 | Normalizar, verificar y adaptar al nuevo modelo todo lo extraído, con registro archivo/versión/elemento/fuente/fecha/estado. | Gestión de contenido | F0 | Validación de contenido | Pendiente | — | — |
| S02-R04 | Si faltan archivos de v16: no inventar; documentar importaciones pendientes y usar datos de demostración identificados. | Gestión de contenido | F1 | Validación de contenido | Implementada y probada | `src/content/questions.demo.json` | content.test.ts; validate.ts (demo marcado, nunca «official») |

### [S03 · Objetivo y visión](docs/00-PROJECT.md#s03)

Límite: Conservar la práctica de inglés y de civismo.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S03-R01 | Cubrir historia, gobierno, derechos y responsabilidades, símbolos y festivos, preguntas oficiales, vocabulario, comprensión oral, pronunciación, lectura, escritura, voz, conversación, entrevista. | Motor educativo y ruta | F1 | Revisión documental | Pendiente | — | — |
| S03-R02 | Recorrido de habilidad en 9 pasos: comprender, reconocer conceptos, recordar, escuchar, interpretar, formular, pronunciar, responder sin pistas, confianza en entrevista. | Motor educativo y ruta | F5 | E2E | Pendiente | — | — |
| S03-R03 | Sensación de videojuego educativo premium para adultos. | Sistema de diseño | F1 | Revisión documental | Pendiente | — | — |

### [S04 · Principios del producto](docs/00-PROJECT.md#s04)

Incidencias C06, C07 · Límite: La estimación académica tiene límites.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S04-R01 | Los 20 principios se registran como criterios de revisión en cada fase (diversión, progreso, móvil primero, error como oportunidad, adaptación, recompensas al servicio del aprendizaje, separación académico/juego, adultos mayores, baja exigencia tecnológica, ritmo propio, sin bloqueo económico, sin penalización técnica, métricas reales, offline, privacidad, crecimiento, identidad original, verificación periódica, sin manipulación, sin garantía de aprobado). | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S04-R02 | Un error técnico no penaliza ni impide seguir estudiando. | Motor de evaluación | F1 | E2E | Implementada y probada | `src/services/lessonSession.ts` | technical_error no cuenta como fallo (summarize); lessonSession.test.ts |
| S04-R03 | Revisión anti-patrones manipuladores (culpa, urgencia falsa, pago para avanzar) antes de cerrar cada fase de gamificación. | Gobierno del proyecto | F2 | Revisión documental | Implementada y probada | `DECISIONS.md` | ADR-021: revisión anti-manipulación de F2 (sin culpa, sin urgencia falsa, sin pago, cofres no comprables) |
| S04-R04 | Ninguna puntuación interna se presenta como garantía de aprobación. | Dominio y Readiness | F5 | Unitaria | Pendiente | — | — |

### [S05 · Arquitectura tecnológica](docs/01-ARCHITECTURE.md#s05)

Incidencias C13 · Límite: Alojamiento estático y dependencias compatibles.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S05-R01 | Stack de partida: React, TypeScript estricto, Vite, Tailwind, Motion, Rive/Lottie, Zustand, Dexie/IndexedDB, Zod, Workbox, i18next, Web Speech, Web Audio, Vitest, RTL, Playwright, ESLint, Prettier, GitHub Actions; verificar mantenimiento, licencia y compatibilidad antes de fijar. | Arquitectura y estructura | F0 | Revisión documental | Pendiente | — | — |
| S05-R02 | 25 motores/gestores como módulos independientes (educativo, ejercicios, evaluación, gamificación, recompensas, niveles, adaptativo, repetición espaciada, voz, pronunciación, vocabulario, conversaciones, entrevistas, personajes, avatares, perfiles, contenido, gobierno, traducciones, progreso, reportes, estadísticas, notificaciones, persistencia, sincronización futura). | Arquitectura y estructura | F1 | Revisión documental | Pendiente | — | — |
| S05-R03 | Lógica de negocio separada de componentes; sin dependencias circulares (verificado en CI). | Arquitectura y estructura | F1 | Unitaria | Implementada parcialmente | `eslint.config.js` | ESLint impide a engines/ importar UI, servicios o BD; sin comprobación de ciclos aún |
| S05-R04 | Sin valores importantes en componentes; sin credenciales en el frontend; sin dependencia obligatoria de servicios de pago. | Arquitectura y estructura | F1 | Unitaria | Implementada parcialmente | `src/config/learning.ts` | Sin credenciales ni servicios de pago; parámetros centralizados solo del motor educativo |
| S05-R05 | Compatible con hosting estático y GitHub Pages (subdirectorio). | PWA y offline | F1 | E2E | Implementada y probada | `vite.config.ts` | Build con base /Uncle-Sam-Says-The-United-States/, 404.html; E2E sobre vite preview |
| S05-R06 | Servicios con backend aislados tras interfaces y adaptadores. | Arquitectura y estructura | F1 | Unitaria | Pendiente | — | — |

### [S06 · Identidad y dirección visual](docs/02-DESIGN.md#s06)

Incidencias C02 · Límite: Evitar confusión con organismos oficiales.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S06-R01 | Nombre «Uncle Sam Says» consistente en app, manifest, documentación, bienvenida, iconos, metadatos, configuración e instalación. | Sistema de diseño | F1 | E2E | Pendiente | — | — |
| S06-R02 | Identidad nueva que transmite amabilidad, confianza, motivación, diversión, profesionalismo, claridad, progreso e identidad estadounidense. | Sistema de diseño | F0 | Revisión documental | Pendiente | — | — |
| S06-R03 | Paleta complementaria derivada de #0A3161, #B31942, #FFFFFF, #D9AE4E: fondos claros/oscuros, secundarios, progreso, recompensas, estados, personajes, categorías. | Sistema de diseño | F0 | Revisión documental | Pendiente | — | — |
| S06-R04 | Aspecto adulto (no exclusivamente infantil): ilustración, formas suaves, botones táctiles, tipografía legible, jerarquía moderna. | Sistema de diseño | F1 | Accesibilidad | Pendiente | — | — |
| S06-R05 | Sin sellos oficiales ni elementos que sugieran pertenencia a USCIS o al Gobierno; aviso de producto independiente. | Sistema de diseño | F1 | Revisión documental | Implementada y probada | `src/i18n/locales/*.json` | Aviso de app independiente en bienvenida, barra lateral, perfil y fuentes; axe E2E |

### [S07 · Águila y personajes](docs/07-CHARACTERS.md#s07)

Depende de S06 · Incidencias G03 · Límite: Diseños y voces configurables, con identidad propia.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S07-R01 | Águila calva original como centro de la identidad: amigable, expresiva, reconocible, carismática, motivadora, apta para todas las edades, fácil de animar y de iconizar. | Personajes y emociones | F4 | Revisión documental | Implementada parcialmente | `src/components/Eagle.tsx` | Águila calva original en SVG con 19 poses; el diseño final y el archivo Rive esperan la aprobación del propietario (ADR-028) |
| S07-R02 | El águila da la bienvenida, presenta lecciones, explica, celebra, motiva tras errores, acompaña, reacciona en voz, presenta recompensas, conversa, aparece en hitos y en onboarding. | Personajes y emociones | F4 | E2E | Implementada parcialmente | `src/app/character.ts` | Reacciona en lección, resultados, premios, cofre, nivel y micrófono; E2E comprueba su presencia y emoción inicial. Faltan conversación y entrevista (F5) |
| S07-R03 | Universo de 9 personajes (águila, historia, gobierno, inglés, pronunciación, vocabulario, conversación, entrevistador, figura inspirada en Uncle Sam original) con id, nombre, rol, personalidad, apariencia, estilo, expresiones, animaciones, voz, diálogos, reacciones y recursos. | Personajes y emociones | F4 | Unitaria | Implementada parcialmente | `src/engines/characters/characters.data.json` | 9 personajes con todos los campos, validados en emotions.test.ts; solo el águila tiene dibujo; voces y diálogos son provisionales |
| S07-R04 | Nuevos personajes se añaden por configuración y recursos, sin código. | Personajes y emociones | F4 | Unitaria | Implementada parcialmente | `src/engines/characters/cast.ts` | validateCast acepta personajes nuevos solo con configuración (emotions.test.ts); falta el cargador de recursos de dibujo por personaje |
| S07-R05 | Ninguna copia del búho ni de los personajes de Duolingo. | Personajes y emociones | F4 | Revisión documental | Implementada parcialmente | `src/components/Eagle.tsx` | Dibujo propio sin copiar personajes existentes; revisión del propietario pendiente |

### [S08 · Emociones y animaciones](docs/07-CHARACTERS.md#s08)

Depende de S07 · Incidencias C05 · Límite: La animación debe dejar avanzar.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S08-R01 | Máquina de estados con las 19 emociones mínimas (idle … volando). | Personajes y emociones | F4 | Unitaria | Implementada y probada | `src/engines/characters/emotions.ts` | 19 emociones y reglas por evento; emotions.test.ts |
| S08-R02 | Mapa evento→reacción (correcta, incorrecta, racha de aciertos, nivel, micrófono, voz, cofre, logro, entrevista, regreso) con prioridades, cancelación y variantes aleatorias con semilla. | Personajes y emociones | F4 | Unitaria | Implementada y probada | `src/engines/characters/emotions.ts` | Eventos, prioridades, bucles que se sueltan, variantes con semilla sin repetir; emotions.test.ts |
| S08-R03 | Animación separada de la lógica educativa; entradas, salidas, transiciones, bucles, sincronía básica con voz. | Personajes y emociones | F4 | Unitaria | Implementada parcialmente | `src/app/character.ts` | Animación separada de la lógica; entradas, bucles y sincronía con la síntesis de voz (useSpeechSync). Sin prueba E2E de la sincronía |
| S08-R04 | Alternativa SVG/CSS/estática; respeta prefers-reduced-motion; la app funciona con animaciones desactivadas. | Personajes y emociones | F4 | Accesibilidad | Implementada parcialmente | `src/styles/base.css` | Pose estática por emoción y animación CSS anulada con movimiento reducido; axe sin infracciones; sin prueba E2E con movimiento reducido |

### [S09 · Bienvenida y perfil inicial](docs/02-DESIGN.md#s09)

Depende de S10, S13, S37 · Límite: Datos personales opcionales cuando proceda.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S09-R01 | Detectar idioma del dispositivo, permitir cambiarlo, persistir la elección y mantener visible el botón «Language». | Onboarding | F1 | E2E | Implementada y probada | `src/i18n/index.ts` | E2E: cambio a chino, html lang zh-Hans; persistencia en preferencias |
| S09-R02 | Preguntas de perfil educativo (idioma principal, nivel de inglés, conocimiento de EE. UU., habilidades, comodidad oral, proceso iniciado, fecha de entrevista), opcionales cuando no sean necesarias. | Onboarding | F1 | E2E | Implementada parcialmente | `src/features/onboarding/Onboarding.tsx` | Nivel de inglés, comodidad oral y fecha de entrevista; faltan otras preguntas de S09 |
| S09-R03 | Determinar versión del examen por fecha de presentación de la solicitud con reglas oficiales verificadas; nunca asumir una versión única. | Onboarding | F1 | Unitaria | Demostración | `src/content/exam-versions.json` | Elección por fecha probada (content.test.ts); reglas oficiales pendientes de verificación |
| S09-R04 | Pedir estado de residencia para personalizar el contenido gubernamental. | Onboarding | F1 | E2E | Implementada y probada | `src/features/onboarding/Onboarding.tsx` | E2E V01 con estado CA |
| S09-R05 | Meta diaria: 5, 10, 15, 20, 30 minutos o personalizada. | Onboarding | F1 | Unitaria | Implementada parcialmente | `src/services/profile.ts` | 5, 10, 15, 20, 30 min; falta valor personalizado |
| S09-R06 | Avatar inicial creado o prediseñado. | Onboarding | F1 | E2E | Implementada y probada | `src/components/Avatar.tsx` | Seis avatares prediseñados expresados como capas (presetAvatar); E2E onboarding |
| S09-R07 | Diagnóstico opcional (cívico, vocabulario, lectura, escucha, formulación, oral si hay compatibilidad), omitible; recomienda ruta modificable. | Onboarding | F1 | E2E | Implementada parcialmente | `src/features/onboarding/Onboarding.tsx` | Diagnóstico cívico opcional y omitible (placementIndex, learning.test.ts); faltan vocabulario, lectura, escucha y oral |
| S09-R08 | Nunca obligar a compartir información migratoria sensible. | Privacidad | F1 | Revisión documental | Implementada y probada | `src/database/db.ts` | El perfil no tiene campos migratorios sensibles; todo es opcional |

### [S10 · Cinco idiomas](docs/01-ARCHITECTURE.md#s10)

Depende de S54 · Incidencias G07 · Límite: Distinguir traducciones de formulaciones oficiales.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S10-R01 | Inglés, español, chino simplificado, tagalo y vietnamita completos (no solo la navegación). | Traducciones e idiomas | F1 | E2E | Implementada parcialmente | `src/i18n/locales` | Interfaz completa en 5 idiomas (borradores automáticos pendientes de revisión humana); E2E de lección en 5 idiomas |
| S10-R02 | Doce idiomas separables: interfaz, instrucciones, preguntas originales, traducciones, explicaciones, conversaciones, personajes, TTS, ASR, notificaciones, reportes, contenido. | Traducciones e idiomas | F1 | Unitaria | Pendiente | — | — |
| S10-R03 | Contenido oficial en inglés conservado; traducciones marcadas como ayuda, nunca como formulación oficial. | Traducciones e idiomas | F1 | Validación de contenido | Implementada y probada | `src/features/lesson/LessonScreen.tsx` | Pregunta en inglés con lang="en"; traducción como ayuda ocultable |
| S10-R04 | Detección inicial, persistencia, selector, fallbacks controlados, fechas locales, pluralización, caracteres internacionales y fuentes adecuadas. | Traducciones e idiomas | F1 | Unitaria | Implementada parcialmente | `src/i18n/index.ts` | Detección, persistencia, plurales, fuentes Nunito (incl. vietnamita); fuente china del sistema |
| S10-R05 | Validación de claves y detección de traducciones faltantes en CI. | Traducciones e idiomas | F1 | Unitaria | Implementada y probada | `scripts/content-validation/i18n-keys.ts` | npm run i18n:check en CI |
| S10-R06 | Arquitectura preparada para nuevos idiomas. | Traducciones e idiomas | F1 | Revisión documental | Implementada y probada | `src/content/locales.ts` | Añadir un idioma = un JSON y una entrada en LOCALES |

### [S11 · Banco cívico y versiones](docs/04-CITIZENSHIP.md#s11)

Depende de S52, S02 · Incidencias G01, G02, G06 · Límite: Validación de contenido y vigencia pendientes.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S11-R01 | Banco de 128 preguntas (versión 2025) verificado contra USCIS; no asumir completitud de v16. | Gestión de contenido | F1 | Validación de contenido | Pendiente | — | Banco 2025 sin verificar; solo 10 preguntas de demostración |
| S11-R02 | Esquema de pregunta con los 23 campos mínimos (id interno, id oficial, versión, categoría, subcategoría, original, traducciones, respuestas oficiales/alternativas, cantidad requerida, conceptos, explicaciones, palabras clave, dificultad, fuente, URL, fecha verificación, vigencia, estado validación, dependencias ubicación/temporales, multimedia, tipos de ejercicio). | Gestión de contenido | F1 | Unitaria | Pendiente | — | — |
| S11-R03 | Múltiples versiones de examen coexistentes sin sobrescritura (100 previas, 128, transición, edad/residencia, exenciones, requisitos de inglés, modalidades) tras validación oficial. | Gestión de contenido | F1 | Unitaria | Pendiente | — | — |
| S11-R04 | Cambiar contenido no altera automáticamente el progreso. | Gestión de contenido | F1 | Unitaria | Pendiente | — | — |
| S11-R05 | Importador que detecta duplicados, faltantes, respuestas vacías, traducciones incompletas, referencias inválidas, cantidades incoherentes, versiones erróneas y datos gubernamentales sin verificar. | Gestión de contenido | F1 | Unitaria | Implementada parcialmente | `scripts/content-validation/validate.ts` | Duplicados, referencias, distractores válidos, formatos sin contenido, gobierno sin verificar |
| S11-R06 | Contenido en JSON con esquemas validados; preparado para CMS/BD remota. | Gestión de contenido | F1 | Validación de contenido | Implementada y probada | `src/content/schema.ts` | Zod en CI y content.test.ts |
| S11-R07 | Nunca inventar preguntas oficiales; ejercicios derivados marcados y separados del banco. | Gestión de contenido | F1 | Validación de contenido | Implementada y probada | `scripts/content-validation/validate.ts` | Una pregunta demo no puede declararse oficial |

### [S12 · Respuestas válidas y conceptos](docs/04-CITIZENSHIP.md#s12)

Depende de S11 · Incidencias G01 · Límite: Variantes admitidas según la fuente.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S12-R01 | Grupos semánticos de respuesta: id de concepto, oficial, variantes, sinónimos verificados, palabras esenciales, condiciones, dependencias de perfil. | Motor de evaluación | F1 | Unitaria | Pendiente | — | — |
| S12-R02 | Distinguir una-de-varias, dos, tres o más respuestas distintas; dos formulaciones del mismo concepto cuentan una vez. | Motor de evaluación | F1 | Unitaria | Pendiente | — | — |
| S12-R03 | Opción múltiple: una válida aleatoria, distractores incorrectos, ninguna otra válida como distractor, orden y respuesta correcta variados. | Motor de ejercicios | F1 | Unitaria | Implementada y probada | `src/engines/learning/exercises.ts` | learning.test.ts (una válida, ningún distractor válido) |
| S12-R04 | Selección múltiple: indica cuántas, conceptos distintos, valida cada una, explica faltantes. | Motor de ejercicios | F1 | Unitaria | Implementada y probada | `src/engines/assessment/evaluate.ts` | evaluateSelection; evaluate.test.ts |
| S12-R05 | Respuestas abiertas sin coincidencia parcial ingenua: negaciones, contradicciones, números, nombres propios, incompletas; ambigua → revisión o nuevo intento. | Motor de evaluación | F1 | Unitaria | Implementada parcialmente | `src/engines/assessment/evaluate.ts` | Negaciones, números, ambigüedad; evaluate.test.ts; faltan sinónimos verificados |

### [S13 · Mi estado](docs/04-CITIZENSHIP.md#s13)

Depende de S14 · Incidencias G02, G10 · Límite: Puede faltar el representante o su verificación.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S13-R01 | Módulo central My State con 50 estados y jurisdicciones adicionales según reglas oficiales. | Mi estado | F1 | E2E | Pendiente | — | — |
| S13-R02 | Estado: id, nombre, abreviatura, capital, gobernador, senadores, representantes, fecha actualización, fuente, estado de validación. | Mi estado | F1 | Unitaria | Pendiente | — | — |
| S13-R03 | Seleccionar/cambiar estado, consultar datos, introducir representante manualmente, enlace a herramienta oficial, ver fecha de verificación. | Mi estado | F1 | E2E | Implementada parcialmente | `src/features/profile/MyStateScreen.tsx` | Elegir estado, representante manual, enlaces oficiales; datos sin verificar |
| S13-R04 | No pedir dirección completa; el representante no se deduce solo del estado. | Privacidad | F1 | Revisión documental | Implementada y probada | `src/features/profile/MyStateScreen.tsx` | Sin dirección; representante escrito por la persona |
| S13-R05 | Respuestas dinámicas por perfil en lecciones, opción múltiple, escritura, voz, tarjetas, repasos, simulaciones y conversaciones. | Mi estado | F1 | Unitaria | Pendiente | — | — |
| S13-R06 | Dato ausente: nunca funcionario inventado ni respuesta genérica como correcta; completar, omitir o verificar. | Mi estado | F1 | Unitaria | Implementada y probada | `src/services/questions.ts` | Ejercicio profile_needed, no evaluable; learning.test.ts |

### [S14 · Información gubernamental](docs/04-CITIZENSHIP.md#s14)

Depende de S52 · Incidencias G02 · Límite: La vigencia puede cambiar.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S14-R01 | Módulo independiente para presidente, vicepresidente, gobernadores, senadores, representantes, jueces, autoridades legislativas, partidos y otros datos temporales. | Información gubernamental | F1 | Unitaria | Pendiente | — | — |
| S14-R02 | Separar pregunta, tipo de respuesta dinámica, fuente, valor vigente, fecha de verificación, historial y método de actualización. | Información gubernamental | F1 | Unitaria | Pendiente | — | — |
| S14-R03 | JSON versionado publicado con la app y validado en GitHub Actions; procedimiento manual documentado; sin scraping frágil. | Información gubernamental | F6 | Integración | Implementada parcialmente | `.github/workflows/officials-freshness.yml` | JSON versionado publicado con la app, validado en CI (content:check) y comprobación semanal de vigencia (freshness.test.ts, npm run content:fresh); procedimiento manual en scripts/content/ACTUALIZAR-GOBIERNO.md; el flujo programado aún no se ha ejecutado en GitHub |
| S14-R04 | Offline usa el último conjunto verificado y muestra su fecha; avisa cuando un dato temporal requiere reverificación. | Información gubernamental | F1 | E2E | Implementada parcialmente | `src/content/freshness.ts` | Offline usa el último conjunto verificado y Mi estado muestra su fecha y avisa de reverificar (freshness.test.ts, government.spec.ts); el aviso no cubre aún las respuestas dentro de las lecciones |
| S14-R05 | Cambiar una pregunta preserva el historial no afectado. | Información gubernamental | F1 | Unitaria | Pendiente | — | — |

### [S15 · Explicaciones educativas](docs/03-LEARNING.md#s15)

Depende de S11 · Incidencias G01 · Límite: El material complementario debe identificarse.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S15-R01 | Extraer y revisar el banco WHY de v16 como fuente inicial de explicaciones. | Gestión de contenido | F1 | Validación de contenido | Pendiente | — | — |
| S15-R02 | Explicaciones en 5 profundidades: rápida, sencilla, detallada, vocabulario asociado, contexto. | Gestión de contenido | F1 | Unitaria | Pendiente | — | — |
| S15-R03 | Explicaciones reutilizadas para microlecciones, introducciones, contexto, visuales, tarjetas, vocabulario, conversaciones, preguntas complementarias, recomendaciones, comprensión y narración. | Motor educativo y ruta | F1 | Unitaria | Pendiente | — | — |
| S15-R04 | Exactitud verificada y separación explícita entre contenido oficial y complementario. | Gestión de contenido | F1 | Validación de contenido | Pendiente | — | — |

### [S16 · Estructura del aprendizaje](docs/03-LEARNING.md#s16)

Depende de S52 · Incidencias C14 · Límite: La estructura debe admitir otros cursos.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S16-R01 | Jerarquía Curso→Sección→Unidad→Nivel→Lección→Ejercicio→Concepto/vocabulario. | Motor educativo y ruta | F1 | Unitaria | Pendiente | — | — |
| S16-R02 | Curso con id, nombre, descripción, idioma objetivo, versión, requisitos, secciones y objetivos. | Motor educativo y ruta | F1 | Unitaria | Pendiente | — | — |
| S16-R03 | 12 secciones provisionales (Welcome … Final Preparation), marcadas como propuesta no oficial; unidades definitivas tras analizar dependencias. | Gestión de contenido | F1 | Validación de contenido | Demostración | `src/content/course.demo.json` | 4 secciones de demostración marcadas como propuesta no oficial |
| S16-R04 | Crear, reordenar y ampliar secciones sin tocar el motor. | Motor educativo y ruta | F1 | Unitaria | Pendiente | — | — |

### [S17 · Dificultad progresiva](docs/03-LEARNING.md#s17)

Depende de S16 · Incidencias C14 · Límite: El dominio requiere evidencia suficiente.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S17-R01 | Ocho etapas de habilidad (descubrimiento, reconocimiento, memorización asistida, producción escrita, comprensión auditiva, expresión oral, dominio, aplicación). | Motor educativo y ruta | F1 | Unitaria | Pendiente | — | — |
| S17-R02 | Sin sistema obligatorio de tres estrellas de v16. | Motor educativo y ruta | F1 | Revisión documental | Pendiente | — | — |
| S17-R03 | Caminos no idénticos: recomendaciones por diagnóstico y rendimiento; desbloqueo por evaluación de dominio. | Aprendizaje adaptativo | F5 | Unitaria | Pendiente | — | — |
| S17-R04 | Nivel académico independiente del nivel de XP. | Dominio y Readiness | F1 | Unitaria | Pendiente | — | — |

### [S18 · Ruta visual de aprendizaje](docs/03-LEARNING.md#s18)

Depende de S16, S17, S28 · Límite: El progreso académico determina el desbloqueo.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S18-R01 | Pantalla principal: ruta vertical con nodos, unidades, personajes, caminos, controles, cofres, desafíos, evaluaciones, recompensas, misiones especiales, legendarias e indicadores de dominio. | Motor educativo y ruta | F1 | E2E | Pendiente | — | — |
| S18-R02 | Siete estados de nodo (bloqueado, disponible, en progreso, completado, necesita repaso, dominado, legendario) distinguibles sin color. | Motor educativo y ruta | F1 | Accesibilidad | Implementada y probada | `src/engines/learning/path.ts` | 7 estados con icono y texto, no solo color; learning.test.ts |
| S18-R03 | Auto-desplazamiento a la actividad actual al abrir y al volver de una lección. | Motor educativo y ruta | F1 | E2E | Pendiente | — | — |
| S18-R04 | Selector de secciones, acceso a unidades, resumen de objetivos, progreso, vista previa, repaso y lecciones anteriores. | Motor educativo y ruta | F1 | E2E | Pendiente | — | — |
| S18-R05 | Desbloqueo por progreso académico y dependencias; nunca por monedas, vidas o accesorios. | Motor educativo y ruta | F1 | Unitaria | Implementada y probada | `src/engines/learning/path.ts` | computePath solo usa progreso académico |

### [S19 · Lecciones y ejercicios](docs/03-LEARNING.md#s19)

Depende de S11, S12, S15 · Incidencias C11 · Límite: Algunos formatos dependen del dispositivo.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S19-R01 | Lecciones de 2–7 minutos combinando tipos. | Motor de ejercicios | F1 | Unitaria | Implementada y probada | `src/content/schema.ts` | targetMinutes 2–7 validado |
| S19-R02 | Motor extensible con los 25 formatos listados. | Motor de ejercicios | F1 | Unitaria | Implementada parcialmente | `src/engines/learning/exercises.ts` | 15 de 25 formatos: 6 escritos + 9 de audio (escuchar y elegir, dictado, repetir, leer, responder oral, palabra que falta, traducir, pronunciación, emparejar audio) con alternativa escrita |
| S19-R03 | Contrato de ejercicio con 16 campos (id, tipo, instrucciones, pregunta, recursos, válidas, distractores, dificultad, método, explicación, pistas, habilidad, requisitos técnicos, alternativas, recompensas, finalización). | Motor de ejercicios | F1 | Unitaria | Pendiente | — | — |
| S19-R04 | Ejercicios generados desde contenido estructurado y componentes reutilizables; varias actividades por concepto. | Motor de ejercicios | F1 | Unitaria | Implementada y probada | `src/engines/learning/exercises.ts` | Generación desde conceptos con semilla; learning.test.ts |
| S19-R05 | Oficial vs complementario marcado en cada ejercicio. | Gestión de contenido | F1 | Unitaria | Pendiente | — | — |

### [S20 · Evaluación de respuestas](docs/03-LEARNING.md#s20)

Depende de S12 · Límite: Las reglas dependen de la habilidad evaluada.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S20-R01 | Evaluadores por modalidad: opción, multiselección, texto, orden, asociación, voz, abierta, conversación, simulación. | Motor de evaluación | F1 | Unitaria | Pendiente | — | — |
| S20-R02 | Normalización de mayúsculas, puntuación, contracciones, sinónimos, espacios, números, nombres propios; detección de conceptos, contradicciones, incompletas y multiconcepto. | Motor de evaluación | F1 | Unitaria | Pendiente | — | — |
| S20-R03 | Siete resultados: correcto, parcial, incorrecto, incompleto, ambiguo, no evaluable, error técnico. | Motor de evaluación | F1 | Unitaria | Implementada y probada | `src/engines/assessment/types.ts` | Siete resultados; evaluate.test.ts |
| S20-R04 | Reglas distintas para civismo, traducción, dictado y pronunciación. | Motor de evaluación | F1 | Unitaria | Implementada parcialmente | `src/engines/assessment/evaluate.ts` | Políticas civismo y escritura activas; dictado, traducción y pronunciación en F3 |
| S20-R05 | El usuario puede reportar una evaluación que considere errónea. | Reportes | F1 | E2E | Pendiente | — | — |
| S20-R06 | Suite de falsos positivos y falsos negativos; coincidencia parcial nunca equivale a correcto. | Motor de evaluación | F1 | Unitaria | Pendiente | — | — |

### [S21 · Reconocimiento de voz](docs/05-VOICE.md#s21)

Depende de S24 · Límite: Permisos y disponibilidad reales.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S21-R01 | Permisos, idioma, inicio, cancelación, estados, indicador de escucha, actividad vocal, parciales, finales, STT, comparación, reintentos, silencio, interrupción, ruido, errores, alternativa escrita. | Reconocimiento de voz | F3 | Unitaria | Implementada parcialmente | `src/features/voice/useMic.ts` | permiso, inicio, cancelación, parciales, finales, silencio, errores y alternativa escrita (speech.test.ts, voice.spec.ts); sin detección de ruido ni actividad vocal propia |
| S21-R02 | Diez estados de micrófono (disponible … cancelado). | Reconocimiento de voz | F3 | Unitaria | Implementada y probada | `src/engines/speech/micState.ts` | 10 estados y transiciones (speech.test.ts) |
| S21-R03 | Vista de práctica: pregunta, estado del micrófono, reconocido, progreso, resultado, explicación, alternativas. | Reconocimiento de voz | F3 | E2E | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | pregunta, estado del micrófono, reconocido, resultado y alternativas (voice.spec.ts karaoke); sin explicación por palabra |
| S21-R04 | Fallos técnicos sin penalización; micrófono no permanente y apagado al terminar, cancelar o salir. | Reconocimiento de voz | F3 | E2E | Implementada y probada | `src/services/questions.ts` | V08: denegado → texto sin penalización, skip no cuenta ni vuelve (voice.test.ts, voice.spec.ts); micrófono se corta al salir o cambiar de ejercicio |

### [S22 · Seguimiento palabra a palabra](docs/05-VOICE.md#s22)

Depende de S21, S24 · Incidencias C02 · Límite: La fonética precisa requiere un proveedor apto.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S22-R01 | Flujo karaoke de 11 pasos con alineación (tokenización, normalización, Levenshtein, DP, inserciones, eliminaciones, sustituciones). | Alineación de palabras | F3 | Unitaria | Implementada y probada | `src/engines/speech/align.ts` | normalización, Levenshtein y DP con inserciones, omisiones y sustituciones (speech.test.ts) |
| S22-R02 | Caso «lives»/«live» detectado como sustitución. | Alineación de palabras | F3 | Unitaria | Implementada y probada | `src/engines/speech/align.ts` | lives/live como sustitución parcial (speech.test.ts) |
| S22-R03 | Siete estados de palabra con color, símbolo y texto. | Alineación de palabras | F3 | Accesibilidad | Implementada y probada | `src/features/voice/VoiceControls.tsx` | 7 estados con color, símbolo y texto oculto; axe sin infracciones (voice.spec.ts) |
| S22-R04 | Parciales nunca definitivos; cambian hasta el resultado final. | Alineación de palabras | F3 | Unitaria | Implementada y probada | `src/engines/speech/align.ts` | parciales quedan «pendiente» y no recomiendan nada (speech.test.ts) |
| S22-R05 | Escuchar/repetir palabra y frase, ver significado, guardar en vocabulario. | Alineación de palabras | F3 | E2E | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | escuchar palabra y frase, guardar en vocabulario (voice.spec.ts); sin significado de palabra suelta |
| S22-R06 | Separar transcripción, semántica, fluidez, pronunciación, entonación y comprensión; no inventar puntuaciones fonéticas; interfaz para proveedor especializado. | Alineación de palabras | F3 | Unitaria | Implementada parcialmente | `src/adapters/speech/types.ts` | solo precisión de transcripción, rotulada como tal; interfaz PronunciationAssessmentProvider sin proveedor (nulo) |

### [S23 · Síntesis de voz](docs/05-VOICE.md#s23)

Depende de S24 · Incidencias G07 · Límite: Las voces instaladas varían.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S23-R01 | TTS de preguntas, respuestas, palabras, frases, instrucciones, explicaciones, conversaciones, diálogos, entrevistas, ejemplos. | Síntesis de voz | F3 | Unitaria | Implementada parcialmente | `src/services/voice.ts` | TTS de preguntas, respuestas, palabras y frases; conversaciones y entrevistas llegan en F5 |
| S23-R02 | Inglés EE. UU. principal; cinco idiomas si hay voces; selección de voz, velocidades normal/lenta/configurable, repetir, pausa, cancelar, voces por personaje, cola, interrupciones. | Síntesis de voz | F3 | Unitaria | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | en-US, selección de voz, normal/lenta/configurable, repetir, cancelar, cola; sin voces por personaje |
| S23-R03 | Exclusión mutua TTS/ASR para no capturar la propia voz; cancelación al cambiar de pantalla. | Síntesis de voz | F3 | Integración | Implementada y probada | `src/services/voice.ts` | exclusión mutua y cancelación (voice.test.ts); stopAllVoice al cambiar de ejercicio o pantalla |
| S23-R04 | Sin dependencia de una única voz; fallback o aviso. | Síntesis de voz | F3 | Unitaria | Implementada y probada | `src/adapters/speech/capabilities.ts` | sin voz en inglés se avisa y se usan formatos escritos (voice.test.ts) |

### [S24 · Proveedores y compatibilidad de voz](docs/05-VOICE.md#s24)

Incidencias G07 · Límite: Servicios comerciales sujetos a infraestructura segura.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S24-R01 | Interfaces SpeechRecognitionProvider, TextToSpeechProvider, PronunciationAssessmentProvider, AudioRecorderProvider, ConversationProvider con proveedores intercambiables; Web Speech inicial. | Proveedores de voz | F3 | Unitaria | Implementada y probada | `src/adapters/speech/types.ts` | 5 interfaces; Web Speech y proveedores nulos intercambiables con setVoiceProviders (voice.test.ts) |
| S24-R02 | Matriz de compatibilidad real en Chrome, Edge, Safari, Firefox, Android, iOS, Windows, PWA instalada y navegador. | Proveedores de voz | F3 | Manual en dispositivo | Pendiente | — | — |
| S24-R03 | Detección de capacidades real (no por nombre de navegador); conectividad, voces locales, soporte parcial, permisos cambiantes, parciales ausentes. | Proveedores de voz | F3 | Unitaria | Implementada y probada | `src/adapters/speech/capabilities.ts` | detección por API real, voces, permiso, conexión y PWA (voice.test.ts); diagnóstico en /settings/voice |
| S24-R04 | Sin compatibilidad: informar, texto, alternativas, sin bloqueo, sin vidas, sin fallo académico. | Proveedores de voz | F3 | E2E | Implementada y probada | `src/engines/learning/exercises.ts` | fallback a formatos escritos sin bloqueo ni fallo (voice.test.ts; voice.spec.ts «sin Web Speech») |
| S24-R05 | Sin claves de voz en el frontend; integraciones comerciales tras backend seguro (F7). | Seguridad | F3 | Revisión documental | Implementada y probada | `src/adapters/speech/webSpeech.ts` | revisión: solo APIs del navegador, sin claves ni servicios de pago |

### [S25 · Vocabulario personal](docs/09-ADAPTIVE.md#s25)

Depende de S22 · Límite: Un acierto aislado aporta evidencia limitada.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S25-R01 | Historial por palabra con los 20 campos (id … favorito). | Vocabulario personal | F3 | Unitaria | Implementada y probada | `src/database/db.ts` | VocabularyEntry con los 20 campos, Dexie v3 (voice.test.ts) |
| S25-R02 | Seis estados de vocabulario (nuevo … dominado); dominio separado por significado, escucha, escritura y oral; nunca dominada tras un acierto. | Vocabulario personal | F3 | Unitaria | Implementada y probada | `src/engines/learning/vocabulary.ts` | 6 estados y dominio por habilidad; un acierto nunca domina (speech.test.ts) |
| S25-R03 | Diccionario personal: buscador, filtros, categorías, favoritas, difíciles, dominadas, pendientes, audio, traducciones, ejemplos, ejercicios, historial; marcar difícil. | Vocabulario personal | F3 | E2E | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | buscador, filtros, categorías, audio, ejemplos con traducción, historial, favorita y difícil (voice.spec.ts); sin traducción de palabra suelta ni ejercicios desde el diccionario |

### [S26 · Aprendizaje adaptativo](docs/09-ADAPTIVE.md#s26)

Depende de S20, S25, S28 · Límite: Distinguir incidencias técnicas de debilidades.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S26-R01 | Señales: aciertos, errores, tiempo, pistas, intentos, preguntas/palabras/categorías difíciles, habilidades, simulaciones, recencia, frecuencia, dominio, tipo, errores técnicos (excluidos como debilidad). | Aprendizaje adaptativo | F5 | Unitaria | Implementada parcialmente | `src/engines/adaptive/stats.ts` | Aciertos, errores, recencia, frecuencia, tipo, habilidades, pistas (lecciones, simulador) y errores técnicos excluidos; sin tiempo por respuesta; adaptive.test.ts, adaptive.test.ts (servicio) |
| S26-R02 | Ocho reglas de ejemplo implementadas como reglas configurables documentadas. | Aprendizaje adaptativo | F5 | Unitaria | Implementada parcialmente | `src/engines/adaptive/fsrs.ts` | Planificador inspirado en FSRS (pesos propios sin optimizar); adaptive.test.ts |
| S26-R03 | Motor local sin IA externa obligatoria. | Aprendizaje adaptativo | F5 | Unitaria | Pendiente | — | — |

### [S27 · Repetición espaciada](docs/09-ADAPTIVE.md#s27)

Depende de S26 · Límite: Intervalos ilustrativos sujetos al desempeño.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S27-R01 | Programación individual por pregunta, palabra o concepto (FSRS/SM-2 justificado) con 9 campos registrados. | Repetición espaciada | F5 | Unitaria | Implementada y probada | `src/engines/adaptive/queues.ts` | Colas nuevas/vencidas/próximas/errores/mantenimiento; palabras con la misma tarjeta FSRS (vocabularySrs.test.ts, adaptive.test.ts, adaptive.spec.ts) |
| S27-R02 | Fallo reprograma; intervalos adaptativos (ejemplo 10 min–30 días configurables). | Repetición espaciada | F5 | Unitaria | Implementada y probada | `src/engines/adaptive/fsrs.ts` | Un fallo reprograma a 10 min; intervalos de 10 min a 365 días configurables (adaptive.test.ts) |
| S27-R03 | Repaso solo con contenido estudiado; separar nuevas, pendientes, programados, refuerzo, mantenimiento, evaluaciones. | Repetición espaciada | F5 | Unitaria | Implementada parcialmente | `src/engines/adaptive/queues.ts` | Separa nuevas, vencidas, programadas, refuerzo (errores) y mantenimiento; el repaso solo trae lo estudiado; sin cola de evaluaciones (adaptive.test.ts) |
| S27-R04 | Funciona offline. | Repetición espaciada | F5 | E2E | Implementada y probada | `src/features/adaptive/QuestionPractice.tsx` | Repaso sin conexión; e2e/adaptive.spec.ts |

### [S28 · Dominio y preparación](docs/09-ADAPTIVE.md#s28)

Depende de S20, S27 · Incidencias G03 · Límite: Indicador orientativo, sin garantía de aprobación.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S28-R01 | Dominio por concepto 0–100 con 6 bandas y 12 factores, incluida evidencia mínima. | Dominio y Readiness | F5 | Unitaria | Implementada parcialmente | `src/engines/adaptive/mastery.ts` | Dominio 0-100 en seis bandas, independiente de XP; sin seguimiento de pistas en lecciones |
| S28-R02 | Independiente de XP (variar XP no cambia dominio). | Dominio y Readiness | F5 | Unitaria | Implementada y probada | `src/services/adaptive.test.ts` | Un simulacro oficial cuenta y el XP no cambia la preparación |
| S28-R03 | Readiness Score con desglose por cívico, escucha, lectura, escritura, oral, evaluaciones, simulaciones y consistencia; «evidencia insuficiente» cuando proceda. | Dominio y Readiness | F5 | E2E | Implementada parcialmente | `src/engines/adaptive/readiness.ts` | Desglose en 7 componentes; sin componente de evaluaciones; e2e V09 |
| S28-R04 | Nunca datos inventados ni probabilidad certificada de aprobar. | Dominio y Readiness | F5 | Revisión documental | Implementada y probada | `src/features/adaptive/StatsScreen.tsx` | null sin evidencia y aviso «no es probabilidad»; e2e V09 |

### [S29 · Experiencia y bonificaciones](docs/06-GAMIFICATION.md#s29)

Depende de S52, S54 · Incidencias C04, G09 · Límite: Los valores propuestos son configurables.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S29-R01 | Tabla de XP configurable (10/15/10/15/25/50/75/40/20) y bonificaciones (consecutivas, perfecta, meta, dominio, superación, especiales, hitos). | Experiencia (XP) | F2 | Unitaria | Implementada y probada | `src/config/gamification.ts` | Tabla de XP de S29 y bonificaciones (combo, perfecta, objetivo diario); gamification.test.ts |
| S29-R02 | ExperienceTransaction con id, usuario, actividad, cantidad, fecha, motivo, sesión, clave de idempotencia. | Experiencia (XP) | F2 | Unitaria | Implementada y probada | `src/database/db.ts` | XpTransaction con id, perfil, origen, cantidad, fecha, motivo, sourceRef (sesión) e idempotencyKey único |
| S29-R03 | Sin duplicados, sin farmeo trivial, sin XP por recarga, XP no manipula dominio. | Experiencia (XP) | F2 | E2E | Implementada y probada | `src/engines/gamification/rewards.ts` | Antifarmeo (repetición mismo día, mínimo evaluable, sin aciertos sin XP), sin XP por recarga; V02 unitario y E2E |

### [S30 · Niveles y ascensos](docs/06-GAMIFICATION.md#s30)

Depende de S29 · Incidencias C14, G03 · Límite: El nivel general respeta el acceso académico.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S30-R01 | Curva configurable hasta 100 niveles y 10 rangos provisionales. | Niveles | F2 | Unitaria | Implementada y probada | `src/engines/gamification/levels.ts` | Curva configurable de 100 niveles y 10 rangos provisionales; gamification.test.ts |
| S30-R02 | Nivel, XP total/necesario, barra, historial de ascensos, próximas recompensas, animación; desbloqueos cosméticos. | Niveles | F2 | E2E | Implementada parcialmente | `src/features/rewards/RewardScreens.tsx` | Nivel, XP total y necesario, barra, próximas recompensas y celebración; sin historial ni desbloqueos cosméticos (F4) |
| S30-R03 | El nivel general nunca bloquea contenido académico esencial. | Niveles | F2 | Unitaria | Implementada y probada | `src/engines/learning/path.ts` | El nivel no interviene en computePath; texto en la pantalla de nivel |

### [S31 · Rachas, calendario y protectores](docs/06-GAMIFICATION.md#s31)

Depende de S51, S54 · Incidencias C06, C09, G05 · Límite: Actividad mínima configurable.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S31-R01 | Racha actual, récord, días, calendario, actividad, objetivo, protegidos, historial, hitos (3,7,14,30,50,100,180,365). | Rachas y calendario | F2 | Unitaria | Implementada y probada | `src/features/rewards/RewardScreens.tsx` | Racha, récord, calendario, objetivo, protectores e hitos 3–365; e2e/gamification.spec.ts |
| S31-R02 | Protectores de racha; actividad mínima configurable. | Rachas y calendario | F2 | Unitaria | Implementada y probada | `src/engines/progress/streak.ts` | planProtections con protector de bienvenida y por hitos; minLessonsPerDay configurable; V04 |
| S31-R03 | Día local (no UTC): medianoche, DST, sesiones cruzadas, reinicios, offline, cambio de dispositivo, sin duplicados. | Rachas y calendario | F2 | Unitaria | Implementada y probada | `src/engines/progress/streak.ts` | Día local con Intl: 23:30, DST, cambio de zona; gamification.test.ts V03 y E2E |
| S31-R04 | Mensajes sin culpa por descansar o perder la racha. | Rachas y calendario | F2 | Revisión documental | Implementada y probada | `src/i18n/locales/es.json` | Mensajes sin culpa (gam.cal.rest, suggest); revisado en ADR-021 |
| S31-R05 | Calendario de rachas: hoy, válido, protegido, sin actividad, futuro, con leyenda, símbolos y descripción accesible (refuerzo). | Rachas y calendario | F2 | E2E | Implementada y probada | `src/features/rewards/RewardScreens.tsx` | Calendario con 5 estados, leyenda, símbolos y texto accesible; axe en /streak |

### [S32 · Vidas y práctica libre](docs/06-GAMIFICATION.md#s32)

Depende de S54 · Incidencias C03, G08 · Límite: Sistema opcional, con alternativas para estudiar.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S32-R01 | Vidas opcionales (máx. 5, consumo en modos determinados, recuperación gradual/práctica/recompensa, protección temporal), configurables. | Vidas | F2 | Unitaria | Implementada parcialmente | `src/engines/gamification/energy.ts` | Motor de vidas (máx. 5, recuperación) detrás de la bandera energy; sin interfaz aún |
| S32-R02 | Sin vidas se sigue estudiando; modo práctica libre. | Vidas | F2 | E2E | Pendiente | — | — |
| S32-R03 | No se consumen vidas por micrófono, conexión, reproducción, incompatibilidad, no evaluable o fallos técnicos. | Vidas | F2 | Unitaria | Implementada y probada | `src/engines/gamification/energy.ts` | Solo errores académicos restan; gamification.test.ts |
| S32-R04 | Desactivable por feature flag (oculta también el indicador superior). | Configuración y feature flags | F2 | Unitaria | Implementada y probada | `src/config/flags.ts` | energy desactivada por defecto; sin indicador superior |

### [S33 · Monedas y movimientos](docs/06-GAMIFICATION.md#s33)

Depende de S52 · Incidencias C06, C07, G03 · Límite: Economía virtual en la primera versión.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S33-R01 | Moneda propia (nombre por definir) con fuentes y usos listados. | Monedas | F2 | Unitaria | Implementada parcialmente | `src/services/wallet.ts` | Moneda provisional «Estrellas» por lecciones, rachas, misiones, logros, niveles y cofres; ahora también se gasta en la tienda (F4) |
| S33-R02 | CurrencyTransaction con id, tipo, cantidad, fecha, actividad, motivo, saldo, referencia, idempotencia; sin saldo negativo ni compra duplicada; entrega atómica. | Monedas | F2 | Unitaria | Implementada y probada | `src/services/gamification.ts` | CoinTransaction con balanceAfter, sourceRef e idempotencyKey; nunca negativo; gamification.test.ts |
| S33-R03 | Sin dinero real, sin apuestas, sin aleatorios comprados con dinero real. | Monedas | F2 | Revisión documental | Implementada y probada | `src/engines/gamification/chests.ts` | Sin dinero real; cofres no comprables, contenido fijado por clave |

### [S34 · Cofres y recompensas](docs/06-GAMIFICATION.md#s34)

Depende de S33 · Incidencias C07 · Límite: Premios educativos ajenos a apuestas.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S34-R01 | Cofres en ruta, hitos, misiones, desafíos, logros y niveles; tipos común/especial/épico/legendario; contenido listado. | Cofres y recompensas | F2 | Unitaria | Implementada parcialmente | `src/services/gamification.ts` | Cofres por objetivo diario, misiones, hitos de racha y niveles; contenido: monedas y protectores |
| S34-R02 | Animación omitible, sonido opcional, rareza, vista previa, confirmación, historial. | Cofres y recompensas | F2 | Accesibilidad | Implementada y probada | `src/features/rewards/RewardScreens.tsx` | Animación omitible, sonido opcional, rareza, vista previa honesta; E2E cofre |
| S34-R03 | Cofres educativos, no apuesta; ningún objeto aleatorio indispensable para avanzar; cofres no comprables. | Cofres y recompensas | F2 | Revisión documental | Implementada y probada | `src/engines/gamification/chests.ts` | Cofres educativos, no comprables, nada indispensable para estudiar |

### [S35 · Misiones y desafíos](docs/06-GAMIFICATION.md#s35)

Depende de S29, S31 · Incidencias C04 · Límite: Objetivos ajustados a las capacidades disponibles.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S35-R01 | Misiones diarias, semanales, mensuales, especiales, académicas y de habilidad con 11 campos. | Misiones | F2 | Unitaria | Implementada parcialmente | `src/config/gamification.ts` | Misiones diarias y semanales con sus campos; mensuales y especiales en fases posteriores |
| S35-R02 | Adaptadas a usuario y dispositivo; ninguna de micrófono obligatoria si no se puede usar. | Misiones | F2 | Unitaria | Implementada y probada | `src/engines/gamification/quests.ts` | selectQuests filtra por capacidades; ninguna exige micrófono; gamification.test.ts |
| S35-R03 | Vencimiento por periodo local y progreso conservado offline. | Misiones | F2 | E2E | Implementada y probada | `src/engines/gamification/quests.ts` | Periodo por día local (lunes para semanas); progreso recalculado desde datos locales |

### [S36 · Logros, insignias y medallas](docs/06-GAMIFICATION.md#s36)

Depende de S35 · Incidencias C10 · Límite: La obtención requiere evidencia real.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S36-R01 | Catálogo extensible en 14 categorías; logro con 11 campos; logros progresivos. | Logros y medallas | F2 | Unitaria | Implementada parcialmente | `src/config/gamification.ts` | 7 logros progresivos en 5 categorías; catálogo extensible por configuración |
| S36-R02 | Nunca marcado como obtenido antes de verificar la condición real. | Logros y medallas | F2 | Unitaria | Implementada y probada | `src/services/gamification.ts` | earnedKeys solo con métricas recalculadas; V05 unitario y E2E |
| S36-R03 | Colección de Medallas única accesible desde Misiones y Perfil: obtenidas, en progreso, pendientes, ficha con motivo, condición, progreso, nivel, rareza, recompensa y fecha (refuerzo). | Logros y medallas | F2 | E2E | Implementada y probada | `src/features/rewards/RewardScreens.tsx` | Colección única desde Misiones y Perfil; V05 E2E tras recargar |

### [S37 · Avatar y equipamiento](docs/08-STORE.md#s37)

Depende de S38 · Límite: El catálogo define desbloqueos y compatibilidades.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S37-R01 | 15 elementos personalizables en capas SVG; item con id, categoría, recurso, compatibilidad, orden, rareza, desbloqueo y precio opcional. | Avatares | F4 | Unitaria | Implementada y probada | `src/engines/store/catalog.ts` | 15 capas SVG paramétricas con id, categoría, valor, orden, rareza, desbloqueo y precio; store.test.ts |
| S37-R02 | Vista previa, rotación, guardar, cancelar, restablecer, inventario, equipamiento y persistencia. | Avatares | F4 | E2E | Implementada y probada | `src/features/store/AvatarScreen.tsx` | Vista previa, rotación, guardar, cancelar, restablecer y persistencia; E2E V07 (store.spec.ts) y unitarias |
| S37-R03 | Representación inclusiva; desbloqueos por monedas, XP, logros y desafíos. | Avatares | F4 | Revisión documental | Implementada parcialmente | `src/engines/store/catalog.data.json` | 6 tonos de piel, tocados y audífono gratuitos; desbloqueos por monedas, nivel, medalla y racha. Sin desafíos todavía; revisión de representación por el propietario pendiente |

### [S38 · Tienda e inventario](docs/08-STORE.md#s38)

Depende de S33 · Límite: Respetar requisitos y acumulabilidad de cada objeto.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S38-R01 | Tienda en 8 categorías; ficha con imagen, nombre, descripción, precio, rareza, requisitos, propiedad, vista previa y confirmación. | Tienda | F4 | E2E | Implementada parcialmente | `src/features/store/StoreScreen.tsx` | 8 categorías con ficha, vista previa y confirmación (E2E V06); Potenciadores está vacía porque no hay mecánica definida |
| S38-R02 | Validar saldo, propiedad y requisitos; no duplicar no acumulables; persistir compras; sin pagos reales. | Tienda | F4 | Unitaria | Implementada y probada | `src/services/store.ts` | Saldo, propiedad y requisitos validados en una transacción del ledger; sin pagos reales; store.test.ts |
| S38-R03 | Inventario propio: consultar, filtrar, equipar, desequipar, bloqueados, adquisiciones, combinaciones; estado vacío explicativo (refuerzo). | Inventario | F4 | E2E | Implementada parcialmente | `src/features/store/InventoryScreen.tsx` | Filtros, equipar, quitar, bloqueados, adquisiciones y estado vacío; E2E V07 cubre equipar y quitar, no el estado vacío |
| S38-R04 | Doble pulsación o reintento tras cierre producen una sola compra (refuerzo). | Tienda | F4 | E2E | Implementada y probada | `src/services/store.ts` | Clave de idempotencia por intención: doble pulsación y reintento cobran una vez; store.test.ts y E2E V06 |

### [S39 · Conversaciones](docs/03-LEARNING.md#s39)

Depende de S20, S21, S23 · Límite: El flujo inicial usa árboles y respuestas predefinidas.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S39-R01 | Motor de árboles de diálogo con ramas, condiciones, respuestas aceptadas, recuperación, niveles, retroalimentación, historial y habilidades. | Conversaciones | F5 | Unitaria | Implementada parcialmente | `src/engines/conversation/dialog.ts` | Árboles con ramas, condiciones por banderas, respuestas aceptadas, recuperación, niveles, historial y habilidades (dialog.test.ts); sin retroalimentación elaborada ni IA |
| S39-R02 | Escuchar, seleccionar, escribir, hablar, repetir, velocidad lenta, traducción, explicación, continuar; 8 escenarios iniciales. | Conversaciones | F5 | E2E | Implementada parcialmente | `src/features/conversation/ConversationScreen.tsx` | Escuchar, lento, tocar, escribir, hablar (resultado revisable antes de enviar), traducir (solo español), explicar, continuar y 8 escenarios (conversation.spec.ts); sin repetir con voz ni traducción a zh/tl/vi |
| S39-R03 | Interfaz ConversationProvider para IA dinámica sin APIs de pago obligatorias. | Conversaciones | F7 | Revisión documental | Pendiente | — | — |

### [S40 · Entrevista de naturalización](docs/03-LEARNING.md#s40)

Depende de S11, S20, S41 · Incidencias C11, G02, G06 · Límite: Reglas del examen sujetas a verificación oficial.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S40-R01 | Diez modalidades de entrevista con entrevistador virtual original y perfiles ficticios. | Simulador de entrevista | F5 | Unitaria | Implementada parcialmente | `src/engines/interview/interview.ts` | 10 modos con entrevistador virtual original y perfil ficticio; respuesta por voz opcional; partes: saludo, civismo, lectura (2) y escritura (1); interview.test.ts, interview.spec.ts |
| S40-R02 | Modo realista (sin pistas/traducción/respuestas, feedback al final, reglas por versión, audio) y adaptativo (debilidades, explicaciones, repetir, pistas, recomendaciones). | Simulador de entrevista | F5 | Unitaria | Implementada y probada | `src/engines/interview/interview.ts` | Realista: sin pistas, traducción ni respuestas, resultados al final; adaptativo: prioriza debilidades con pistas y respuestas (interview.spec.ts) |
| S40-R03 | Reglas oficiales (número de preguntas, aprobado, finalización) verificadas y versionadas; v16 solo referencia histórica. | Simulador de entrevista | F5 | Validación de contenido | Implementada parcialmente | `src/services/interview.ts` | Número de preguntas y parada anticipada de la versión elegida; 65/20 con la lista reducida y 50/20 y 55/15 sin lectura ni escritura (interview.test.ts, interview.spec.ts); discapacidad solo informativa (N-648). Fuente secundaria: falta contrastar con USCIS y el civismo en otro idioma con intérprete queda fuera de la app; 50/20 y 55/15 contrastados con USCIS (17 dic 2026); N-648 pendiente de contraste |
| S40-R04 | Resultados con 11 dimensiones; nunca afirmar aprobación real; no pedir documentos reales. | Simulador de entrevista | F5 | E2E | Implementada parcialmente | `src/features/interview/InterviewScreen.tsx` | Resultados con correctas, incorrectas, incompletas, omitidas, no evaluables, escucha, voz (respuestas habladas y confianza media), categoría, tiempo, débiles y recomendaciones; nunca afirma aprobar; interview.spec.ts |

### [S41 · Rotación de preguntas](docs/09-ADAPTIVE.md#s41)

Depende de S27 · Incidencias C05 · Límite: La simulación realista conserva su propio formato.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S41-R01 | Registro de 9 señales por pregunta y prioridad: nunca vistas, más antiguas, bajo dominio, incorrectas, categorías poco practicadas. | Rotación de preguntas | F5 | Unitaria | Implementada parcialmente | `src/engines/adaptive/rotation.ts` | Prioridad: nunca vistas, antiguas, bajo dominio, errores, categorías poco practicadas; adaptive.test.ts |
| S41-R02 | Simulación realista respeta el formato oficial; si la rotación lo altera, se etiqueta como entrenamiento adaptativo. | Rotación de preguntas | F5 | Unitaria | Implementada y probada | `src/engines/interview/interview.ts` | Solo el modo realista sigue el formato oficial; el adaptativo y el resto se etiquetan «Entrenamiento» y no cuentan para la preparación |
| S41-R03 | Selección reproducible con semilla; sin repeticiones en sesión salvo actividad específica. | Rotación de preguntas | F5 | Unitaria | Implementada y probada | `src/services/adaptive.ts` | Selección con semilla y sin repeticiones en la sesión; adaptive.test.ts |

### [S42 · Centro de práctica](docs/03-LEARNING.md#s42)

Depende de S26, S27 · Límite: El modo contrarreloj queda como opción futura.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S42-R01 | Centro de práctica independiente con 17 modos mínimos. | Centro de práctica | F5 | E2E | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | Los 17 modos mínimos tienen entrada; «palabras difíciles» y «tarjetas de memoria» comparten el diccionario personal; adaptive.spec.ts, closing.spec.ts |
| S42-R02 | Recomendación diaria según historial y consulta de categoría/unidad/preguntas/palabras/habilidades débiles. | Centro de práctica | F5 | Unitaria | Implementada parcialmente | `src/features/practice/PracticeScreens.tsx` | Recomendación diaria con la primera regla del historial y práctica por tema; sin unidad menos dominada |
| S42-R03 | Duración 2/5/10/15/personalizada; Time Attack solo como opción futura. | Centro de práctica | F5 | E2E | Implementada y probada | `src/services/adaptive.ts` | 2/5/10/15 min fijan 3/8/15/23 preguntas (40 s cada una); sin personalizada ni Time Attack; adaptive.spec.ts |

### [S43 · Repaso individual sin penalización](docs/03-LEARNING.md#s43)

Depende de S20, S32 · Límite: Limitar la repetición de recompensas.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S43-R01 | Tras la sesión: pregunta, respuesta del usuario, aceptadas, explicación, conceptos, vocabulario y botón de práctica. | Centro de práctica | F5 | E2E | Pendiente | — | — |
| S43-R02 | Práctica en 7 modos sin límite razonable de intentos. | Centro de práctica | F5 | E2E | Pendiente | — | — |
| S43-R03 | Sin vidas, sin reescribir evaluación, sin bajar notas, sin borrar historial, recompensas acotadas; registro independiente como evidencia. | Centro de práctica | F5 | Unitaria | Pendiente | — | — |

### [S44 · Estadísticas y progreso](docs/11-REPORTS.md#s44)

Depende de S52, S28 · Límite: Estados vacíos cuando falten datos.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S44-R01 | Dashboard con 22 métricas y análisis por categoría, sección, unidad, pregunta, habilidad, tipo y dificultad. | Estadísticas | F5 | E2E | Pendiente | — | — |
| S44-R02 | Identificar fuertes, débiles, unidad menos dominada, errores recurrentes, pendientes y habilidades. | Estadísticas | F5 | Unitaria | Pendiente | — | — |
| S44-R03 | Filtros 7/30/90/365/todo; gráficas accesibles; cifras derivadas de eventos reales; estados vacíos explicativos. | Estadísticas | F5 | Accesibilidad | Pendiente | — | — |

### [S45 · Reportes, CSV y Google Sheets](docs/11-REPORTS.md#s45)

Depende de S51, S53 · Incidencias C12 · Límite: Google Sheets es opcional. Una respuesta opaca deja el envío pendiente.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S45-R01 | Reportes generales (11 categorías) y de ejercicio (10 categorías) con 19 campos posibles. | Reportes | F6 | E2E | Implementada y probada | `src/engines/reports/reports.ts` | 11 categorías generales, 10 de ejercicio y 19 campos (reports.test.ts, reports.spec.ts) |
| S45-R02 | Confirmación y revisión antes de enviar; sin audio por defecto; mínimo de datos personales. | Reportes | F6 | E2E | Implementada y probada | `src/features/reports/ReportScreens.tsx` | Revisión de lo que se guardará y confirmación; sin audio; datos técnicos mínimos (reports.spec.ts) |
| S45-R03 | Acceso desde resultados, configuración, ayuda y gesto de agitar opcional y configurable. | Reportes | F6 | E2E | Implementada y probada | `src/engines/reports/shake.ts` | Agitar pregunta si reportar (desactivado por defecto, permiso de movimiento, nunca envía solo); shake.test.ts y e2e/shake.spec.ts con sacudidas simuladas; sin prueba en móvil real |
| S45-R04 | IndexedDB con estados borrador, pendiente, enviando, confirmado, fallido, reintento programado. | Reportes | F6 | Unitaria | Implementada y probada | `src/services/reports.ts` | Dexie v6 con los 6 estados y transiciones permitidas; backup y borrado de datos (reports.test.ts) |
| S45-R05 | CSV UTF-8 compatible con Excel y Sheets, escapado, anti-inyección de fórmulas, filtros por fecha/categoría/estado. | Reportes | F6 | Unitaria | Implementada y probada | `src/engines/reports/reports.ts` | CSV UTF-8 con BOM, escapado, anti-inyección de fórmulas y filtros por fecha, categoría y estado (reports.test.ts, reports.spec.ts) |
| S45-R06 | Adaptador opcional Apps Script con ids únicos, idempotencia, validación, tamaño, errores, reintentos progresivos, anti-abuso, registro, endpoint configurable y correo al administrador. | Reportes | F6 | Integración | Implementada parcialmente | `integrations/google-apps-script/Code.gs` | Ids únicos, idempotencia, validación, tamaño, anti-abuso, correo y reintentos progresivos (appsScript.test.ts con dobles de Google, reportSync.test.ts); sin probar contra un Apps Script real |
| S45-R07 | Confirmado solo con acuse verificable del servidor; respuesta opaca deja pendiente. | Reportes | F6 | Integración | Implementada y probada | `src/services/reportSync.ts` | Solo con el mismo id y el SHA-256 del cuerpo; opaca, no JSON, rechazada o distinta dejan pendiente (transport.test.ts, reportSync.test.ts) |
| S45-R08 | Guía de configuración Sheets/Apps Script sin credenciales; la app funciona sin la integración. | Reportes | F6 | Revisión documental | Implementada y probada | `integrations/google-apps-script/README.md` | Guía paso a paso sin credenciales; la app funciona sin la integración (reports.spec.ts) |

### [S46 · Notificaciones](docs/11-REPORTS.md#s46)

Depende de S10 · Límite: El dispositivo limita los avisos con la PWA cerrada.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S46-R01 | Recordatorios de 10 tipos configurables por horario, frecuencia, categorías, sonido, pausa y desactivación. | Notificaciones | F6 | E2E | Implementada y probada | `src/engines/notifications/reminders.ts` | 10 tipos con hora, frecuencia (diaria, entre semana, semanal), categorías, sonido, pausa y desactivación (reminders.test.ts, reminders.spec.ts); «unidades nuevas» sin dato fiable aún: no se dispara |
| S46-R02 | Permiso solo tras explicar la finalidad; sin promesas de avisos fiables con la PWA cerrada. | Notificaciones | F6 | E2E | Implementada y probada | `src/features/notifications/NotificationsScreen.tsx` | Permiso del sistema solo tras explicar la finalidad; texto sin promesas con la app cerrada (reminders.spec.ts) |
| S46-R03 | Mecanismos locales en v0.1; arquitectura para Web Push (F7); separados del correo administrativo. | Notificaciones | F6 | Revisión documental | Implementada parcialmente | `src/services/reminders.ts` | Mecanismo local (aviso en la app y notificación vía service worker mientras la app siga activa), separado del correo de reportes; sin Web Push (F7) |

### [S47 · Ligas y comunidad](docs/06-GAMIFICATION.md#s47)

Depende de S53 · Límite: Expansión futura con infraestructura real.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S47-R01 | Arquitectura preparada para clasificaciones, ligas, ascensos/descensos, amistades, grupos, cooperación, perfiles públicos, reacciones y compartir. | Ligas y social | F7 | Revisión documental | Pendiente | — | — |
| S47-R02 | En versión local: funciones sociales desactivadas o demostraciones identificadas; sin usuarios falsos ni servidores simulados. | Ligas y social | F2 | E2E | Implementada y probada | `src/config/flags.ts` | social desactivada; sin usuarios falsos |
| S47-R03 | Participación voluntaria, privacidad y ligas sin incentivo a XP vacío. | Ligas y social | F7 | Revisión documental | Pendiente | — | — |

### [S48 · Diseño y navegación](docs/02-DESIGN.md#s48)

Depende de S06 · Incidencias C03 · Límite: Respetar las áreas seguras y ambos temas.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S48-R01 | Sistema de diseño con tokens, paleta, tipografía, espaciado, radios, sombras, iconografía, componentes, estados, animaciones, ilustraciones y variantes. | Sistema de diseño | F0 | Revisión documental | Pendiente | — | — |
| S48-R02 | Modo claro y oscuro, responsive, botones grandes, tarjetas, barras, indicadores, microinteracciones, áreas seguras, estados táctiles y teclado. | Sistema de diseño | F1 | Accesibilidad | Implementada parcialmente | `src/styles/components.css` | Claro/oscuro, responsive, objetivos ≥ 24 px (axe), áreas seguras |
| S48-R03 | Barra inferior móvil con Aprender, Practicar, Misiones, Tienda y Perfil. | Navegación | F1 | E2E | Implementada y probada | `src/components/AppShell.tsx` | E2E móvil |
| S48-R04 | Barra superior con sección, racha, monedas, vidas y XP/nivel interactivos (racha→calendario, monedas→tienda). | Navegación | F1 | E2E | Implementada parcialmente | `src/components/AppShell.tsx` | Racha real → calendario; monedas, vidas y XP en F2 |
| S48-R05 | Escritorio con barra lateral y paneles (ruta, misiones, estadísticas, personajes, recomendaciones, accesos), sin estirar el móvil. | Navegación | F1 | E2E | Implementada parcialmente | `src/components/AppShell.tsx` | Barra lateral y panel derecho desde 1024 px |
| S48-R06 | Mapa de navegación con accesos propios a Tienda, Inventario, Calendario y Medallas (refuerzo F0). | Navegación | F0 | Revisión documental | Pendiente | — | — |

### [S49 · Pantallas y flujo de lección](docs/02-DESIGN.md#s49)

Depende de S48 · Incidencias C08, C09, C10 · Límite: Aplicar incompatibilidad y permisos según contexto.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S49-R01 | Las 50 pantallas obligatorias existen con sus 7 estados (normal, cargando, vacío, error, sin conexión, incompatible, permiso denegado). | Sistema de diseño | F1 | E2E | Implementada parcialmente | `src/app/routes.ts` | Las 50 pantallas tienen ruta; 25 son «Próximamente» honesto |
| S49-R02 | Lección: progreso, salida, vidas si aplica, instrucción, área, personaje, comprobar, feedback y continuar. | Motor de ejercicios | F1 | E2E | Implementada parcialmente | `src/features/lesson/LessonScreen.tsx` | Progreso, salida, instrucción, comprobar, feedback; sin vidas (flag) ni personaje animado |
| S49-R03 | Correcta: confirmación, sonido opcional, reacción, progreso. Incorrecta: explicación, respuesta válida, repetir, registro y reportar. | Motor de ejercicios | F1 | E2E | Implementada parcialmente | `src/features/lesson/LessonScreen.tsx` | Respuesta válida, explicación, repetición; sonido y reportar en fases posteriores |
| S49-R04 | Resultados: XP, precisión, tiempo, aciertos, errores, palabras, progreso, recompensas, misiones, próxima actividad y práctica de incorrectas. | Motor de ejercicios | F1 | E2E | Implementada parcialmente | `src/features/results/ResultsScreen.tsx` | Precisión, tiempo, aciertos, errores, repaso; XP y recompensas en F2 |

### [S50 · Sonido, accesibilidad y rendimiento](docs/02-DESIGN.md#s50)

Incidencias C11, C13, G04 · Límite: Objetivo de accesibilidad WCAG 2.2 AA.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S50-R01 | Sonidos originales o licenciados para 9 eventos; vibración opcional; volúmenes de voz/efectos, música, vibración y animaciones configurables. | Sonido y háptica | F2 | E2E | Implementada parcialmente | `src/services/feedback.ts` | Tonos propios generados con Web Audio y vibración opcional, desactivados por defecto; sin control de volumen |
| S50-R02 | WCAG 2.2 AA: lector, teclado, contraste, texto configurable, objetivos táctiles, subtítulos, alternativas, no solo color, movimiento reducido, alternativas para quien no oye o no habla, sin temporizadores innecesarios, instrucciones, foco, zoom. | Accesibilidad | F1 | Accesibilidad | Implementada parcialmente | `e2e/a11y-audit.spec.ts` | axe WCAG 2.2 AA en 31 pantallas × 2 tamaños, reflujo a 320 px con texto muy grande y movimiento reducido, foco visible por teclado; falta auditoría con lector de pantalla real (guides/AUDITORIA-ACCESIBILIDAD.md) |
| S50-R03 | Lazy loading, code splitting, imágenes, compresión, SVG, animaciones diferidas, caché, renders, memoria, liberación de audio, cancelación de ASR, gama baja. | Rendimiento | F1 | Integración | Implementada parcialmente | `src/app/App.tsx` | Carga diferida por pantalla e idioma |
| S50-R04 | Presupuesto de rendimiento medible en CI (ver PLAN) sin sacrificar estabilidad por animaciones. | Rendimiento | F1 | Integración | Implementada parcialmente | `scripts/check-budget.mjs` | JS inicial ≤170 KB gzip comprobado en CI (npm run budget; hoy 168,05 KB); sin presupuesto por pantalla ni medición en dispositivos |

### [S51 · Instalación, uso offline y persistencia](docs/10-PWA.md#s51)

Depende de S52 · Límite: Requiere recursos locales previos y alternativas a funciones remotas.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S51-R01 | Manifest, SW, iconos adaptativos, splash, instalación con botón explícito e instrucciones por navegador, detección de conectividad, actualizaciones, recuperación de sesión. | PWA y offline | F1 | E2E | Implementada parcialmente | `vite.config.ts` | Manifest, SW, iconos, splash, conectividad, instalación; E2E offline |
| S51-R02 | Offline tras la descarga: 19 elementos (ruta … reportes pendientes); funciones de voz en línea señalizadas con alternativa. | PWA y offline | F1 | E2E | Implementada parcialmente | `e2e/offline.spec.ts` | Ruta y lección completas sin conexión |
| S51-R03 | SW nuevo: caché versionada, actualización segura, esenciales/opcionales/multimedia, limpieza de cachés propias, subdirectorio, fallbacks por tipo (nunca HTML para JSON/imagen). | PWA y offline | F1 | Unitaria | Pendiente | — | — |
| S51-R04 | No actualizar durante una lección de forma que se pierda progreso. | PWA y offline | F1 | E2E | Implementada parcialmente | `src/app/pwa.ts` | La actualización espera y no se ofrece durante la lección; sin prueba automática |
| S51-R05 | IndexedDB principal (19 dominios); localStorage solo para preferencias pequeñas justificadas. | Persistencia local | F1 | Unitaria | Implementada parcialmente | `src/database/db.ts` | IndexedDB (Dexie); localStorage solo para el idioma |
| S51-R06 | Autoguardado, exportar, importar, respaldos, validación, migraciones, recuperación, borrado, restablecimiento; aviso sobre borrar datos del navegador. | Persistencia local | F1 | E2E | Implementada y probada | `src/services/backup.ts` | Exportar, importar validado, borrar; lessonSession.test.ts |
| S51-R07 | Sin cuenta obligatoria; sincronización futura preparada; sin migración automática de v16 sin autorización. | Persistencia local | F1 | Revisión documental | Implementada y probada | `src/database/db.ts` | Sin cuenta; sin migración de v16 |

### [S52 · Modelo de datos](docs/01-ARCHITECTURE.md#s52)

Límite: Controlar integridad y versiones.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S52-R01 | Las 74 entidades de S52 en 8 grupos con ids estables, tipos estrictos, relaciones, fechas, versiones, validaciones, estados e integridad. | Persistencia local | F1 | Unitaria | Pendiente | — | — |
| S52-R02 | Progreso ligado a IDs estables ante reorganización de contenido. | Persistencia local | F1 | Unitaria | Pendiente | — | — |
| S52-R03 | Estadísticas derivadas coherentes con eventos (recalculables desde el registro). | Persistencia local | F1 | Unitaria | Pendiente | — | — |

### [S53 · IA, seguridad y privacidad](docs/12-SECURITY.md#s53)

Depende de S21 · Límite: Informar del procesamiento remoto y proteger secretos.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S53-R01 | Módulo de IA independiente para 10 usos; nunca modifica respuestas oficiales; contenido IA distinguido; incertidumbre y revisión; producto funcional sin IA. | IA | F7 | Revisión documental | Pendiente | — | — |
| S53-R02 | Validación de entradas, XSS, sanitización, CSP, validación de archivos, dependencias seguras, credenciales, permisos, reportes seguros, errores responsables, inyección CSV, límites. | Seguridad | F1 | Unitaria | Implementada parcialmente | `vite.config.ts` | CSP en producción, validación de copias; sin HTML de usuario |
| S53-R03 | Micrófono solo con autorización e indicador activo; sin almacenamiento permanente de audio por defecto. | Privacidad | F3 | E2E | Implementada y probada | `src/features/voice/VoiceControls.tsx` | micrófono solo al pulsar, indicador visible, sin grabar audio (voice.spec.ts V08) |
| S53-R04 | Eliminar historial de voz, transcripciones, reportes, perfil, progreso e información personal. | Privacidad | F1 | E2E | Pendiente | — | — |
| S53-R05 | Informar procesamiento remoto; no recopilar documentos, A-Number, SSN, pasaporte, finanzas, dirección completa ni información legal; explicación honesta del almacenamiento local. | Privacidad | F1 | Revisión documental | Implementada y probada | `src/database/db.ts` | No se piden documentos, números ni dirección |

### [S54 · Estructura y configuración](docs/01-ARCHITECTURE.md#s54)

Límite: Documentar las decisiones y sus motivos.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S54-R01 | Estructura modular de referencia (features/, engines/, content/, database/, i18n/ en/es/zh/tl/vi, scripts/, integrations/) reorganizable con justificación. | Arquitectura y estructura | F1 | Revisión documental | Pendiente | — | — |
| S54-R02 | Configuración central de 19 parámetros (XP … reportes) validada por esquema. | Configuración y feature flags | F1 | Unitaria | Pendiente | — | — |
| S54-R03 | Feature flags que desactivan módulos sin eliminar su arquitectura. | Configuración y feature flags | F1 | Unitaria | Implementada parcialmente | `src/config/flags.ts` | Flags definidos; aún sin módulos que desactivar |
| S54-R04 | Registro de decisiones (ADR). | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |

### [S55 · Pruebas y aceptación](docs/13-TESTING.md#s55)

Incidencias C05 · Límite: Una pantalla visible por sí sola aporta evidencia parcial.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S55-R01 | Pruebas unitarias, integración y e2e para las 44 áreas de validación. | Calidad y pruebas | F1 | Integración | Pendiente | — | — |
| S55-R02 | Los 20 escenarios especiales automatizados o documentados como manuales. | Calidad y pruebas | F6 | E2E | Pendiente | — | — |
| S55-R03 | Estados de funcionalidad: implementada y probada, parcial, demostración, pendiente, requiere servicio externo, requiere validación de contenido. | Calidad y pruebas | F0 | Revisión documental | Pendiente | — | — |
| S55-R04 | Matriz requisito→módulo, archivo, estado, prueba, dependencia, limitación (este documento). | Calidad y pruebas | F0 | Revisión documental | Pendiente | — | — |
| S55-R05 | Cierre de fase: pruebas, lint, tipos, build, correcciones y documentación; nunca reportar pruebas no ejecutadas. | Calidad y pruebas | F1 | Integración | Implementada y probada | `.github/workflows/ci.yml` | Lint, tipos, unitarias, i18n, contenido, build y E2E |

### [S56 · Fases y expansión](docs/14-ROADMAP.md#s56)

Límite: Las suscripciones requieren autorización posterior.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S56-R01 | Fases 0–7 con aplicación comprobable por fase; módulos futuros visibles en el roadmap. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S56-R02 | Motor reutilizable para otros cursos y compatibilidad futura (Android/Kotlin/Compose, iOS, híbridas, backend, BD remota, auth, multiperfil, suscripciones, contenido). | Arquitectura y estructura | F7 | Revisión documental | Pendiente | — | — |
| S56-R03 | Sin pagos reales ni monetización prematura; suscripciones solo con autorización. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |

### [S57 · Entregables y continuidad](docs/14-ROADMAP.md#s57)

Incidencias C01 · Límite: La sesión de preparación se limita al alcance solicitado.

| ID | Requisito | Módulo | Fase | Prueba | Estado | Archivo | Evidencia |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S57-R01 | Documentos iniciales: PLAN, ARCHITECTURE, REQUIREMENTS_MATRIX, DATA_MODEL, DESIGN_SYSTEM, ROADMAP, CONTENT_SOURCES. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S57-R02 | 33 entregables finales (código, PWA, README, CHANGELOG, guías, privacidad, pruebas, licencias, limitaciones, decisiones, expansión). | Gobierno del proyecto | F6 | Revisión documental | Implementada parcialmente | `guides/README.md` | 16 de 33 entregables cubiertos con guías reales (instalación, ejecución, build, Pages, actualización, contenido, traducciones, personajes, avatares, voz, privacidad, almacenamiento, respaldos, dependencias, licencias, limitaciones, expansión); faltan informe de pruebas en dispositivos reales y matriz S24-R02 |
| S57-R03 | Quince pasos previos a programar completados y documentados. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
| S57-R04 | Sin datos ficticios aparentando operación; demos identificadas; sin eliminar requisitos; Git con historial claro; sin servicios de pago ni herramientas sin revisar. | Gobierno del proyecto | F1 | Revisión documental | Implementada y probada | `src/components/Notices.tsx` | Aviso de demostración visible en la ruta |
| S57-R05 | Decisión indefinida → opción razonable, reversible y documentada. | Gobierno del proyecto | F0 | Revisión documental | Pendiente | — | — |
