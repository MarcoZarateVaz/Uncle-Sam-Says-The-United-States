# 09 · Vocabulario, repaso y dominio

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Vincula cada recomendación al historial de la habilidad. La rotación de preguntas cambia según el propósito del ejercicio o de la simulación.

**En este documento**

- [25 · Vocabulario personal](#s25)
- [26 · Aprendizaje adaptativo](#s26)
- [27 · Repetición espaciada](#s27)
- [28 · Dominio y preparación](#s28)
- [41 · Rotación de preguntas](#s41)

**Consultar también** · [17 Dificultad progresiva](03-LEARNING.md#s17) · [20 Evaluación de respuestas](03-LEARNING.md#s20) · [22 Seguimiento palabra a palabra](05-VOICE.md#s22) · [40 Entrevista de naturalización](03-LEARNING.md#s40) · [42 Centro de práctica](03-LEARNING.md#s42) · [44 Estadísticas y progreso](11-REPORTS.md#s44)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s25"></a>

<!-- USS BEGIN S25 -->
# 25. SISTEMA DE VOCABULARIO PERSONAL

Cada palabra, frase o expresión educativa deberá contar con un historial individual.

Registra:

- ID.
- Palabra.
- Idioma.
- Traducción.
- Significado.
- Categoría.
- Conceptos asociados.
- Ejemplos.
- Recursos de audio.
- Número de apariciones.
- Número de aciertos.
- Número de errores.
- Última práctica.
- Tiempo de respuesta.
- Resultados de comprensión auditiva.
- Resultados de escritura.
- Resultados de reconocimiento vocal.
- Nivel de dominio.
- Próxima fecha de repaso.
- Estado de favorito.

Clasifica el vocabulario en:

- Nuevo.
- En aprendizaje.
- Necesita práctica.
- Familiar.
- Competente.
- Dominado.

Crea un diccionario personal con:

- Buscador.
- Filtros.
- Categorías.
- Palabras favoritas.
- Palabras difíciles.
- Palabras dominadas.
- Palabras pendientes.
- Audio.
- Traducciones.
- Ejemplos.
- Ejercicios individuales.
- Historial de aprendizaje.

El usuario podrá marcar palabras como difíciles.

No consideres una palabra dominada simplemente porque fue reconocida correctamente una vez.

Diferencia el dominio de significado, escucha, escritura y expresión oral.

---

<!-- USS END S25 -->

<a id="s26"></a>

<!-- USS BEGIN S26 -->
# 26. MOTOR DE APRENDIZAJE ADAPTATIVO

Desarrolla un motor capaz de recomendar contenido según el comportamiento académico.

Analiza:

- Aciertos.
- Errores.
- Tiempo de respuesta.
- Uso de pistas.
- Cantidad de intentos.
- Preguntas difíciles.
- Palabras difíciles.
- Categorías débiles.
- Comprensión auditiva.
- Lectura.
- Escritura.
- Expresión oral.
- Resultados de simulaciones.
- Tiempo desde la última práctica.
- Frecuencia de estudio.
- Nivel de dominio.
- Tipo de ejercicio.
- Errores técnicos.

Con esta información, genera actividades personalizadas.

Ejemplos:

- Si falla preguntas de historia, recomendar historia.
- Si reconoce una respuesta entre opciones, pero no puede escribirla, aumentar respuestas abiertas.
- Si lee correctamente, pero no comprende el audio, aumentar ejercicios auditivos.
- Si conoce el concepto, pero tiene dificultades al hablar, recomendar producción oral.
- Si utiliza demasiadas pistas, reducirlas progresivamente.
- Si olvida una pregunta previamente dominada, volver a programarla.
- Si domina un tema, reducir repeticiones innecesarias.
- Si una palabra aparece como difícil, incorporarla a prácticas específicas.

El motor inicial debe funcionar localmente.

No debe requerir necesariamente inteligencia artificial externa.

Documenta las reglas de priorización y permite configurarlas.

---

<!-- USS END S26 -->

<a id="s27"></a>

<!-- USS BEGIN S27 -->
# 27. REPETICIÓN ESPACIADA

Implementa un sistema inspirado en SM-2, FSRS u otro método técnicamente justificado.

Cada pregunta, palabra o concepto podrá tener una programación individual.

Ejemplo de intervalos ilustrativos:

- 10 minutos.
- 1 día.
- 3 días.
- 7 días.
- 14 días.
- 30 días.

Los intervalos deberán adaptarse al desempeño.

Registra:

- Dificultad.
- Facilidad estimada.
- Última revisión.
- Próxima revisión.
- Número de repeticiones.
- Fallos.
- Intervalo actual.
- Historial.
- Estado de aprendizaje.

Una respuesta incorrecta deberá modificar la programación futura.

La selección de repasos inteligentes deberá dar prioridad a contenido que el usuario ya estudió.

No presentes contenido completamente nuevo como si fuera un repaso.

Separa:

- Actividades nuevas.
- Actividades pendientes.
- Repasos programados.
- Refuerzo de errores.
- Repasos de mantenimiento.
- Evaluaciones.

Permite utilizar el sistema offline.

---

<!-- USS END S27 -->

<a id="s28"></a>

<!-- USS BEGIN S28 -->
# 28. DOMINIO ACADÉMICO E INDICADOR DE PREPARACIÓN

Implementa métricas académicas independientes del XP.

Cada concepto podrá tener un nivel de dominio estimado entre 0 y 100.

Clasificación inicial sugerida:

- 0–19: Sin dominar.
- 20–39: Principiante.
- 40–59: En desarrollo.
- 60–79: Competente.
- 80–94: Avanzado.
- 95–100: Dominado.

El cálculo deberá considerar:

- Aciertos recientes.
- Errores.
- Exposiciones.
- Uso de pistas.
- Tiempo transcurrido.
- Repetición espaciada.
- Diversidad de ejercicios.
- Recuerdo sin opciones.
- Capacidad de producir respuestas.
- Evaluaciones.
- Dificultad.
- Cantidad mínima de evidencia.

No confundas el dominio académico con las recompensas del videojuego.

Implementa un indicador general denominado provisionalmente Readiness Score.

Debe considerar:

- Conocimiento cívico.
- Comprensión auditiva.
- Lectura.
- Escritura.
- Expresión oral.
- Evaluaciones recientes.
- Simulaciones.
- Consistencia del rendimiento.

Presenta un desglose comprensible.

Cuando no exista evidencia suficiente, indica que todavía no se puede generar una estimación confiable.

No inventes datos sobre habilidades que el usuario no haya practicado.

No presentes el Readiness Score como una probabilidad certificada de aprobar la entrevista.

---

<!-- USS END S28 -->

<a id="s41"></a>

<!-- USS BEGIN S41 -->
# 41. ROTACIÓN INTELIGENTE DE PREGUNTAS

Rescata y mejora el principio de selección inteligente de la PWA anterior.

El sistema deberá registrar:

- Última aparición.
- Número de apariciones.
- Número de aciertos.
- Número de errores.
- Categoría.
- Dificultad.
- Nivel de dominio.
- Historial de simulaciones.
- Frecuencia reciente.

Para prácticas y simulaciones adaptativas, prioriza:

1. Preguntas nunca presentadas.
2. Preguntas que llevan más tiempo sin aparecer.
3. Preguntas con bajo dominio.
4. Preguntas respondidas incorrectamente.
5. Categorías insuficientemente practicadas.

Contempla las categorías oficiales.

Evita repetir excesivamente las mismas preguntas.

Genera una selección equilibrada cuando sea compatible con el objetivo del ejercicio.

En simulaciones realistas, respeta las reglas oficiales verificadas y no introduzcas sesgos que contradigan el formato real.

Si la rotación inteligente modifica la representatividad de una simulación, identifica el modo como entrenamiento adaptativo.

Implementa selección reproducible mediante semillas para pruebas automatizadas.

Evita repeticiones dentro de una misma sesión, salvo que formen parte de una actividad específica.

---

<!-- USS END S41 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
