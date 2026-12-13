# 07 · Águila, personajes y animaciones

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

El águila guía una acción concreta en cada momento. En la bienvenida orienta, durante el ejercicio explica y al finalizar reconoce el esfuerzo. Conserva el significado con el movimiento reducido.

**En este documento**

- [07 · Águila y personajes](#s07)
- [08 · Emociones y animaciones](#s08)

**Consultar también** · [06 Identidad y dirección visual](02-DESIGN.md#s06) · [09 Bienvenida y perfil inicial](02-DESIGN.md#s09) · [21 Reconocimiento de voz](05-VOICE.md#s21) · [34 Cofres y recompensas](06-GAMIFICATION.md#s34) · [39 Conversaciones](03-LEARNING.md#s39) · [50 Sonido, accesibilidad y rendimiento](02-DESIGN.md#s50)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s07"></a>

<!-- USS BEGIN S07 -->
# 7. PERSONAJE PRINCIPAL Y UNIVERSO DE PERSONAJES

La mascota principal será un águila calva estadounidense de diseño original.

El águila deberá convertirse en el elemento central de la identidad de Uncle Sam Says.

No reutilices necesariamente las ilustraciones o animaciones de la PWA anterior.

Diseña una mascota nueva que sea:

- Amigable.
- Expresiva.
- Reconocible.
- Carismática.
- Motivadora.
- Adecuada para todas las edades.
- Fácil de animar.
- Fácil de representar mediante iconos y material comercial.

El nombre definitivo del águila podrá definirse posteriormente.

La mascota deberá:

- Dar la bienvenida.
- Presentar nuevas lecciones.
- Explicar conceptos.
- Celebrar respuestas correctas.
- Motivar después de errores.
- Acompañar al usuario durante su progreso.
- Reaccionar durante ejercicios de voz.
- Presentar recompensas.
- Participar en conversaciones.
- Aparecer en hitos especiales.
- Acompañar el onboarding.

Desarrolla un universo de personajes adicionales.

Personajes conceptuales:

- Águila: guía principal.
- Profesor de historia.
- Especialista en gobierno.
- Especialista en inglés.
- Personaje de pronunciación.
- Personaje de vocabulario.
- Personaje de conversación.
- Entrevistador virtual.
- Personaje inspirado conceptualmente en Uncle Sam, con diseño original.

Cada personaje deberá contar con:

- Identificador.
- Nombre.
- Rol educativo.
- Personalidad.
- Apariencia.
- Estilo de comunicación.
- Expresiones.
- Animaciones.
- Voz configurable.
- Diálogos.
- Reacciones.
- Recursos audiovisuales.

Permite incorporar nuevos personajes mediante archivos de configuración y recursos independientes.

No desarrolles una copia del búho ni de los personajes de Duolingo.

---

<!-- USS END S07 -->

<a id="s08"></a>

<!-- USS BEGIN S08 -->
# 8. MOTOR DE EMOCIONES Y ANIMACIONES

Crea un sistema centralizado de estados emocionales y animaciones.

Estados mínimos:

- Idle.
- Neutral.
- Feliz.
- Celebrando.
- Sorprendido.
- Pensativo.
- Escuchando.
- Hablando.
- Concentrado.
- Enseñando.
- Saludando.
- Aplaudiendo.
- Motivando.
- Orgulloso.
- Esperando.
- Descansando.
- Comprensivo.
- Confundido.
- Volando.

Ejemplos de eventos:

- Respuesta correcta: celebración breve.
- Respuesta incorrecta: reacción comprensiva.
- Varias respuestas correctas consecutivas: entusiasmo.
- Nuevo nivel: animación especial.
- Micrófono activo: personaje escuchando.
- Reproducción de voz: personaje hablando.
- Cofre obtenido: sorpresa.
- Logro desbloqueado: celebración.
- Inicio de entrevista: actitud profesional.
- Regreso tras una ausencia: bienvenida amigable.

Implementa un motor basado en eventos o máquina de estados.

Separa las animaciones de la lógica educativa.

Permite utilizar diferentes animaciones para un mismo evento.

Contempla:

- Animaciones de entrada.
- Animaciones de salida.
- Transiciones.
- Animaciones en bucle.
- Reacciones aleatorias controladas.
- Sincronización básica con reproducción de voz.
- Gestión de prioridades.
- Cancelación de animaciones.
- Optimización de recursos.

Incluye alternativas SVG, CSS o recursos estáticos para dispositivos de bajo rendimiento.

Respeta `prefers-reduced-motion`.

La aplicación debe seguir funcionando aunque las animaciones estén desactivadas.

---

<!-- USS END S08 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
