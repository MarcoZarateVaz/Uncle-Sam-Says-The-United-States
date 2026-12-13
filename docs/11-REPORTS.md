# 11 · Estadísticas, reportes y notificaciones

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Separa la evolución del estudiante, los problemas que reporta y los avisos que recibe. Un reporte pendiente se conserva hasta poder confirmar la recepción.

**En este documento**

- [44 · Estadísticas y progreso](#s44)
- [45 · Reportes, CSV y Google Sheets](#s45)
- [46 · Notificaciones](#s46)

**Consultar también** · [28 Dominio y preparación](09-ADAPTIVE.md#s28) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [43 Repaso individual sin penalización](03-LEARNING.md#s43) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51) · [53 IA, seguridad y privacidad](12-SECURITY.md#s53)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s44"></a>

<!-- USS BEGIN S44 -->
# 44. ESTADÍSTICAS Y DASHBOARD DE PROGRESO

Desarrolla un dashboard completo.

Incluye:

- Tiempo total de estudio.
- Tiempo diario.
- Lecciones completadas.
- XP acumulado.
- Nivel.
- Racha.
- Récord personal.
- Preguntas respondidas.
- Aciertos.
- Errores.
- Precisión.
- Preguntas dominadas.
- Palabras aprendidas.
- Palabras dominadas.
- Ejercicios de voz.
- Conversaciones.
- Simulaciones.
- Objetivos.
- Misiones.
- Logros.
- Evolución del dominio.
- Readiness Score.

Incluye análisis por:

- Categoría.
- Sección.
- Unidad.
- Pregunta.
- Habilidad.
- Tipo de ejercicio.
- Nivel de dificultad.

Identifica:

- Categorías fuertes.
- Categorías débiles.
- Unidad menos dominada.
- Errores recurrentes.
- Preguntas pendientes.
- Habilidades que requieren práctica.

Filtros:

- Últimos 7 días.
- Últimos 30 días.
- Últimos 90 días.
- Último año.
- Historial completo.

Utiliza gráficas accesibles y datos reales.

No muestres estadísticas ficticias como información del usuario.

Cuando no existan datos suficientes, presenta estados vacíos explicativos.

---

<!-- USS END S44 -->

<a id="s45"></a>

<!-- USS BEGIN S45 -->
# 45. SISTEMA DE REPORTES Y RETROALIMENTACIÓN

Rescata y mejora integralmente el sistema de reportes de la PWA anterior.

Implementa dos tipos principales:

### Reportes generales

Categorías:

- La aplicación no carga.
- No guarda el progreso.
- Error visual.
- Problema de instalación.
- La aplicación se congela.
- Problema de audio.
- Problema de micrófono.
- Problema de traducción.
- Problema de animación.
- Problema de recompensas.
- Otro.

### Reportes de ejercicios

Permite reportar cualquier ejercicio después de responderlo.

Categorías:

- Mi respuesta era correcta.
- La pregunta es incorrecta.
- La respuesta oficial es incorrecta.
- La traducción es incorrecta.
- La explicación es incorrecta.
- La información está desactualizada.
- El reconocimiento de voz falló.
- La pronunciación fue evaluada incorrectamente.
- El audio no corresponde.
- Otro.

Cada reporte podrá registrar, cuando corresponda:

- ID único.
- Tipo.
- Categoría.
- ID del ejercicio.
- ID de pregunta.
- Versión del examen.
- Versión del contenido.
- Versión de la aplicación.
- Pregunta.
- Respuesta del usuario.
- Transcripción.
- Respuestas aceptadas.
- Resultado de evaluación.
- Idioma.
- Fecha.
- Información técnica mínima.
- Comentario.
- Estado de sincronización.

Solicita confirmación antes de enviar.

Permite revisar el contenido del reporte.

No adjuntes grabaciones de audio por defecto.

Evita enviar información personal innecesaria.

### Acceso a reportes

Incluye:

- Botón dentro de los resultados.
- Acceso desde configuración.
- Acceso general de ayuda.
- Opción de activación mediante movimiento del dispositivo, cuando sea compatible, autorizada y configurable.

El gesto de agitar el dispositivo no debe ser obligatorio.

### Almacenamiento local

Guarda reportes en IndexedDB.

Estados:

- Borrador.
- Pendiente.
- Enviando.
- Confirmado.
- Fallido.
- Reintento programado.

### Exportación CSV

Permite exportar reportes.

Incluye:

- Formato compatible con Excel.
- Formato compatible con Google Sheets.
- Codificación UTF-8.
- Escapado correcto.
- Protección contra inyección de fórmulas CSV.
- Filtros por fecha, categoría y estado.

### Integración con Google Sheets

Implementa un adaptador opcional para Google Apps Script.

El objetivo será:

- Recibir reportes.
- Registrar filas.
- Identificar duplicados.
- Confirmar recepción.
- Enviar notificaciones por correo al administrador.
- Conservar reportes pendientes.
- Reenviar cuando exista conexión.

Implementa:

- Identificadores únicos.
- Idempotencia.
- Validación de datos.
- Control de tamaño.
- Manejo de errores.
- Reintentos progresivos.
- Protección contra abuso.
- Registro de resultados.
- Configuración del endpoint.

No marques un reporte como sincronizado únicamente porque una petición HTTP fue iniciada.

No utilices una respuesta opaca como prueba de recepción.

Si Google Apps Script no permite confirmar correctamente la recepción desde el frontend por sus restricciones de CORS, diseña una alternativa verificable, utiliza un intermediario autorizado o conserva el reporte como pendiente.

Incluye documentación completa para configurar Google Sheets y Google Apps Script.

No publiques credenciales privadas.

La aplicación debe funcionar correctamente aunque el propietario decida no configurar esta integración.

---

<!-- USS END S45 -->

<a id="s46"></a>

<!-- USS BEGIN S46 -->
# 46. SISTEMA DE NOTIFICACIONES

Implementa recordatorios configurables para:

- Estudio diario.
- Racha pendiente.
- Repasos programados.
- Misiones disponibles.
- Nuevas unidades.
- Objetivos semanales.
- Fecha próxima de entrevista.
- Recomendaciones.
- Logros.
- Recompensas pendientes.

Permite configurar:

- Horario.
- Frecuencia.
- Categorías.
- Sonidos.
- Desactivación temporal.
- Desactivación completa.

Solicita permisos de notificaciones únicamente cuando el usuario comprenda su finalidad.

No prometas notificaciones programadas confiables con una PWA cerrada si la plataforma no lo permite.

Para la primera versión, utiliza mecanismos locales compatibles.

Prepara una arquitectura para Web Push y backend futuro.

Separa las notificaciones educativas del correo administrativo de reportes.

---

<!-- USS END S46 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
