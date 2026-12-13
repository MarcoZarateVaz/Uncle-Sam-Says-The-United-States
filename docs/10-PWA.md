# 10 · Instalación, uso sin conexión y persistencia

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Contrasta lo disponible tras descargar los recursos, lo que debe persistir tras cerrar y lo que necesita conectividad. Incluye recuperación de sesiones y actualizaciones.

**En este documento**

- [51 · Instalación, uso offline y persistencia](#s51)

**Consultar también** · [14 Información gubernamental](04-CITIZENSHIP.md#s14) · [24 Proveedores y compatibilidad de voz](05-VOICE.md#s24) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [38 Tienda e inventario](08-STORE.md#s38) · [45 Reportes, CSV y Google Sheets](11-REPORTS.md#s45) · [52 Modelo de datos](01-ARCHITECTURE.md#s52)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s51"></a>

<!-- USS BEGIN S51 -->
# 51. PWA, FUNCIONAMIENTO OFFLINE Y PERSISTENCIA

La aplicación deberá funcionar como una Progressive Web App real.

Incluye:

- Manifest.
- Service Worker.
- Iconos.
- Iconos adaptativos.
- Splash screen compatible.
- Instalación.
- Caché.
- Detección de conectividad.
- Actualizaciones.
- Recuperación de sesiones.
- Persistencia local.
- Compatibilidad móvil y de escritorio.

Incluye un botón explícito para instalar la aplicación.

Cuando la instalación directa no esté disponible, presenta instrucciones apropiadas al navegador.

### Funcionamiento offline

Deberán funcionar localmente, después de descargar los recursos necesarios:

- Ruta educativa.
- Preguntas.
- Respuestas.
- Explicaciones.
- Traducciones.
- Ejercicios sin dependencia remota.
- XP.
- Niveles.
- Monedas.
- Vidas.
- Rachas.
- Misiones.
- Logros.
- Avatares.
- Inventario.
- Repasos.
- Estadísticas.
- Progreso.
- Reportes pendientes.

Las funciones de voz que dependan de Internet deberán indicarlo claramente.

Ofrece alternativas offline.

### Service Worker

Diseña una estrategia nueva.

Contempla:

- Versionado de caché.
- Actualización segura.
- Recursos esenciales.
- Recursos opcionales.
- Archivos multimedia.
- Validación de respuestas.
- Eliminación de cachés propias obsoletas.
- Compatibilidad con subdirectorios.
- Fallbacks adecuados.

No devuelvas HTML como respuesta genérica a solicitudes fallidas de recursos JSON, imágenes u otros archivos.

Evita actualizar la aplicación durante una lección de forma que se pierda el progreso.

### Persistencia

Utiliza IndexedDB como almacenamiento principal.

Guarda:

- Perfil.
- Avatar.
- Configuración.
- Progreso.
- Lecciones.
- Historial.
- XP.
- Monedas.
- Rachas.
- Misiones.
- Logros.
- Inventario.
- Errores.
- Vocabulario.
- Evaluaciones.
- Repasos.
- Reportes.
- Contenido descargado.
- Versiones.

Utiliza localStorage únicamente para preferencias pequeñas cuando esté justificado.

Implementa:

- Guardado automático.
- Exportación.
- Importación.
- Respaldos.
- Validación de archivos.
- Migraciones.
- Recuperación.
- Eliminación de datos.
- Restablecimiento.

Advierte que borrar los datos del navegador puede eliminar el progreso local.

El registro de cuentas no será obligatorio inicialmente.

Prepara sincronización futura.

No migres automáticamente el progreso de la PWA anterior salvo que se autorice y exista una estrategia de compatibilidad verificable.

---

<!-- USS END S51 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
