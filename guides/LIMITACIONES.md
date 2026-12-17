# Registro de limitaciones

Estado real al cerrar la Fase 6 (en curso). «Pendiente» = no hecho; «parcial» = hecho con salvedad indicada. Cada línea se cierra solo con evidencia (`scripts/spec-graph/status.tsv`).

## Contenido y verdad del examen

| Limitación | Efecto | Cómo se cierra |
| --- | --- | --- |
| Traducciones zh, tl y vi son borradores automáticos sin revisar | Pueden contener errores; la app los marca | Revisión por hablantes (S10) |
| 50/20 y 55/15 contrastados con la hoja informativa de USCIS (17 dic 2026). El texto de N-648 **no** se pudo contrastar (uscis.gov rechazó el acceso desde el entorno) | N-648 es solo informativo y remite a las instrucciones oficiales | Comprobar a mano las instrucciones del N-648 y anotar fecha y edición |
| Los representantes de la Cámara no están investigados | Preguntas que dependen de ellos no se resuelven automáticamente | Actualización futura decidida por el propietario |
| Contenido de lecciones marcado `demo` | La app lo avisa; no es material de estudio completo | Sustituir por contenido verificado |
| Vigencia gubernamental: comprobación semanal avisa, pero la actualización es manual | Un cambio de cargo no se refleja hasta que alguien lo verifica | Procedimiento de `ACTUALIZAR-GOBIERNO.md` |

## Voz

| Limitación | Efecto |
| --- | --- |
| Web Speech depende del navegador y del sistema: sin soporte en algunos (p. ej. Firefox) y con envío a un servicio del navegador | Hay alternativa sin micrófono; la matriz real de dispositivos (S24-R02) **no está completada** |
| Solo se mide precisión de transcripción, no pronunciación | No hay puntuación fonética (S22-R06); necesita proveedor y backend autorizados |
| Sin grabación de audio | No se puede repasar la propia voz |

## Funciones

| Limitación | Estado |
| --- | --- |
| 15 de 25 formatos de ejercicio | parcial (S19-R02) |
| Recordatorios locales: solo mientras la app está viva o el navegador los entrega; sin Web Push | Web Push llega en F7. «Unidades nuevas» aún no se dispara |
| Reporte por gesto de agitar | Hecho, desactivado por defecto; requiere permiso de movimiento (iOS y Chrome reciente lo piden) y no existe en ordenadores. Probado con sacudidas simuladas, **no** con un móvil real (S45-R03) |
| Envío de reportes: receptor de Apps Script probado con dobles, **no contra un despliegue real** | Requiere que el propietario cree el script y la variable `REPORTS_ENDPOINT` |
| Pantalla «Actualizaciones» | «Próximamente» |
| Águila y personajes en SVG/CSS; nombres, moneda («Estrellas») y rangos provisionales | Pendiente de aprobación (ADR-015) |
| Un solo perfil por dispositivo; sin sincronización entre dispositivos | F7 |
| Sin cuentas, ligas ni funciones sociales | F7 |

## Calidad

| Limitación | Estado |
| --- | --- |
| Accesibilidad: axe WCAG 2.2 AA en 31 pantallas, texto grande y teclado (ver AUDITORIA-ACCESIBILIDAD.md); **sin auditoría con lector de pantalla real** | parcial (S50-R02) |
| Presupuesto de JS (170 KB gzip) comprobado en CI con `npm run budget`; hoy ~168 KB, con poco margen | cumplido en CI (S50-R04); sin presupuesto por pantalla ni medición en dispositivos reales |
| Pruebas en navegadores reales: solo Chromium (móvil y escritorio emulados) | Safari/iOS y Firefox sin probar |
| Algunas pruebas e2e son sensibles a carga (p. ej. `offline.spec.ts` V01, entrevista) | Vigilar; se corrigen por causa raíz, nunca se desactivan |

## Distribución

- Solo web (PWA). Android/iOS nativos y tiendas: F7.
- La instalación en iOS es manual (Compartir → «Añadir a pantalla de inicio»), sin evento de instalación del navegador.
- Los datos viven en el navegador: borrarlos sin respaldo los elimina (ver privacidad).
