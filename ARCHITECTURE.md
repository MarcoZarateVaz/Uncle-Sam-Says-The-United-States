# ARCHITECTURE · Uncle Sam Says v0.1

Arquitectura propuesta para la PWA. Es un diseño: no existe código todavía. Responde a [S05](docs/01-ARCHITECTURE.md#s05), [S51](docs/10-PWA.md#s51), [S52](docs/01-ARCHITECTURE.md#s52), [S53](docs/12-SECURITY.md#s53) y [S54](docs/01-ARCHITECTURE.md#s54). Las decisiones con alternativas están en [DECISIONS.md](DECISIONS.md); el modelo detallado, en [DATA_MODEL.md](DATA_MODEL.md).

## 1. Restricciones que mandan

1. **Hosting estático** (GitHub Pages, en subdirectorio). Sin servidor propio en v0.1; todo servicio con backend va detrás de una interfaz y un adaptador (S05).
2. **Offline real** tras la primera carga: ruta, contenido, evaluación, gamificación, estadísticas y reportes pendientes (S51).
3. **Lo académico separado de lo lúdico** en datos y en código: el dominio nunca se calcula a partir del XP (S17, S28, S29).
4. **Cada premio una sola vez**, aunque se recargue, se abran dos pestañas o falle la red (S29, S33, recorrido V02).
5. **El contenido oficial es la fuente de verdad** y está versionado; ni la IA ni una actualización reescriben progreso (S11, S14, S53).
6. **Cinco idiomas completos** y doce ejes de idioma independientes (S10).

## 2. Capas

```
┌─────────────────────────────────────────────────────────────────┐
│ UI  (src/features/*, src/components/*)                           │
│   React, solo presentación y orquestación de pantalla            │
├─────────────────────────────────────────────────────────────────┤
│ Aplicación  (src/services/*, src/stores/*)                       │
│   Casos de uso: completeLesson, purchaseItem, openChest…         │
│   Zustand para estado de sesión; Dexie liveQuery para datos      │
├─────────────────────────────────────────────────────────────────┤
│ Motores  (src/engines/*)  — TypeScript puro, sin React ni DOM    │
│   learning · assessment · adaptive · spaced-repetition ·         │
│   gamification · mastery · question-selection · word-alignment · │
│   speech (máquina de estados) · characters (máquina de estados)  │
├─────────────────────────────────────────────────────────────────┤
│ Puertos y adaptadores  (src/providers/*, src/database/*)         │
│   Repositorios Dexie · ContentSource (JSON) · SpeechRecognition- │
│   Provider · TextToSpeechProvider · PronunciationAssessment-     │
│   Provider · AudioRecorderProvider · ConversationProvider ·      │
│   ReportSink · NotificationScheduler · Clock · Random · AIProvider│
└─────────────────────────────────────────────────────────────────┘
```

Reglas:

- Los motores reciben datos y devuelven decisiones o eventos; no leen el reloj ni el azar directamente (reciben `Clock` y `Random` con semilla, incidencia C05). Así se prueban de forma determinista.
- La UI nunca escribe en la base de datos: llama a un caso de uso.
- `eslint-plugin-boundaries` (o equivalente) prohíbe importar UI desde motores y detecta ciclos en CI (S05).
- Ningún valor importante vive en un componente: XP, precios, umbrales e intervalos están en `src/config/` y se validan con Zod al arrancar (S54).

## 3. Módulos

La estructura de carpetas sigue la de [S54](docs/01-ARCHITECTURE.md#s54) con dos ajustes justificados: `src/engines/word-alignment` absorbe el «motor de pronunciación» (no hay evaluación fonética real en v0.1, S22) y `src/features/my-state` y `government` comparten un repositorio.

| Módulo (S05) | Carpeta | Fase | Apartados principales |
| --- | --- | --- | --- |
| Motor educativo | `engines/learning`, `features/learning` | F1 | S15–S18 |
| Motor de ejercicios | `features/exercises` (un componente por formato) | F1 | S19, S49 |
| Motor de evaluación | `engines/assessment` | F1 | S12, S20 |
| Gestión de contenido | `content/`, `scripts/content-*` | F1 | S11, S15, S16 |
| Información gubernamental y Mi estado | `content/government`, `features/my-state` | F1 | S13, S14 |
| Traducciones | `i18n/{en,es,zh,tl,vi}` | F1 | S10 |
| Perfiles y onboarding | `features/onboarding`, `features/profile` | F1 | S09 |
| Persistencia | `database/` (Dexie, esquemas, migraciones) | F1 | S51, S52 |
| PWA | `vite-plugin-pwa` + `src/app/sw.ts` | F1 | S51 |
| Gamificación (XP, niveles, rachas, vidas, monedas, cofres, misiones, logros) | `engines/gamification`, `features/{experience,streaks,energy,rewards,quests,achievements}` | F2 | S29–S36 |
| Voz (reconocimiento, síntesis, alineación) | `engines/speech`, `engines/word-alignment`, `providers/speech` | F3 | S21–S24 |
| Vocabulario | `features/vocabulary` | F3 | S25 |
| Personajes y emociones | `engines/characters`, `features/characters`, `assets/characters` | F4 | S07, S08 |
| Avatares, tienda, inventario | `features/{avatars,store,inventory}` | F4 | S37, S38 |
| Adaptativo, repetición espaciada, dominio, rotación | `engines/{adaptive,spaced-repetition,mastery,question-selection}` | F5 | S26–S28, S41 |
| Práctica, conversaciones, entrevista | `features/{practice,conversations,interviews}` | F5 | S39, S40, S42, S43 |
| Estadísticas | `features/statistics` (derivadas de eventos) | F5 | S44 |
| Reportes y notificaciones | `features/{reports,notifications}`, `integrations/google-apps-script` | F6 | S45, S46 |
| Social, IA, sincronización | interfaces vacías + flags apagados | F7 | S47, S53, S56 |

## 4. Flujo de una lección (de la interfaz a la persistencia)

Responde a la comprobación propuesta de S05: «trazar el flujo de un ejercicio desde la interfaz hasta la persistencia».

```
Usuario toca «Comprobar»
  → features/exercises/<tipo>  recoge la respuesta (texto, opción, transcripción)
  → services/lessonSession.submit(attemptInput)
      → engines/assessment.evaluate(exercise, answer, profile, rules)   // puro
          ⇒ AssessmentResult {outcome: correct|partial|incorrect|incomplete|ambiguous|not_evaluable|technical_error, concepts[], explanationRef}
      → database.tx([ExerciseAttempt, SpeechAttempt?, WordAlignmentResult?, events])  // una transacción
      → si outcome = technical_error: no consume vidas ni cuenta como fallo (S21, S24, S32)
  → UI muestra la hoja de feedback

Última pregunta → services/lessonSession.complete()
  → LessonAttempt cerrado (clave lessonAttemptId)
  → engines/gamification.rewardsFor(lessonAttempt, config, ledgerSnapshot)  // puro
      ⇒ [XP+10 key "xp:lesson:<attemptId>", coins+5 key "coins:lesson:<attemptId>", quest progress…, streak day…]
  → ledger.apply(transactions)   // transacción Dexie atómica, idempotente por clave
  → engines/mastery y spaced-repetition actualizan ConceptMastery y SpacedRepetitionSchedule
  → navegación a Resultados con lessonAttemptId (la pantalla lee el ledger, no recalcula)
```

## 5. Ledger de recompensas

Toda la economía es un **registro de solo-añadir** con claves de idempotencia (S29, S33):

- `ExperienceTransaction`, `CurrencyTransaction`, `RewardGrant` e `InventoryLedger` tienen índice único por `idempotencyKey`. Insertar dos veces la misma clave falla en silencio y devuelve la transacción original.
- Las claves se derivan del hecho que premia, no del momento: `xp:lesson:<lessonAttemptId>`, `coins:quest:<userQuestId>:<periodKey>`, `purchase:<clientRequestId>`. Recargar, hacer doble clic o reintentar tras cerrar producen la misma clave (V02, V06).
- Saldos, XP total, nivel y racha son **proyecciones** recalculables desde el ledger; se cachean en `UserLevel`, `Streak`, etc. y una verificación al arrancar compara la caché con la suma (S52: «evita estadísticas incoherentes con sus eventos»).
- Varias pestañas: las escrituras van en transacciones `rw` de Dexie (IndexedDB serializa) y la entrega de premios se protege con Web Locks (`navigator.locks.request('rewards')`) cuando existe; `BroadcastChannel` refresca las demás pestañas.
- Una compra valida saldo, propiedad y requisitos dentro de la misma transacción que descuenta y entrega (S38). Nunca saldo negativo.
- El XP de misiones lleva `source: 'quest'` y queda fuera del progreso de misiones de tipo «gana N XP» (C04).

## 6. Tiempo y rachas

- Cada evento guarda `occurredAt` (instante UTC) y `localDate` (YYYY-MM-DD) + `timeZone` calculados con `Intl` en el momento del evento. El día de racha se decide por `localDate`, nunca por UTC (S31).
- Una sesión que cruza la medianoche cuenta para el día en que se **completa** la actividad mínima (regla configurable).
- Cambio de zona horaria: el día ya registrado no se reescribe; el siguiente se calcula en la zona nueva. Los saltos de horario de verano no crean ni pierden días porque se trabaja con fechas locales, no con 24 h.
- Protector: se aplica solo a un día pasado sin actividad válida, por orden cronológico y al abrir la app (no necesita red ni segundo plano), registrando `StreakProtection` con su clave.
- `Clock` inyectable para probar medianoche, DST y cambio de zona (V03).

## 7. Contenido

- Paquetes JSON en `src/content/` validados con esquemas Zod compartidos con la app. Un **paquete de contenido** tiene `contentVersion` (semver) y declara su `examVersion` (`civics-2008`, `civics-2025`).
- `scripts/content-validation` corre en CI y bloquea el build si detecta duplicados, faltantes, respuestas vacías, traducciones incompletas, referencias rotas, cantidades incoherentes, versiones incorrectas o datos gubernamentales sin verificar (S11).
- Los ejercicios se **generan** a partir de preguntas, conceptos y vocabulario (S19); el JSON no contiene un ejercicio por pregunta, sino plantillas por tipo y reglas de compatibilidad.
- Cada pregunta oficial lleva `origin: "official"`; los ejercicios derivados llevan `origin: "derived"` y no se pueden mezclar en el simulador realista (S11, S19).
- Datos gubernamentales en `content/government/<version>.json` con fuente, valor, `verifiedAt` e historial; un workflow de GitHub Actions valida esquema y antigüedad y abre un aviso si un dato supera su ventana de verificación (S14). Sin scraping en tiempo de ejecución.
- Las respuestas dinámicas (gobernador, senadores, representante, presidente…) son `DynamicAnswer` resueltas en tiempo de evaluación con el perfil; si falta el dato, la pregunta se marca *no evaluable* y se ofrece completar el perfil (S13).

## 8. Evaluación (S12, S20)

Canal por modalidad, cada uno con su política:

1. **Normalización** configurable por política: minúsculas, puntuación, espacios, contracciones (`don't` = `do not`), números (`twenty-seven` = `27`), artículos opcionales en civismo, nombres propios con alias verificados.
2. **Coincidencia por concepto**: cada `AnswerConcept` tiene variantes aceptadas y *palabras esenciales*; una respuesta cubre un concepto solo si contiene todas sus esenciales y no contiene un marcador de negación o contradicción asociado.
3. **Conteo de conceptos distintos** para preguntas que exigen 2 o 3 (dos formulaciones del mismo concepto cuentan una vez).
4. **Clasificación** en los 7 resultados; *ambiguo* pide nuevo intento o revisión, nunca da un acierto falso.
5. Políticas: `civics` (tolerante con gramática), `writing` (exacta salvo mayúsculas y puntuación final), `dictation`, `translation`, `pronunciation` (solo transcripción en v0.1).
6. Suite de pruebas con casos positivos y negativos por pregunta (incluido «I don't know the Constitution» ≠ correcto).

## 9. Voz (S21–S24)

- Máquina de estados explícita con los 10 estados de S21; un único `AudioSessionManager` garantiza exclusión mutua: no se escucha mientras se habla (S23) y todo se cancela al cambiar de ruta.
- Detección de capacidades real: existencia de la API, `getUserMedia`, idiomas disponibles (`speechSynthesis.getVoices()`, reconocimiento por idioma con prueba), estado de permisos y conectividad. Resultado guardado como `CapabilityReport` y usado por misiones (S35) y ejercicios.
- Proveedor inicial: Web Speech API donde exista. Proveedores futuros (Azure, Google, AWS, OpenAI, modelos locales) se registran por configuración y solo a través de un backend seguro (F7). Sin claves en el frontend.
- Alineación de palabras: tokenización y normalización compartidas con evaluación, alineación por programación dinámica (Levenshtein a nivel de palabra con coste de sustitución por similitud de caracteres) que produce coincidencia, sustitución, omisión e inserción; la similitud parcial («lives»/«live») genera *diferente* con detalle. Los parciales se marcan provisionales.

## 10. PWA y offline (S51)

- `vite-plugin-pwa` con estrategia `injectManifest` (service worker propio con Workbox) y `base` igual al subdirectorio de GitHub Pages.
- Precaché: shell, fuentes del idioma activo, paquete de contenido y traducciones activas. Caché en tiempo de ejecución: audio e ilustraciones (CacheFirst con expiración), fuentes de otros idiomas (bajo demanda).
- Respuestas por tipo: navegación → shell; JSON, imágenes o audio fallidos → error real del tipo correspondiente, nunca HTML.
- Actualización con aviso (`registerType: 'prompt'`): si hay una lección abierta (`lessonLock` en sesión), el aviso espera hasta Resultados. El SW nuevo no toma control durante una lección (S51).
- Limpieza de cachés propias por prefijo y versión.
- Rutas de cliente con `BrowserRouter` y `basename`; GitHub Pages sirve `404.html` como copia del `index.html` para el primer acceso a una ruta profunda (ADR-005).
- Botón «Instalar» con `beforeinstallprompt` donde exista e instrucciones por navegador (iOS Safari «Compartir → Añadir a pantalla de inicio») donde no.
- `navigator.storage.persist()` solicitado tras la primera lección, con explicación; aviso permanente en Gestión de datos de que borrar los datos del navegador elimina el progreso.

## 11. Internacionalización (S10)

- i18next con un namespace por feature; claves tipadas; script de CI que compara los cinco idiomas y falla si falta una clave.
- `UserPreferences` guarda por separado los doce ejes de S10 (por ejemplo `uiLocale: "vi"`, `questionLocale: "en"`, `translationLocale: "vi"`, `ttsLocale: "en-US"`, `asrLocale: "en-US"`).
- El contenido oficial en inglés es inmutable; las traducciones viven junto a la pregunta con `status: machine|reviewed|verified` y se muestran como «Traducción de ayuda».
- `Intl.DateTimeFormat`, `Intl.PluralRules` y `Intl.NumberFormat` para formatos; `lang` por fragmento.

## 12. Seguridad y privacidad (S53)

- GitHub Pages no permite cabeceras: CSP por `<meta http-equiv>` con `default-src 'self'`, sin `unsafe-inline` en scripts; `connect-src` solo incluye el endpoint de reportes si el propietario lo configura.
- Nunca `dangerouslySetInnerHTML` con contenido de usuario; las explicaciones con formato se escriben en un subconjunto Markdown renderizado sin HTML.
- Importación de respaldos: tamaño máximo, validación Zod completa, versión de esquema y migración; un respaldo inválido no toca los datos actuales (V07, S51).
- Exportación CSV con escapado y prefijo `'` en celdas que empiezan por `= + - @` (S45).
- El audio no se guarda; las transcripciones sí, con borrado por categoría en Gestión de datos. No se piden documentos, A-Number, SSN, pasaporte, finanzas ni dirección completa.
- Dependencias: `npm audit` y revisión de licencias en CI; versiones fijadas con lockfile.

## 13. Reportes (S45)

- `Report` con estados borrador → pendiente → enviando → confirmado | fallido → reintento programado.
- `ReportSink` intercambiable: `LocalOnlySink` (por defecto, solo CSV) y `AppsScriptSink`.
- `AppsScriptSink` envía `POST` con `Content-Type: text/plain` (petición simple, sin preflight) y un cuerpo JSON con `reportId`. El script responde JSON `{ok, reportId, row}`. Solo si la respuesta es legible y repite el `reportId` se marca *confirmado*; una respuesta opaca, un error de red o un cuerpo distinto lo dejan *pendiente* con reintento exponencial (C12, ADR-011). El script deduplica por `reportId`.
- Reintentos al recuperar conexión y al abrir la app (Background Sync donde exista, sin depender de él).

## 14. Configuración y feature flags (S54)

- `src/config/{xp,levels,currency,store,energy,streaks,quests,achievements,mastery,srs,selection,exam-rules,providers,locales,themes,reports}.ts`, cada uno con su esquema Zod.
- `FeatureFlag` con valor por defecto en config y anulación local en Configuración avanzada (para pruebas). Flags iniciales: `energy`, `social` (apagado), `ai` (apagado), `shakeToReport`, `characterAnimations`, `timedQuestions` (apagado), `remoteReports` (apagado).
- Apagar un flag oculta la UI y salta la lógica, pero los datos y el código siguen presentes.

## 15. Estrategia de pruebas (S55)

| Nivel | Herramienta | Qué cubre |
| --- | --- | --- |
| Unitarias | Vitest | Motores (evaluación con falsos positivos y negativos, alineación, SRS, dominio, rotación con semilla, ledger, rachas con reloj falso), esquemas, importador |
| Integración | Vitest + fake-indexeddb | Casos de uso con Dexie real en memoria: completar lección, compra, cofre, migraciones, respaldo |
| Componentes | React Testing Library + axe | Estados de cada pantalla, accesibilidad automática |
| E2E | Playwright | V01–V09, offline, instalación, actualización durante lección, varias pestañas, zona horaria, permisos denegados |
| Manual | Dispositivos reales | Voz en Chrome/Edge/Safari/Firefox/Android/iOS, lectores de pantalla |

Cada fase cierra con pruebas, lint, tipos, build y documentación ejecutados de verdad; el resultado se registra en PROGRESS.md.

## 16. Stack candidato

Versiones a confirmar al empezar F1 (mantenimiento, licencia y compatibilidad, como pide S05): React 19, TypeScript estricto, Vite, Tailwind CSS 4 (solo con tokens del sistema de diseño), Motion, Rive (`@rive-app/react-canvas`, carga diferida), Zustand, Dexie 4, Zod, Workbox mediante `vite-plugin-pwa`, i18next + react-i18next, React Router, Vitest, React Testing Library, Playwright, ESLint, Prettier, GitHub Actions. Lottie no se incluye (ADR-006).
