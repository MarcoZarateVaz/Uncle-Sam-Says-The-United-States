# DECISIONS · Registro de decisiones (ADR)

Registro exigido por [S54](docs/01-ARCHITECTURE.md#s54) y [S57](docs/14-ROADMAP.md#s57). Cada decisión indica estado, contexto, alternativas y si es reversible. «Propuesta» = adoptada como opción razonable y reversible a la espera de que el propietario la confirme; «Pendiente del propietario» = no se decide sin él.

| ADR | Título | Estado | Reversible |
| --- | --- | --- | --- |
| 001 | Primera sesión solo documental | Aceptada (instrucción del propietario) | Sí |
| 002 | Repositorio de entrega y paquete original intacto | Propuesta | Sí |
| 003 | Grafo con herramienta propia compatible con Graphify | Propuesta | Sí |
| 004 | Arquitectura por capas con motores puros | Propuesta | Costosa tras F1 |
| 005 | BrowserRouter con `404.html` en GitHub Pages | Propuesta | Sí |
| 006 | Rive como único runtime de personajes | Propuesta | Sí |
| 007 | Ledger de solo-añadir con idempotencia | Propuesta | Costosa tras F2 |
| 008 | Colores semánticos separados de la marca | Propuesta | Sí |
| 009 | Nunito + Noto Sans SC | Propuesta, verificar glifos | Sí |
| 010 | XP de misiones excluido de misiones de XP | Propuesta | Sí |
| 011 | Confirmación verificable de reportes | Propuesta | Sí |
| 012 | FSRS para repetición espaciada | Propuesta | Sí (por adaptador) |
| 013 | Día local con `localDate` + zona horaria | Propuesta | Costosa tras F2 |
| 014 | Dirección visual «cartulina cívica» (Hallmark, tema Hum adaptado) | Propuesta | Sí |
| 015 | Nombres de águila, moneda y rangos | Pendiente del propietario | — |
| 016 | Uso del repositorio de v16 | Pendiente del propietario | — |

## ADR-001 · Primera sesión solo documental

**Contexto.** [S57](docs/14-ROADMAP.md#s57) pide empezar a implementar tras documentar; START_PROMPT.md, CLAUDE.md y el mensaje del propietario limitan esta sesión a análisis, grafo y diseño (incidencia C01). **Decisión.** Prevalece el propietario: no se escribe código de la PWA hasta su autorización expresa. **Consecuencia.** La «Fase 0» queda cerrada en documentación; F1 empieza con la autorización.

## ADR-002 · Repositorio de entrega y paquete original intacto

**Contexto.** El repositorio `Uncle-Sam-Says-The-United-States` estaba vacío; el paquete llegó como `Uncle-Sam-Says-v0.1.zip` en la carpeta de Drive. **Decisión.** El primer commit importa el paquete sin cambios; los entregables nuevos van en la raíz junto a él y en `graphify-out/` y `scripts/spec-graph/`. Ningún archivo de `docs/` se edita (la huella SHA-256 se comprueba en cada regeneración del grafo). **Alternativas.** Guardar entregables en `planning/` (descartado: CLAUDE.md los nombra en la raíz).

## ADR-003 · Grafo con herramienta propia compatible con Graphify

**Contexto.** El encargo pide `/graphify docs --mode deep`. En esta sesión no hay una skill `graphify` instalada; sí hay un conector Graphify, pero indexa repositorios de código y en el plan gratuito solo lee el README de la documentación, así que no puede analizar los 15 documentos. **Decisión.** `scripts/spec-graph/build_graph.py` (Python estándar, sin dependencias) produce las mismas salidas que pide START_PROMPT: `graphify-out/graph.json`, `graph.html` y `GRAPH_REPORT.md`, distinguiendo relaciones explícitas, derivadas e inferidas. **Reversible.** Cuando la skill esté disponible, se ejecuta `/graphify docs --mode deep` y se contrasta con este grafo; cuando exista código, el conector Graphify indexa el repositorio.

## ADR-004 · Arquitectura por capas con motores puros

**Decisión.** UI → casos de uso → motores TypeScript puros → puertos/adaptadores ([ARCHITECTURE.md](ARCHITECTURE.md)). Los motores reciben reloj y azar inyectados. **Por qué.** Hace comprobables las reglas académicas y económicas sin navegador, cumple S05 (lógica separada de componentes) y permite reutilizar el motor en otros cursos o apps nativas (S56). **Alternativa.** Lógica en hooks de React (descartada: acopla y dificulta pruebas).

## ADR-005 · BrowserRouter con `404.html` en GitHub Pages

**Decisión.** Rutas limpias (`/uncle-sam-says/store`) con `basename`; el build copia `index.html` a `404.html` para el primer acceso directo, y el service worker sirve el shell en navegaciones posteriores. **Alternativa.** `HashRouter` (más simple, URLs con `#`); se adopta si `404.html` da problemas con la instalación en algún navegador.

## ADR-006 · Rive como único runtime de personajes

**Contexto.** S05 sugiere Rive *o* Lottie; cargar ambos más Motion penaliza la gama baja (C13). **Decisión.** Rive para el águila y personajes (máquinas de estado nativas que encajan con S08), cargado solo en pantallas con personaje; SVG estático por emoción como alternativa; Motion solo para microinteracciones de UI. **Revisar** si el equipo de ilustración trabaja mejor con After Effects (entonces Lottie).

## ADR-007 · Ledger de solo-añadir con idempotencia

**Decisión.** XP, monedas, concesiones e inventario se registran como transacciones con `idempotencyKey` única derivada del hecho que premia; los totales son proyecciones. **Por qué.** Cumple S29, S33, V02 y V06 incluso con recargas, varias pestañas y reintentos, y deja la sincronización futura (S56) como un problema de fusión de ledgers.

## ADR-008 · Colores semánticos separados de la marca

**Contexto.** S22 sugiere rojo/azul para estados de palabra; S06 usa rojo/azul de marca (C02). **Decisión.** Tokens `--ok`, `--bad`, `--unsure`, `--omit`, `--extra`, `--grow` distintos de `--brand-*`, siempre con símbolo y texto ([DESIGN_SYSTEM.md](DESIGN_SYSTEM.md#24-estados-semánticos-separados-de-la-marca)).

## ADR-009 · Nunito + Noto Sans SC

**Decisión.** Nunito (OFL) para latín y vietnamita; Noto Sans SC bajo demanda para chino. Se descarta Chillax (tema Hum) por cobertura vietnamita no confirmada. **Pendiente.** Prueba de glifos con textos reales en F1.

## ADR-010 · XP de misiones excluido de misiones de XP

**Contexto.** S29 premia misiones con XP y S35 propone «Obtener 50 XP» (C04). **Decisión.** Las transacciones con `source: quest` no cuentan para objetivos de XP.

## ADR-011 · Confirmación verificable de reportes

**Contexto.** S45 prohíbe dar por recibido un reporte con respuesta opaca; Apps Script tiene restricciones CORS (C12). **Decisión.** POST `text/plain` (petición simple) y respuesta JSON del script que repite `reportId`; sin esa lectura, el reporte sigue pendiente. Alternativa si el navegador no puede leer la respuesta: intermediario autorizado (por ejemplo, una función serverless del propietario) en F6/F7, nunca marcar como enviado.

## ADR-012 · FSRS para repetición espaciada

**Decisión.** FSRS (mejor ajuste que SM-2 con pocos parámetros) detrás de una interfaz `Scheduler`; SM-2 como implementación alternativa para comparar. Parámetros en configuración (S27).

## ADR-013 · Día local con `localDate` + zona horaria

**Decisión.** Cada evento guarda instante UTC y fecha local calculada en su momento; rachas y misiones usan la fecha local (S31, V03). Un día registrado nunca se reescribe por cambiar de zona.

## ADR-014 · Dirección visual «cartulina cívica»

**Decisión.** Hallmark repartió tres temas; se elige *Hum* (cartulina, papel, crecimiento) y se rehace su paleta con los colores de S06. Botón principal dorado, tinta navy, rojo solo para un momento fuerte. Ver [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). **Revisar** tras la prueba con usuarios mayores en F1.

## ADR-015 · Nombres de águila, moneda y rangos

**Pendiente del propietario** (G03). Mientras tanto, claves de configuración `characters.eagle.name = "Eagle"`, `currency.name = "Stars"` (provisional, a confirmar que no choca con marcas existentes) y los rangos de S30 tal cual.

## ADR-016 · Uso del repositorio de v16

**Contexto.** Graphify muestra un repositorio `MarcoZarateVaz/Uncle-Sam-Says` con `apps-script.gs`, `sw.js`, `standalone.html` y `manifest.webmanifest`, que parece la v16. No está en el alcance de esta sesión y no se ha leído su contenido. **Pendiente del propietario.** Confirmar si es la v16 y autorizar una copia de consulta en `legacy-reference/` para extraer solo los 14 elementos de S02.

## ADR-017 · CSS con tokens, sin Tailwind

**Decisión.** Hojas `tokens.css`, `base.css` y `components.css` con variables CSS derivadas de DESIGN_SYSTEM. Sin Tailwind ni CSS-in-JS: menos dependencias, CSP sin estilos en línea y tokens legibles por Hallmark (`sloplint` limpio). Solo se animan `transform` y `opacity`.

## ADR-018 · Zod solo en CI y en importaciones

**Decisión.** El contenido empaquetado se valida con Zod en `npm run content:check` y en `content.test.ts`; la app no carga Zod al arrancar. Zod sí se usa al importar una copia de seguridad (se carga con la pantalla de datos). El inglés va en el arranque y los otros cuatro idiomas se cargan al elegirlos. Resultado: JS inicial 149 KB comprimido (presupuesto 170 KB, PLAN § 5).

## ADR-019 · Zona de desplazamiento propia

**Decisión.** La estructura ocupa `100dvh` y el contenido se desplaza en `.scroller`, entre la barra superior y la inferior. Así la navegación nunca tapa un control (WCAG 2.5.8, detectado por axe) y los encabezados de unidad pueden ser `sticky` sin solaparse con la barra.

## ADR-020 · Formato «completar» sobre la pregunta en inglés

**Decisión.** El formato 4 de S19 oculta una palabra de contenido de la pregunta y ofrece palabras de otras preguntas como distractores. Practica comprensión del inglés de la pregunta sin inventar frases de respuesta. Las frases de respuesta completas llegan con el contenido verificado.

## ADR-021 · Ledger de premios y revisión anti-manipulación de la Fase 2

**Decisión.** XP, monedas, protectores y cofres se guardan en tablas de solo-añadir (`xpLedger`, `coinLedger`, `inventoryLedger`, `chests`) con índice único `&idempotencyKey`. La clave sale del hecho premiado (`xp:lesson:<intento>`, `xp:goal:<día local>`, `coins:streak:<inicio>:<hito>`, `coins:quest:<misión>:<periodo>`), nunca de la hora. XP total, nivel y saldo son la suma del ledger; no hay contadores sueltos que puedan divergir. La entrega ocurre en la misma transacción Dexie que cierra la lección y, si existe, bajo `navigator.locks` (otra pestaña espera y no duplica). La reconciliación al abrir la app solo aplica protectores y medallas cuya condición ya se cumple: recargar nunca da XP.

**Reglas contra el farmeo (S29).** Repetir la misma lección el mismo día: la primera vez da todo, las dos siguientes la mitad, después nada. Una lección con menos de 3 respuestas evaluables o sin ningún acierto no da XP ni monedas. El XP de misiones no cuenta para misiones de XP (C04). El XP no toca el dominio académico ni el nivel bloquea lecciones (S30).

**Revisión anti-manipulación (S04-R03).** Sin mensajes de culpa (el calendario dice que descansar es parte de aprender), sin cuentas atrás ni urgencia falsa, sin pago, cofres no comprables con contenido fijado al concederse y vista previa honesta (rango de monedas y probabilidad de protector), animación omitible, sonido y vibración desactivados por defecto. Los protectores se aplican solos solo si cubren todo el hueco; si no, la racha termina sin gastar nada.

**Pendiente.** Nombres de la moneda («Estrellas»), rangos y águila siguen siendo provisionales (ADR-015). Vidas: motor listo detrás de la bandera `energy`, sin interfaz.

## ADR-022 · Tipos de configuración en la capa de motores

**Decisión.** Los tipos de la configuración de gamificación viven en `src/engines/gamification/types.ts` y los valores en `src/config/gamification.ts`. Así los motores no importan nada fuera de `engines/` (regla del grafo de código) y la configuración sigue centralizada (S54). Los cofres tienen su propia tabla con el contenido derivado de su clave, en lugar del inventario genérico de DATA_MODEL, hasta que la Tienda y el Inventario lleguen en la Fase 4. El chip de monedas abre la Tienda, como pide DESIGN_SYSTEM; los cofres se abren desde Misiones, Perfil y Resultados.

## ADR-023 · Voz detrás de proveedores, con alternativa escrita siempre

**Decisión.** Reconocimiento, síntesis, evaluación de pronunciación, grabación y conversación son interfaces en `src/adapters/speech/types.ts`. El primer proveedor es Web Speech del navegador; los demás son nulos hasta que exista un backend seguro (S24-R05, F7). Las capacidades se detectan por la API real y por las voces disponibles, nunca por el nombre del navegador (S24-R03). Un servicio coordinador (`src/services/voice.ts`) mantiene una cola de síntesis, corta la voz al abrir el micrófono y al cambiar de ejercicio o pantalla (S23-R03), y solo abre el micrófono cuando la persona pulsa «Hablar» (S53-R03). No se graba ni se guarda audio.

**Alternativa escrita.** Cada formato de audio declara qué necesita (síntesis, reconocimiento o traducción) y su formato escrito equivalente (`KIND_NEEDS`). Si falta la capacidad, la lección genera el equivalente escrito: nunca queda vacía ni bloqueada. Si el micrófono falla o se deniega durante un ejercicio oral, «Responder escribiendo» (respuesta oral) o «Seguir sin voz» (repetir o leer) lo resuelven; saltar por falta de voz es `not_evaluable` con motivo `speech_unavailable`: no resta, no gasta vidas y no vuelve a la cola (S21-R04, S24-R04, V08).

**Honestidad de la evaluación.** Con Web Speech solo hay texto transcrito y una confianza opcional. La pantalla muestra «la transcripción coincidió en N de M palabras» y aclara que no es una nota de pronunciación (S22-R06). Las palabras con confianza baja quedan como dudosas y no cuentan a favor ni en contra.

## ADR-024 · Vocabulario con dominio por habilidad

**Decisión.** La tabla `vocabulary` (Dexie v3) guarda una fila por palabra normalizada con los 20 campos de S25-R01 más estadísticas separadas de significado, escucha, escritura y habla. Una habilidad se domina con 3 aciertos seguidos y al menos 80 % de acierto; la palabra queda «dominada» solo con dos habilidades dominadas y 6 aciertos o más, así que un acierto aislado nunca basta (S25-R02). Los ejercicios alimentan el vocabulario en la misma transacción que guarda la respuesta. Guardar una palabra desde «Palabras para practicar» la marca como difícil. Todavía no hay traducción de palabras sueltas: el diccionario muestra la frase de ejemplo traducida, porque las traducciones de palabras tendrían que revisarse a mano.

## ADR-025 · Bancos oficiales por versión, separados del DEMO

**Decisión.** Cada versión del examen tiene su banco en `src/content/banks/` con solo lo que dice el documento oficial de USCIS (ID, texto, respuestas, cuántas piden, marca 65/20, notas, fuente y fecha). Conceptos, distractores, curso y lecciones se derivan en `src/content/official.ts`; traducciones y explicaciones son aparte y hoy están vacías (no se inventan). Los identificadores llevan la versión (`q.2008.017`, `lesson.2025.s2.3`), así que el mismo número en dos versiones nunca se mezcla y el progreso queda separado.

**Versión.** Sale de la fecha de presentación de la N-400 o de una elección explícita; sin ninguna de las dos no se asume y se muestra el DEMO con aviso. El DEMO nunca completa un banco oficial.

**Respuestas que cambian.** Las que remiten a `testupdates` (cargos, partido, nº de jueces) y las locales quedan `pending`: no se califican, no entran en lecciones ni simulacro y la lección enlaza a la página de actualizaciones. Se activan solo cuando alguien las verifique y anote fecha y fuente.

**Carga.** Los bancos son fragmentos aparte que el service worker precarga; el arranque solo descarga el de la versión elegida. Si no se puede cargar, la app lo dice en vez de usar el DEMO.

## ADR-026 · Cargos y datos por estado como mandatos con fecha

**Decisión.** Presidente, vicepresidente, Presidente de la Cámara, presidente del Tribunal Supremo, gobernadores y senadores se guardan como mandatos (`startsOn`, `endsOn`, fuentes, estado) en `officials.json`, cargado como fragmento aparte. La app resuelve el titular con la fecha de hoy, así que un cambio de mandato no exige actualizar la app. No se usa scraping en tiempo de ejecución (S14): los datos se actualizan por un cambio de contenido, y los cambios previsibles ya van programados.

**Seguridad.** Solo se califica un mandato verificado con dos fuentes o más. Si el cargo no tiene mandato aplicable, o la fecha cae a ±7 días de un cambio con fecha estimada, la pregunta queda sin calificar (nunca se muestra un nombre sin verificar). Las elecciones especiales con toma de posesión incierta quedan pendientes. Los representantes de la Cámara quedan fuera por decisión del propietario.

**Consecuencia.** Si el dato no existe para una fecha, `resolveQuestion` devuelve `official_update` y la lección enlaza a la página de actualizaciones de USCIS.

## ADR-027 · Tienda sobre el ledger, con propiedad derivada

**Decisión.** Una compra escribe un movimiento negativo en `coinLedger` y uno positivo en `inventoryLedger` dentro de una sola transacción, con una clave de idempotencia por *intención* (se crea al abrir la ficha). La propiedad es la suma del ledger; los elementos gratuitos no se guardan. El avatar guardado es la clave `avatar` de `settings` y se sanea contra lo poseído. Sin tablas nuevas, así que no hay migración de Dexie y la copia de seguridad ya lo cubre.

**Reglas.** Se valida saldo, propiedad y requisito antes de cobrar; los desbloqueos sin precio (nivel, medalla, racha) se reclaman una vez. Lo esencial de cada capa es gratuito y nada académico se compra. «Potenciadores» existe pero está vacía hasta definir una mecánica que no sea de pago por ventaja. Precios provisionales en `catalog.data.json`.

## ADR-028 · Águila en SVG/CSS ahora, Rive después

**Decisión.** No hay archivo Rive autorizado ni diseño final aprobado (ADR-015), así que el águila se dibuja en SVG con poses por emoción y animación solo CSS. La interfaz (`emotion`) es la que usará Rive, sin tocar a quien la llama. Con movimiento reducido queda la pose estática, que ya transmite la emoción. Tienda, editor y avatar se cargan bajo demanda para respetar el presupuesto de JS inicial (168,6 KB gzip, límite 170).


## ADR-029 · Planificador inspirado en FSRS, dominio y preparación separados

- **Decisión**: repaso con tarjeta por pregunta (estabilidad, dificultad, pasos de 10 min y 1 día, retención deseada 0,9) con pesos iniciales propios y configurables, sin optimizar. El **dominio** (0-100, seis bandas) y la **preparación** (7 componentes) se calculan aparte del XP y de las monedas.
- **Seguridad**: sin evidencia suficiente la preparación es `null` («evidencia insuficiente»); nunca se presenta como probabilidad de aprobar; solo cuentan simulacros `official`. Errores técnicos y respuestas no evaluables no dejan rastro.
- **Capas**: los motores están en `src/engines/adaptive/` sin importar contenido, configuración, React ni Dexie; el servicio `src/services/adaptive.ts` los une a IndexedDB (tablas `questionStats`, `simulations`, esquema v4).
- **Pendiente**: optimizar pesos con datos reales, seguimiento de pistas, SRS por palabra, acciones de recomendación que generen lecciones.

## ADR-030 · Reportes: endpoint fijado al compilar y acuse verificable por SHA-256

- **Decisión**: el receptor opcional es una aplicación web de Google Apps Script. La URL se fija al compilar (`VITE_REPORTS_ENDPOINT`, variable `REPORTS_ENDPOINT` de Actions) y solo entonces la CSP añade `script.google.com` y `script.googleusercontent.com` a `connect-src`; el usuario no puede escribir otro destino.
- **Confirmación**: la app envía `text/plain` (sin preflight) y exige un JSON con el mismo `id` y el SHA-256 exacto del cuerpo enviado. Una respuesta opaca, no JSON, rechazada o con otro resumen deja el reporte pendiente con reintentos progresivos (1 min, 5 min, 30 min, 2 h, 12 h). Nunca se marca confirmado por haber iniciado la petición.
- **Idempotencia**: el servidor busca el `id` en la hoja y devuelve `duplicate: true` sin duplicar fila ni correo; la app lo trata como recibido.
- **Pendiente**: probar con un despliegue real de Apps Script (hasta ahora el contrato se prueba con dobles de los servicios de Google) y el gesto de agitar.


## ADR-031 · Cuentas opcionales con Supabase y sincronización por unión

- **Contexto**: Joker decidió (18 dic 2026) seguir como PWA, con cuentas opcionales (Google y enlace por correo) y datos de estudio en servidor. Sin cuenta la app debe funcionar exactamente igual.
- **Decisión**: Supabase (plan gratuito al inicio). Una tabla `user_rows (user_id, table_name, row_key, data jsonb)` con Row Level Security (cada persona solo ve y escribe lo suyo) y una lista cerrada de tablas permitidas. `delete_my_data()` y `delete_my_account()` (security definer) cubren el borrado. El cliente `@supabase/supabase-js` se carga de forma perezosa y solo si hay claves; sin `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` la cuenta queda apagada y la CSP no admite ningún destino nuevo. Una clave `service_role` o `sb_secret_` se rechaza al compilar.
- **Unión** (funciones puras, `src/engines/sync/merge.ts`): ledgers, cofres, misiones y medallas se unen por clave de idempotencia (nunca se duplica un premio; la moneda y la experiencia siguen siendo la suma del ledger); el progreso toma el máximo; días de estudio, máximo por contador; repaso, vocabulario y perfil, la fila más reciente; un cofre abierto en cualquier dispositivo queda abierto. Las filas remotas se tratan como no confiables: se valida tabla, clave primaria y coincidencia de clave.
- **Qué no se sincroniza**: preferencias y ajustes del dispositivo (voz, sonido, tema), reportes, audio y transcripciones. El servidor ni siquiera acepta esas tablas.
- **Estado local**: `syncState` (esquema 7) guarda una huella por fila subida; solo se sube lo que cambió. Cambiar de cuenta o borrar los datos locales reinicia ese estado. Borrar los datos de este dispositivo desde «Gestión de datos» también cierra la sesión para que no se restauren al sincronizar.
- **Sin borrados propagados**: borrar una fila local no la borra en el servidor; el borrado se hace con «Borrar mis datos del servidor» o «Borrar mi cuenta».
- **Pendiente**: pruebas con un proyecto real de Supabase (hasta ahora el servidor se simula en memoria), edad mínima y consentimiento de la política de privacidad, Pro y correo propio antes de abrir al público.
