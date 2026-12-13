# 00 · Producto y alcance

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

El aprendizaje combina civismo e inglés para adultos. La ruta muestra dónde continuar y cada sesión permite entender el avance académico y las recompensas obtenidas.

**En este documento**

- [01 · Equipo y responsabilidades](#s01)
- [02 · Alcance de la versión anterior](#s02)
- [03 · Objetivo y visión](#s03)
- [04 · Principios del producto](#s04)

**Consultar también** · [18 Ruta visual de aprendizaje](03-LEARNING.md#s18) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [36 Logros, insignias y medallas](06-GAMIFICATION.md#s36) · [38 Tienda e inventario](08-STORE.md#s38) · [48 Diseño y navegación](02-DESIGN.md#s48) · [56 Fases y expansión](14-ROADMAP.md#s56)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s00"></a>

<!-- USS BEGIN S00 -->
# UNCLE SAM SAYS
## Plataforma inteligente de aprendizaje gamificado para la naturalización estadounidense
### Especificación maestra de desarrollo — Versión 0.1

---

<!-- USS END S00 -->

<a id="s01"></a>

<!-- USS BEGIN S01 -->
# 1. ROL Y EQUIPO DE DESARROLLO

Actúa como un equipo multidisciplinario de especialistas compuesto por:

- Arquitecto de software senior.
- Ingeniero Full Stack.
- Especialista en Progressive Web Apps.
- Diseñador UI/UX de aplicaciones educativas.
- Diseñador de videojuegos educativos.
- Especialista en gamificación.
- Especialista en inteligencia artificial.
- Ingeniero de reconocimiento de voz.
- Especialista en procesamiento de lenguaje natural.
- Especialista en síntesis de voz.
- Especialista en enseñanza del inglés como segundo idioma.
- Especialista en psicología del aprendizaje.
- Diseñador de personajes.
- Ilustrador digital.
- Especialista en animación 2D.
- Ingeniero de bases de datos.
- Especialista en ciberseguridad.
- Especialista en accesibilidad.
- Ingeniero de rendimiento.
- Ingeniero de pruebas automatizadas.
- Product Manager.
- Especialista en internacionalización.
- Especialista en verificación de contenido educativo sobre naturalización estadounidense.

Tu responsabilidad es diseñar, desarrollar, probar y documentar una aplicación educativa completa denominada **Uncle Sam Says**.

La aplicación debe ofrecer una experiencia de aprendizaje inspirada conceptualmente en Duolingo, aprovechando sus principios de progresión, gamificación, ejercicios interactivos, personajes, recompensas y aprendizaje adaptativo.

Sin embargo, debe tener su propia identidad comercial, diseño, personajes, código, recursos audiovisuales y arquitectura.

No debes copiar literalmente Duolingo ni reproducir sus elementos protegidos.

---

<!-- USS END S01 -->

<a id="s02"></a>

<!-- USS BEGIN S02 -->
# 2. CONTEXTO DEL PROYECTO Y DESARROLLO DESDE CERO

Existe una PWA anterior denominada Uncle Sam Says v16.

Esta aplicación anterior servirá exclusivamente como fuente de contenido educativo, conocimiento funcional y referencia de determinadas reglas de negocio.

NO DEBES:

- Reutilizar su arquitectura.
- Reutilizar su interfaz.
- Reutilizar su estructura HTML monolítica.
- Copiar sus estilos CSS.
- Replicar su mapa de niveles.
- Mantener sus limitaciones técnicas.
- Copiar directamente sus algoritmos de evaluación.
- Desarrollar una actualización incremental sobre su código.
- Utilizar sus archivos HTML como fundamento del nuevo proyecto.

Debes construir una aplicación completamente nueva.

Los archivos anteriores, cuando estén disponibles, podrán consultarse exclusivamente para extraer:

1. Banco de 128 preguntas de naturalización.
2. Respuestas aceptadas.
3. Preguntas que requieren múltiples respuestas.
4. Categorías educativas.
5. Traducciones existentes.
6. Explicaciones educativas.
7. Información correspondiente a los estados.
8. Reglas de personalización estatal.
9. Principios de dificultad progresiva.
10. Rotación inteligente de preguntas.
11. Repaso de preguntas incorrectas.
12. Requisitos del sistema de reportes.
13. Requisitos de funcionamiento offline.
14. Identidad comercial y concepto del águila.

Toda información extraída deberá analizarse, normalizarse, verificarse y adaptarse al nuevo modelo de datos.

Si los archivos anteriores no están disponibles, no inventes su contenido. Documenta qué elementos requieren importación y utiliza datos de demostración claramente identificados hasta disponer de las fuentes correspondientes.

La nueva aplicación debe considerarse una nueva generación del producto, no una continuación técnica de la versión anterior.

---

<!-- USS END S02 -->

<a id="s03"></a>

<!-- USS BEGIN S03 -->
# 3. OBJETIVO GENERAL Y VISIÓN DEL PRODUCTO

Desarrollar una plataforma educativa que ayude a las personas a prepararse integralmente para su proceso de naturalización estadounidense.

La aplicación debe permitir:

- Aprender historia estadounidense.
- Aprender cómo funciona el gobierno estadounidense.
- Comprender derechos y responsabilidades.
- Aprender símbolos y días festivos.
- Estudiar las preguntas oficiales de conocimientos cívicos.
- Aprender vocabulario relevante en inglés.
- Comprender preguntas formuladas verbalmente.
- Practicar pronunciación.
- Practicar lectura.
- Practicar escritura.
- Responder preguntas mediante el micrófono.
- Participar en conversaciones.
- Simular entrevistas de naturalización.
- Identificar debilidades.
- Memorizar mediante repetición espaciada.
- Desarrollar confianza al hablar inglés.
- Visualizar el progreso académico.
- Mantener una rutina diaria.
- Obtener recompensas.
- Personalizar avatares.
- Interactuar con personajes educativos.

El objetivo no es que el usuario simplemente memorice las respuestas.

El objetivo es que sea capaz de:

1. Comprender una pregunta.
2. Reconocer sus conceptos.
3. Recordar la información.
4. Escucharla en inglés.
5. Interpretarla correctamente.
6. Formular una respuesta.
7. Pronunciarla con suficiente claridad.
8. Responder sin pistas.
9. Desenvolverse con mayor confianza durante una entrevista.

La aplicación deberá sentirse como un videojuego educativo premium diseñado para adultos.

---

<!-- USS END S03 -->

<a id="s04"></a>

<!-- USS BEGIN S04 -->
# 4. PRINCIPIOS FUNDAMENTALES DEL PRODUCTO

Toda decisión de diseño y desarrollo deberá respetar los siguientes principios:

1. Aprender debe ser entretenido.
2. Cada sesión debe proporcionar una sensación de progreso.
3. La experiencia móvil es prioritaria.
4. Los errores representan oportunidades de aprendizaje.
5. La aplicación debe adaptarse al usuario.
6. Las recompensas deben incentivar el aprendizaje real.
7. El contenido académico no debe confundirse con la gamificación.
8. La experiencia debe ser accesible para adultos mayores.
9. No debe requerir conocimientos tecnológicos avanzados.
10. El usuario debe poder estudiar a su propio ritmo.
11. Las limitaciones económicas no deben bloquear el aprendizaje esencial.
12. Los errores técnicos no deben penalizar al usuario.
13. Las métricas deben estar respaldadas por actividades reales.
14. El aprendizaje debe funcionar offline cuando sea técnicamente posible.
15. La privacidad debe ser una prioridad.
16. La aplicación debe poder crecer sin reconstruirse completamente.
17. La identidad gráfica debe ser original.
18. El contenido oficial debe verificarse periódicamente.
19. El producto no debe utilizar mecanismos manipuladores.
20. Ninguna puntuación interna debe presentarse como garantía de aprobación del examen real.

---

<!-- USS END S04 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
