# 13 · Pruebas y criterios de aceptación

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Los siguientes recorridos convierten los refuerzos de visibilidad en pruebas futuras. El apartado 55 contiene el catálogo completo de controles de calidad.

**En este documento**

- [55 · Pruebas y aceptación](#s55)

**Consultar también** · [20 Evaluación de respuestas](03-LEARNING.md#s20) · [24 Proveedores y compatibilidad de voz](05-VOICE.md#s24) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [38 Tienda e inventario](08-STORE.md#s38) · [49 Pantallas y flujo de lección](02-DESIGN.md#s49) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51)

<a id="recorridos"></a>

## Recorridos de aceptación para la futura PWA

**Estado de estos casos** · Propuestos para ejecutar cuando exista una versión funcional. Cada prueba debe conservar el resultado observado, el entorno y el enlace a la evidencia.

| Caso | Recorrido y comprobación | Apartados |
| --- | --- | --- |
| V01 · Continuar | Completar un nodo y reabrir la ruta. Se conserva el avance, el águila explica el resultado y se distingue la próxima actividad con el sonido desactivado. | 07, 08, 18, 49 |
| V02 · Premio único | Ganar XP, monedas o un cofre. Recargar durante la entrega y abrir en otra pestaña. Comparar el registro, el saldo y el inventario. Cada premio se acredita una vez. | 29, 30, 33, 34, 52 |
| V03 · Día local | Cumplir la meta offline y repetirla el mismo día. Cruzar medianoche, probar horario de verano, cambiar de zona horaria y reabrir. Revisar fecha, historial, racha y récord según la regla local. | 31, 51 |
| V04 · Protección | Comparar una fecha sin actividad con y sin protector conforme a la regla configurada. Abrir el día desde Perfil y la barra superior. Conciliar la marca del calendario con las existencias. | 31, 33, 38 |
| V05 · Medalla | Revisar una misión y una medalla antes y después de cumplir su condición. Validar progreso, fecha, premio y consistencia entre Misiones y Perfil tras reiniciar. | 35, 36, 44 |
| V06 · Compra | Cancelar una vista previa, intentar comprar sin saldo y confirmar dos veces una operación válida. Verificar que solo la compra válida descuenta el precio una vez y entrega el objeto. | 33, 37, 38 |
| V07 · Avatar | Equipar, guardar y volver a entrar sin conexión. Comprobar las capas en Perfil. Desequipar y verificar que la propiedad continúa en Inventario. | 37, 38, 51 |
| V08 · Práctica | Denegar el micrófono, cambiar a texto y repasar un error. La aplicación ofrece práctica sin penalización y mantiene la nota y el historial de la evaluación anterior. | 21, 24, 32, 43 |
| V09 · Accesibilidad | Recorrer las cinco secciones con teclado y lector de pantalla, texto ampliado y movimiento reducido. Revisar ambos temas y los cinco idiomas. Los estados se entienden sin depender del color. | 10, 18, 48, 49, 50 |

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s55"></a>

<!-- USS BEGIN S55 -->
# 55. PRUEBAS, CONTROL DE CALIDAD Y CRITERIOS DE ACEPTACIÓN

Implementa pruebas unitarias, de integración y end-to-end.

Valida:

- Importación del banco educativo.
- Identificadores.
- Respuestas múltiples.
- Conceptos distintos.
- Preguntas dependientes del estado.
- Datos gubernamentales.
- Traducciones.
- Evaluación de texto.
- Falsos positivos.
- Falsos negativos.
- Reconocimiento de voz.
- Alineación de palabras.
- Pronunciación cuando exista proveedor compatible.
- Permisos.
- Síntesis de voz.
- XP.
- Niveles.
- Monedas.
- Compras.
- Inventario.
- Recompensas.
- Idempotencia.
- Vidas.
- Rachas.
- Misiones.
- Logros.
- Repetición espaciada.
- Aprendizaje adaptativo.
- Rotación de preguntas.
- Simulaciones.
- Estadísticas.
- Práctica sin penalización.
- Persistencia.
- Importación.
- Exportación.
- Migraciones.
- Funcionamiento offline.
- Actualización de contenido.
- Reportes.
- Exportación CSV.
- Confirmación de sincronización.
- Prevención de duplicados.
- Accesibilidad.
- Diseño responsive.

Escenarios especiales:

- Cerrar la aplicación durante una lección.
- Recargar durante una recompensa.
- Perder Internet.
- Recuperar Internet.
- Denegar el micrófono.
- Interrumpir una grabación.
- Interrumpir audio.
- Cambiar idioma.
- Cambiar estado.
- Cambiar de zona horaria.
- Atravesar medianoche.
- Instalar la PWA.
- Actualizarla.
- Utilizar varias pestañas.
- Importar un respaldo inválido.
- Utilizar un navegador incompatible.
- Intentar sincronizar un reporte duplicado.
- Recibir una respuesta opaca del endpoint.
- Estudiar con información gubernamental desactualizada.
- Recibir una actualización durante una sesión.

No consideres una función terminada solamente porque su interfaz existe.

Clasifica cada funcionalidad como:

- Implementada y probada.
- Implementada parcialmente.
- Demostración.
- Pendiente.
- Requiere servicio externo.
- Requiere validación de contenido.

Mantén una matriz de trazabilidad que relacione cada requisito de esta especificación con:

- Módulo.
- Archivo.
- Estado.
- Prueba.
- Dependencia.
- Limitación.

Antes de declarar completa una fase:

- Ejecuta las pruebas.
- Ejecuta el análisis estático.
- Verifica los tipos.
- Genera una compilación.
- Corrige errores.
- Revisa la documentación.

No reportes resultados de pruebas que no se hayan ejecutado realmente.

---

<!-- USS END S55 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
