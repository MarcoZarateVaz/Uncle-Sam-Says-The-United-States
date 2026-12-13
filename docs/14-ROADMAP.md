# 14 · Fases, entregables y continuidad

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

La preparación de este paquete se limita a documentación. La instrucción de empezar a programar del apartado 57 corresponde a una futura sesión de desarrollo autorizada por el propietario.

**En este documento**

- [56 · Fases y expansión](#s56)
- [57 · Entregables y continuidad](#s57)

**Consultar también** · [02 Alcance de la versión anterior](00-PROJECT.md#s02) · [05 Arquitectura tecnológica](01-ARCHITECTURE.md#s05) · [48 Diseño y navegación](02-DESIGN.md#s48) · [52 Modelo de datos](01-ARCHITECTURE.md#s52) · [54 Estructura y configuración](01-ARCHITECTURE.md#s54) · [55 Pruebas y aceptación](13-TESTING.md#s55)

## Refuerzo de planificación · Visibilidad desde el diseño

En la fase 0, el mapa de navegación debe mostrar ya los cinco destinos y las entradas a Tienda, Inventario, Calendario y Medallas. Ubica la ruta en la fase 1, sus recompensas y rachas en la fase 2 y la compra y el equipamiento en la fase 4. Conserva la voz en la fase 3, el aprendizaje avanzado en la 5, la operación en la 6 y la expansión en la 7.

Mantén cada función pendiente hasta disponer de evidencia para clasificarla según el apartado 55. El [índice de trazabilidad](../TRACEABILITY.md) sirve de punto de partida para la futura matriz de implementación.

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s56"></a>

<!-- USS BEGIN S56 -->
# 56. FASES DE DESARROLLO Y ROADMAP COMERCIAL

Esta especificación representa la visión completa del producto.

La versión 0.1 deberá construir una base funcional sin pretender resolver superficialmente todos los módulos avanzados.

Organiza el desarrollo en fases.

## Fase 0 — Análisis y arquitectura

- Analizar requisitos.
- Inspeccionar los archivos anteriores, si están disponibles.
- Extraer únicamente el contenido autorizado.
- Identificar fuentes oficiales.
- Definir arquitectura.
- Definir modelo de datos.
- Definir sistema visual.
- Definir navegación.
- Crear matriz de requisitos.
- Establecer pruebas.
- Identificar dependencias y limitaciones.

## Fase 1 — Fundamentos de la versión 0.1

- Crear el nuevo proyecto.
- React y TypeScript.
- Sistema de diseño.
- Navegación.
- PWA.
- IndexedDB.
- Onboarding.
- Perfil local.
- Internacionalización.
- Banco inicial de preguntas verificadas.
- Personalización estatal.
- Ruta educativa.
- Motor de ejercicios.
- Evaluación.
- Guardado automático.
- Funcionamiento offline.

## Fase 2 — Gamificación

- XP.
- Niveles.
- Rachas.
- Vidas.
- Monedas.
- Recompensas.
- Cofres.
- Misiones.
- Logros.
- Transacciones.

## Fase 3 — Voz e interacción

- Síntesis de voz.
- Reconocimiento de voz.
- Seguimiento de palabras.
- Alineación.
- Comparación de respuestas.
- Vocabulario.
- Ejercicios auditivos.
- Ejercicios orales.
- Alternativas accesibles.

## Fase 4 — Personajes y personalización

- Águila.
- Personajes adicionales.
- Animaciones.
- Motor emocional.
- Avatares.
- Tienda.
- Inventario.
- Accesorios.
- Efectos.

## Fase 5 — Aprendizaje avanzado

- Motor adaptativo.
- Repetición espaciada.
- Dominio.
- Centro de práctica.
- Práctica individual.
- Conversaciones.
- Simulaciones.
- Rotación inteligente.
- Readiness Score.
- Estadísticas.

## Fase 6 — Operación y publicación

- Sistema de reportes.
- CSV.
- Integración opcional de Google Sheets.
- Confirmación de sincronización.
- Notificaciones compatibles.
- Actualización de información gubernamental.
- Pruebas de compatibilidad.
- Accesibilidad.
- Optimización.
- GitHub Actions.
- GitHub Pages.
- Documentación.
- Validación de instalación.

## Fase 7 — Expansión futura

- Backend.
- Autenticación.
- Sincronización multidispositivo.
- Inteligencia artificial avanzada.
- Evaluación fonética especializada.
- Tutor conversacional.
- Web Push.
- Clasificaciones reales.
- Ligas.
- Funciones sociales.
- CMS.
- Administración remota.
- Nuevos idiomas.
- Nuevos cursos.
- Aplicaciones nativas.
- Modelo comercial.
- Suscripciones, únicamente con autorización posterior.

Cada fase deberá producir una aplicación comprobable y utilizable.

No elimines funcionalidades de la visión del producto por encontrarse en una fase futura.

Identifícalas claramente en el roadmap.

### Expansión comercial

Diseña el motor educativo para reutilizarse en otros cursos.

Uncle Sam Says será el primer producto basado en esta arquitectura.

Contempla compatibilidad futura con:

- Android nativo.
- Kotlin.
- Jetpack Compose.
- iOS.
- Aplicaciones híbridas, si están justificadas.
- Backend.
- Bases de datos remotas.
- Autenticación.
- Perfiles múltiples.
- Suscripciones.
- Contenido adicional.

No implementes pagos reales ni monetización prematuramente.

---

<!-- USS END S56 -->

<a id="s57"></a>

<!-- USS BEGIN S57 -->
# 57. ENTREGABLES E INSTRUCCIÓN FINAL PARA EL AGENTE

Entrega:

- Código fuente completo.
- Aplicación PWA funcional.
- README.
- CHANGELOG.
- ROADMAP.
- Documentación de arquitectura.
- Modelo de datos.
- Matriz de requisitos.
- Guía de instalación.
- Guía de ejecución local.
- Guía de compilación.
- Guía de despliegue en GitHub Pages.
- Guía de actualización.
- Guía de importación de preguntas.
- Guía de incorporación de contenido.
- Guía de traducciones.
- Guía de actualización gubernamental.
- Guía de configuración de Google Sheets.
- Código de Google Apps Script, cuando se implemente.
- Guía de incorporación de personajes.
- Guía de incorporación de avatares.
- Guía de integración de proveedores de voz.
- Documentación de privacidad.
- Documentación de almacenamiento.
- Documentación de respaldos.
- Pruebas automatizadas.
- Informe de resultados de pruebas.
- Inventario de dependencias.
- Licencias y atribuciones.
- Matriz de funcionalidades.
- Registro de limitaciones.
- Registro de decisiones técnicas.
- Plan de expansión.

### Instrucciones de ejecución

Antes de comenzar a programar:

1. Analiza esta especificación completa.
2. Identifica todas las dependencias.
3. Examina el contenido anterior disponible.
4. Define la arquitectura.
5. Define el modelo de datos.
6. Define el sistema visual.
7. Define el motor educativo.
8. Define el motor de evaluación.
9. Define la gamificación.
10. Identifica las limitaciones reales de voz.
11. Establece la estrategia offline.
12. Define el sistema de reportes.
13. Establece las fases.
14. Crea la matriz de requisitos.
15. Documenta las decisiones iniciales.

Después, comienza la implementación efectiva de manera ordenada.

No te limites a presentar:

- Recomendaciones.
- Pseudocódigo.
- Mockups.
- Pantallas estáticas.
- Propuestas conceptuales.
- Descripciones de funcionalidades.

Construye funciones reales.

No utilices datos ficticios para aparentar que un sistema está operativo.

Los datos de demostración deberán identificarse claramente.

No elimines requisitos silenciosamente.

No simplifiques la arquitectura hasta impedir futuras ampliaciones.

No contrates servicios de pago sin autorización.

No publiques información privada.

No modifiques el proyecto anterior.

Trabaja sobre un nuevo proyecto independiente.

Utiliza Git para mantener un historial claro de cambios.

Cuando existan herramientas, skills o agentes especializados disponibles, podrás utilizarlos para mejorar arquitectura, diseño, pruebas y calidad, siempre que sean compatibles con el entorno y no introduzcan dependencias innecesarias.

No instales herramientas externas sin revisar su procedencia, permisos y finalidad.

### Instrucción específica para la primera sesión

Comienza por crear:

- PLAN.md.
- ARCHITECTURE.md.
- REQUIREMENTS_MATRIX.md.
- DATA_MODEL.md.
- DESIGN_SYSTEM.md.
- ROADMAP.md.
- CONTENT_SOURCES.md.

Utiliza estos documentos como referencia persistente del proyecto.

Después de preparar la base, comienza a implementar la primera fase funcional.

No te detengas únicamente después de generar documentación, salvo que exista un bloqueo técnico real.

Si una decisión no está definida:

- Adopta una opción razonable y reversible.
- Documenta la decisión.
- Evita comprometer innecesariamente el futuro del proyecto.

Si falta contenido oficial:

- Identifica la fuente faltante.
- No inventes información.
- Implementa el esquema correspondiente.
- Utiliza contenido de demostración identificado cuando resulte necesario.

Si una funcionalidad requiere infraestructura adicional:

- Implementa su interfaz.
- Documenta los requisitos.
- Proporciona una alternativa local cuando sea posible.
- No presentes la integración como completada.

### Objetivo final

Uncle Sam Says debe convertirse en una plataforma educativa premium que combine:

- Preparación para la ciudadanía estadounidense.
- Aprendizaje del inglés.
- Conocimientos cívicos.
- Reconocimiento de voz.
- Seguimiento de palabras.
- Aprendizaje adaptativo.
- Repetición espaciada.
- Entrevistas simuladas.
- Personajes originales.
- Gamificación.
- Personalización.
- Recompensas.
- Funcionamiento offline.
- Internacionalización.
- Arquitectura escalable.

El usuario debe sentir que está avanzando en una aventura educativa, mientras desarrolla los conocimientos y habilidades necesarios para afrontar con mayor confianza su proceso de naturalización.

El resultado deberá tener identidad propia, calidad técnica, potencial comercial y capacidad de crecimiento.

**Nombre del producto: Uncle Sam Says.**

**Versión inicial del nuevo proyecto: 0.1.**

**Desarrollo: completamente desde cero.**

**FIN DE LA ESPECIFICACIÓN MAESTRA.**
<!-- USS END S57 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
