# CHANGELOG

Formato basado en Keep a Changelog. Versiones del proyecto nuevo, desde cero (S57).

## [Sin publicar]

### Añadido · Fase 7, parte 1: cuentas opcionales y sincronización (apagadas hasta configurar Supabase)

- Pantalla «Cuenta» (Ajustes → Cuenta, solo visible con claves): entrar con Google o con enlace por correo, sincronizar, descargar los datos del servidor, borrar los datos del servidor, borrar la cuenta y salir. Resumen de privacidad en 5 idiomas (zh, tl y vi sin revisar).
- Sincronización por unión entre dispositivos (sin perder progreso ni repetir premios), cola por huellas, esquema local v7. Preferencias, reportes, audio y transcripciones nunca se suben.
- `supabase/migrations/0001_cuentas_y_sincronizacion.sql` (tabla con RLS, borrar datos y cuenta) y `guides/CUENTAS-SUPABASE.md` con los pasos del propietario. ADR-031.

### Añadido · reporte al agitar y auditoría de accesibilidad

- Agitar el móvil pregunta si quieres reportar un problema (Ajustes → casilla, desactivada por defecto; pide el permiso de movimiento cuando el navegador lo exige; nunca envía nada sin tu confirmación). Detector puro con pruebas.
- Auditoría de accesibilidad automática en CI (31 pantallas, texto muy grande y movimiento reducido a 320 px, foco por teclado) y `guides/AUDITORIA-ACCESIBILIDAD.md` con lo que no cubre.
- Contraste con USCIS: 50/20 y 55/15 confirmados con su hoja informativa oficial; N-648 sigue pendiente (uscis.gov no se pudo abrir).

### Cambiado · ajustes de uso pedidos por Joker

- Al responder, el mensaje de correcto/incorrecto muestra **todas** las respuestas aceptadas (con sus variantes y cuántas se piden), también cuando acertaste.
- Botón «Reportar» en la barra de la lección: se puede reportar un problema **antes** de contestar, con la pregunta y lo escrito hasta ese momento.
- Ruta de aprendizaje en el móvil: el zigzag ya no saca los nodos de la pantalla (probado a 320, 360 y 412 px).

### Añadido · Fase 6 (parte 5): guías y entregables

- Carpeta `guides/` con las guías del apartado 57: instalación, ejecución y compilación; despliegue en GitHub Pages y actualización; contenido, importación de preguntas y traducciones; personajes, avatares y proveedores de voz; privacidad, almacenamiento y respaldos; licencias y atribuciones; registro de limitaciones; plan de expansión; lista de comprobación de compatibilidad e instalación en dispositivos reales.
- Inventario de dependencias generado (`node scripts/guides/inventory.mjs`) con versiones y licencias.
- Presupuesto de JS inicial (170 KB gzip) comprobado en CI con `npm run budget`.

### Añadido · Fase 6 (parte 4): vigencia de datos gubernamentales

- Cada cargo muestra su fecha de verificación; si pasaron 45 días o cambió el mandato, la app avisa de que hay que reverificar. Comprobación semanal en Actions (`officials-freshness.yml`, solo lectura) y procedimiento manual en `scripts/content/ACTUALIZAR-GOBIERNO.md`. Sin scraping.

### Añadido · Fase 6 (parte 3): recordatorios

- `/settings/notifications`: 10 tipos de recordatorio (estudio, racha, repasos, misiones, unidades, objetivo semanal, entrevista, recomendaciones, logros, recompensas) con hora, frecuencia, categorías, sonido, pausa de 1 o 7 días y desactivación. Apagados por defecto.
- Aviso dentro de la app (al abrir, al volver y cada minuto) y, si la persona lo permite, notificación del sistema mientras la app siga activa. El permiso se pide solo tras explicar la finalidad; no se promete nada con la app cerrada.
- El service worker abre la app al tocar una notificación.


### Añadido · Fase 6 (parte 2): envío opcional con acuse verificable

- Receptor de Google Apps Script (`integrations/google-apps-script/Code.gs`) y guía de configuración sin credenciales.
- Envío en segundo plano con acuse verificable (mismo id y SHA-256 del cuerpo), reintentos progresivos y «Enviar pendientes». Solo si se configura `REPORTS_ENDPOINT`; la CSP se abre solo a Apps Script en ese caso.
- ADR-030.
- Corregido: el botón se desplazaba 1 px al pasar el puntero y, con el cursor en su borde, parpadeaba sin parar (causaba una prueba E2E intermitente). Ahora el hover solo aclara el color.

### Añadido · Fase 6 (parte 1): reportes y CSV

- Pantallas `/report`, `/report/exercise`, `/reports` y `/help`: 11 categorías generales y 10 de ejercicio; se revisa exactamente lo que se guarda antes de confirmar; sin audio.
- Reportes en IndexedDB (Dexie v6) con los seis estados. Sin una integración verificable, un reporte queda «pendiente» y nunca «confirmado».
- Exportación CSV UTF-8 con BOM, escapado, protección contra fórmulas y filtros por fecha, tipo y estado.
- Accesos desde la lección (retroalimentación), resultados y ajustes.

### Añadido · Fase 5 (parte 7): casos especiales y vocabulario

- Entrevista: selector 50/20 y 55/15 (sin lectura ni escritura, solo saludo y civismo) y explicación informativa de la excepción médica N-648. Aviso de que el civismo real se hace en tu idioma con intérprete.
- Vocabulario: cada palabra tiene su tarjeta FSRS (la misma que las preguntas); `nextReviewOn` se deriva de ella y el filtro «pendientes» sigue igual. Las palabras antiguas crean la tarjeta al practicarse, sin migración.

### Añadido · Fase 5 (parte 6): cierre

- Pistas en las lecciones («2 · G_____»: palabras e inicial) en ocho formatos. No restan XP, pero bajan el dominio y alimentan la recomendación de «demasiadas pistas».
- Práctica de escritura (`/practice/writing`): dictado de frases sencillas, sin vidas ni XP.
- Repetir en voz alta la frase del personaje en las conversaciones, con comparación palabra por palabra.

### Añadido · Fase 5 (parte 5): voz e historial

- Responder hablando en conversaciones y en la entrevista: lo oído pasa al cuadro de respuesta para revisarlo y enviarlo. Escribir sigue siempre disponible; sin permiso o sin micrófono se explica y no penaliza. No se guarda audio.
- Los resultados de la entrevista incluyen las respuestas habladas y la confianza media del reconocimiento (antes «sin datos»).
- Historial persistente de conversaciones y entrevistas (solo cifras, sin audio ni texto), incluido en la copia de seguridad. Esquema de datos v5 (`practiceRuns`).

### Añadido · Fase 5 (parte 4): simulador de entrevista

- Diez modos (guiada, principiantes, con pistas, escrita, solo audio, avanzada, aleatoria, adaptativa, realista y con tiempo configurable) con un entrevistador virtual original y un perfil ficticio.
- Solo el modo realista sigue el formato oficial de la versión elegida (número de preguntas y parada anticipada); el resto se etiqueta como entrenamiento y no cuenta para la preparación.
- Resultados con correctas, incorrectas, incompletas, omitidas, no evaluables, escucha, categoría, tiempo, áreas débiles y recomendaciones. Nunca afirman que se aprobará una entrevista real.

### Añadido · Fase 5 (parte 3): conversaciones

- Motor de árboles de diálogo (ramas, condiciones, respuestas aceptadas, recuperación tras dos fallos, historial y habilidades) y 8 escenarios originales con perfil ficticio.
- Pantalla `/practice/conversation`: escuchar (normal y lento), tocar o escribir la respuesta, traducción (español), explicación, resumen e historial. Sin vidas ni XP.

### Añadido · Fase 5 (parte 2): centro de práctica

- Centro de práctica en `/practice`: sugerencia diaria, duración de 2, 5, 10 o 15 minutos y 16 entradas agrupadas en preguntas, habilidades y progreso.
- Modos nuevos: preguntas pendientes, nunca practicadas, práctica rápida, aleatorias con semilla y por tema. Una sola ruta `/practice/:mode`.

### Cambiado

- Los textos de tienda, inventario, avatar, personajes, estadísticas y práctica van en `<idioma>.more.json` y se cargan con sus pantallas: el JS inicial baja de 169,9 a 167,2 KB.

### Añadido · Fase 5 (parte 1): aprendizaje adaptativo

- Cada respuesta de lección o simulacro alimenta estadísticas por pregunta y un planificador de repaso inspirado en FSRS.
- Pantalla `/stats`: preparación en 7 componentes (o «evidencia insuficiente»), colas, recomendaciones y dominio por categoría.
- Modos de práctica «Repaso inteligente», «Mis errores» y «Una pregunta», disponibles sin conexión.
- Esquema de datos v4 (`questionStats`, `simulations`) incluido en la copia de seguridad.

### Añadido · Fase 4: personajes y personalización

- Águila SVG con 19 emociones y motor de eventos con prioridades, bucles y variantes con semilla; reacciona en lecciones, resultados, premios, cofres, nivel y micrófono, y se detiene con movimiento reducido.
- Reparto de 9 personajes por configuración (`characters.data.json`); solo el águila tiene dibujo.
- Avatar por capas SVG (15 capas, 6 tonos de piel, tocados inclusivos), editor con vista previa, rotación, guardar, cancelar y restablecer.
- Tienda (8 categorías), inventario y compras con ledger idempotente: doble pulsación o reintento cobran una vez. Solo monedas virtuales.

### Añadido · Respuestas que cambian

- Al elegir su estado, la persona ve y practica capital, gobernador y senadores verificados; presidente, vicepresidente, Presidente de la Cámara y presidente del Tribunal Supremo se resuelven por fecha.
- Los cambios de mandato ya conocidos (enero de 2027 y 2029) se aplican solos en su fecha; lo no verificado queda sin calificar.

### Añadido · Bancos oficiales de USCIS

- Bancos oficiales 2008 (100 preguntas) y 2025 (128) con ID oficial, respuestas aceptadas, cuántas respuestas distintas se piden y marca 65/20, conectados a las lecciones y la práctica.
- Elección de la versión por fecha de presentación de la N-400 o a mano; sin dato no se asume ninguna y se ve el contenido de demostración, claramente marcado.
- Simulacro del examen con las reglas de cada versión (10 y 6, 20 y 12, o 65/20).
- Las respuestas que cambian con elecciones o nombramientos quedan pendientes y no se califican.

### Añadido · Fase 3 (voz y vocabulario)

- Escuchar preguntas y respuestas a velocidad normal o lenta, con elección de voz y velocidad.
- Ejercicios de escucha y habla en las lecciones; si el dispositivo no tiene voz o micrófono, se usan ejercicios escritos sin perder nada.
- Micrófono solo al pulsar, con estado visible, alternativa escrita y sin grabar audio; los fallos técnicos nunca cuentan como error.
- Comparación palabra a palabra (karaoke) con símbolo y texto además del color.
- Centro de práctica, diccionario personal con filtros y marcas, y diagnóstico de voz del dispositivo.

### Añadido · Fase 2 (gamificación)

- Ledger de premios idempotente: XP, monedas («Estrellas», nombre provisional), protectores y cofres se entregan una sola vez, también con recargas y varias pestañas.
- XP con bonificaciones y reglas contra el farmeo, 100 niveles con 10 rangos provisionales, rachas por día local con protectores e hitos, calendario de rachas accesible.
- Misiones diarias y semanales, colección de medallas progresivas, cofres con vista previa y animación omitible.
- Sonido y vibración opcionales; vidas preparadas detrás de una bandera desactivada.

### Añadido · Fase 1 (fundamentos)

- PWA instalable y sin conexión (Vite, React, TypeScript, Dexie, Workbox) para GitHub Pages.
- Onboarding (idioma, meta, examen, estado, perfil, avatar, diagnóstico opcional), ruta con 7 estados, lecciones con 6 formatos, resultados, perfil, Mi estado, configuración y gestión de datos.
- Interfaz en inglés, español, chino simplificado, tagalo y vietnamita (traducciones pendientes de revisión humana).
- Contenido de demostración claramente marcado; validación de contenido e idiomas; CI con pruebas unitarias, E2E y accesibilidad.

### Añadido · Fase 0 (documentación)

- Especificación maestra v0.1 importada sin cambios (57 apartados, huella verificada).
- Grafo de conocimiento de la especificación en `graphify-out/` y su generador en `scripts/spec-graph/`.
- ARCHITECTURE, DATA_MODEL, DESIGN_SYSTEM, REQUIREMENTS_MATRIX (245 requisitos), PLAN, ROADMAP, CONTENT_SOURCES, DECISIONS (16 ADR) y PROGRESS.

