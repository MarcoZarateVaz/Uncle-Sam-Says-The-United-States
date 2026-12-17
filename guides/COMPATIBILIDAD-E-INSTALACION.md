# Compatibilidad e instalación: lista de comprobación en dispositivos reales

La CI prueba Chromium emulado. Esta lista **debe completarse a mano** en dispositivos reales (S24-R02, S05, S50). Mientras estén sin marcar, la compatibilidad **no está probada**. Anotar fecha, dispositivo, versión de sistema y navegador, y resultado.

## Matriz de dispositivos

| Dispositivo | Sistema | Navegador | Fecha | Quién | Resultado |
| --- | --- | --- | --- | --- | --- |
| (Android gama media) | | Chrome | | | ☐ |
| (iPhone) | iOS | Safari | | | ☐ |
| (iPad) | iPadOS | Safari | | | ☐ |
| (Windows/Mac) | | Chrome o Edge | | | ☐ |
| (Windows/Mac) | | Firefox | | | ☐ |

## Pasos por dispositivo

**Instalación**
1. ☐ Abrir la URL publicada; la página carga y el aviso de demostración se ve.
2. ☐ Instalar (Android/escritorio: «Instalar»; iOS: Compartir → «Añadir a pantalla de inicio»). El icono y el nombre son correctos.
3. ☐ Abrir desde el icono: modo independiente, sin barra del navegador.

**Sin conexión**
4. ☐ Con conexión, completar el inicio y una lección. Activar modo avión y reabrir: la ruta carga y la lección funciona.
5. ☐ Con conexión de nuevo, el aviso de «sin conexión» desaparece.

**Datos**
6. ☐ Exportar copia, borrar todos los datos, importar la copia: el progreso vuelve.
7. ☐ Ajustes indica si el almacenamiento es persistente; anotar el mensaje.

**Voz**
8. ☐ Diagnóstico de voz en Ajustes: anotar capacidades detectadas (reconocimiento, voces, permiso).
9. ☐ Denegar el micrófono: la lección continúa con alternativa escrita.
10. ☐ Conceder el micrófono: repetir una frase; el resultado aparece como precisión de transcripción.

**Accesibilidad**
11. ☐ Con lector de pantalla (TalkBack, VoiceOver o NVDA): recorrer onboarding, una lección y Ajustes; anotar elementos sin nombre.
12. ☐ Tamaño de texto al 200 % y modo de movimiento reducido: sin pérdida de contenido.
13. ☐ Navegación solo con teclado en escritorio.

**Recordatorios**
14. ☐ Activar un recordatorio: aparece el aviso en la app; si se concede el permiso, la notificación del sistema aparece con la app abierta.

**Actualización**
15. ☐ Tras publicar una versión nueva, aparece el aviso de actualización fuera de una lección y no interrumpe una en curso.

## Cómo registrar el resultado

Copiar la tabla rellena en `PROGRESS.md` (sesión correspondiente) y actualizar S24-R02 en `scripts/spec-graph/status.tsv` solo cuando la matriz esté completa. Los fallos van como incidencias con pasos, dispositivo y captura.
