# Privacidad, almacenamiento y respaldos

## Qué se guarda y dónde

Todo el progreso vive **en el dispositivo**, en IndexedDB (base `uss-user`, esquema v6, Dexie). No hay cuentas ni servidor propio. Tablas de usuario (`USER_TABLES` en `src/database/db.ts`): perfiles, preferencias, ubicación (estado elegido), progreso y intentos de lecciones y ejercicios, días de estudio, ajustes (incluye recordatorios), libros de XP, monedas e inventario, protectores de racha, cofres, misiones, logros, vocabulario, estadísticas por pregunta, simulaciones, práctica y reportes.

La caché del service worker (Workbox) guarda solo los archivos de la app, no datos personales. La app pide almacenamiento persistente al navegador (`navigator.storage.persist`) para que no lo borre por falta de espacio; el navegador puede negarlo.

## Lo que NO se guarda

- **Audio:** no se graba ni se guarda por defecto. Los reportes nunca adjuntan audio.
- Transcripciones de voz: se usan en el momento para evaluar; los resultados de voz se guardan separados de la evidencia académica. Una transcripción solo se guarda si la persona la incluye en un reporte.
- Datos de pago: no existen (las monedas son virtuales y no se compran).
- No hay analítica ni rastreadores.

## Qué sale del dispositivo, y solo si la persona lo decide

| Acción | Qué sale | Cómo |
| --- | --- | --- |
| Respaldo | Un archivo JSON con sus datos | Ajustes → «Exportar copia»; lo guarda la persona |
| Reporte de problema | Categoría, pregunta, respuesta de la persona, transcripción de voz si la hubo (solo texto), comentario, idioma, versión de app y contenido, y solo «modo de pantalla y conexión» como dato técnico (sin identificadores del dispositivo) | Solo si la versión compilada tiene `VITE_REPORTS_ENDPOINT`; si no, queda local o se exporta en CSV |
| Reconocimiento de voz | Lo gestiona el navegador | La voz la procesa el servicio de voz del navegador; la app lo avisa («La app no graba ni guarda audio») y ofrece alternativa sin micrófono |
| Recordatorios | Nada | Locales; sin Web Push (llega en F7) |

La política CSP (`vite.config.ts`) limita las conexiones; solo se abre `script.google.com` si hay endpoint de reportes. Los reportes se envían en texto con comprobación de acuse (mismo `id` y SHA-256 del cuerpo); sin acuse verificado no se marcan «confirmados».

## Respaldos (S53)

- **Exportar:** Ajustes → «Exportar copia» genera `uncle-sam-says-backup` en JSON con versión de app y de esquema (`src/services/backup.ts`).
- **Importar:** valida con Zod antes de escribir; admite copias de esquemas anteriores (campos nuevos con valores por defecto). Si el archivo no es válido, no cambia nada.
- **Borrar todo:** Ajustes → «Borrar todos mis datos» vacía todas las tablas de usuario.
- Un respaldo contiene datos personales de estudio: guardarlo como cualquier documento personal. No contiene audio ni credenciales.
- Recomendación: exportar antes de cambiar de teléfono o de borrar datos del navegador; borrar los datos del sitio elimina también la base local.

## Datos de menores y datos sensibles

La app no pide nombre real, correo ni documento de inmigración. Si se añade cualquier campo de ese tipo en el futuro, necesita actualizar este documento y revisión del propietario antes.
