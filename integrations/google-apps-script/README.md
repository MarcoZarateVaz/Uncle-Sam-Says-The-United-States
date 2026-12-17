# Receptor opcional de reportes (Google Sheets + Apps Script)

**Es opcional.** Sin esta integración la app funciona igual: los reportes se guardan en el dispositivo, se ven en `/reports` y se exportan en CSV. Esta guía no necesita contraseñas ni claves: **nunca** pegues credenciales en el código ni en el repositorio.

## Qué hace

1. La app envía cada reporte (JSON, `text/plain`) a tu aplicación web de Apps Script.
2. El script lo valida (tamaño ≤ 8 KB, campos y longitudes), evita duplicados por `id`, limita el ritmo (30 por minuto) y escribe una fila. Las celdas que empiezan por `=`, `+`, `-` o `@` se guardan como texto.
3. Responde `{ ok, id, hash, duplicate }`. `hash` es el SHA-256 del cuerpo recibido. **La app solo marca el reporte como «confirmado» si el `id` y el `hash` coinciden con los suyos.** Una respuesta opaca, un error o un resumen distinto dejan el reporte pendiente y se reintenta con esperas de 1 min, 5 min, 30 min, 2 h y 12 h.
4. Opcionalmente avisa por correo al administrador.

## Pasos

1. Crea una hoja de cálculo de Google (por ejemplo «Uncle Sam Says · reportes»).
2. En la hoja: **Extensiones → Apps Script**. Borra el contenido y pega [`Code.gs`](Code.gs). Guarda.
3. (Opcional) **Configuración del proyecto → Propiedades del script**: añade `ADMIN_EMAIL` con el correo que recibirá los avisos. Si el script no está enlazado a la hoja, añade `SHEET_ID` con el id de la hoja.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **yo**. Quién tiene acceso: **cualquier usuario** (la app no inicia sesión). Autoriza los permisos que pide (hoja de cálculo y, si usas correo, enviar correo).
5. Copia la URL que termina en `/exec`.
6. En GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**: nombre `REPORTS_ENDPOINT`, valor la URL `/exec`. (Es una variable, no un secreto: la URL no concede más acceso que enviar reportes.)
7. Vuelve a ejecutar el flujo de publicación. La app permitirá conexiones solo a `script.google.com` y `script.googleusercontent.com`, y solo si la variable existe.

## Comprobar que funciona

- Abre la URL `/exec` en el navegador: debe mostrar `{"ok":true,"service":"uss-reports"}`.
- En la app, guarda un reporte y abre **Reportes**: pasa de «pendiente» a «confirmado». Aparece una fila en la hoja.
- Reenviar el mismo reporte no duplica la fila.

## Cambiar el código

Si cambias `Code.gs`, crea una **nueva versión** de la implementación (Implementar → Administrar implementaciones → Editar → Versión nueva). La URL se mantiene.

## Privacidad y límites

- Se envían: categoría, ids, versiones, pregunta, tu respuesta o transcripción de texto, resultado, idioma, datos técnicos mínimos (modo de visualización y conexión) y tu comentario. **Nunca** audio, nombre, correo ni identificadores del dispositivo.
- Cualquiera con la URL puede enviar reportes: por eso hay validación, límite de tamaño y de ritmo. Si recibes abuso, crea una implementación nueva y cambia la variable.
- Las cuotas de Apps Script y de correo son las de tu cuenta de Google.
