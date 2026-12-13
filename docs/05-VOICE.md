# 05 · Voz, escucha y seguimiento de palabras

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Distingue lo que oye el estudiante, la transcripción que devuelve el proveedor y las habilidades que se pueden evaluar. Sigue también el recorrido con permiso denegado.

**En este documento**

- [21 · Reconocimiento de voz](#s21)
- [22 · Seguimiento palabra a palabra](#s22)
- [23 · Síntesis de voz](#s23)
- [24 · Proveedores y compatibilidad de voz](#s24)

**Consultar también** · [20 Evaluación de respuestas](03-LEARNING.md#s20) · [25 Vocabulario personal](09-ADAPTIVE.md#s25) · [32 Vidas y práctica libre](06-GAMIFICATION.md#s32) · [39 Conversaciones](03-LEARNING.md#s39) · [50 Sonido, accesibilidad y rendimiento](02-DESIGN.md#s50) · [53 IA, seguridad y privacidad](12-SECURITY.md#s53)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s21"></a>

<!-- USS BEGIN S21 -->
# 21. RECONOCIMIENTO DE VOZ

El reconocimiento de voz constituye una funcionalidad fundamental de Uncle Sam Says.

La aplicación deberá permitir responder mediante el micrófono.

Implementa:

- Solicitud de permisos.
- Selección de idioma.
- Inicio de reconocimiento.
- Cancelación.
- Detección de estados.
- Indicador visual de escucha.
- Animación de actividad vocal.
- Resultados parciales.
- Resultados finales.
- Conversión de voz a texto.
- Comparación con respuestas válidas.
- Reintentos.
- Manejo de silencios.
- Manejo de interrupciones.
- Manejo de ruido.
- Manejo de errores técnicos.
- Alternativa de respuesta escrita.

Estados mínimos:

- Disponible.
- No compatible.
- Solicitando permiso.
- Permiso denegado.
- Preparado.
- Escuchando.
- Procesando.
- Resultado disponible.
- Error.
- Cancelado.

Durante la práctica, el usuario deberá poder observar:

- La pregunta.
- El estado del micrófono.
- Su respuesta reconocida.
- El progreso de reconocimiento cuando sea compatible.
- El resultado.
- La explicación.
- Las respuestas alternativas.

No penalices al usuario por fallos técnicos.

No exijas mantener el micrófono activado permanentemente.

El micrófono debe apagarse al terminar, cancelar o abandonar el ejercicio.

---

<!-- USS END S21 -->

<a id="s22"></a>

<!-- USS BEGIN S22 -->
# 22. SEGUIMIENTO INDIVIDUAL DE PALABRAS PRONUNCIADAS

Implementa una experiencia de lectura y pronunciación con seguimiento visual de palabras.

El objetivo es conseguir una experiencia similar a un karaoke educativo.

Flujo:

1. Presentar una frase.
2. Mostrar las palabras en estado neutral.
3. Activar el micrófono.
4. Detectar el texto reconocido.
5. Resaltar palabras progresivamente.
6. Identificar coincidencias.
7. Detectar palabras omitidas.
8. Detectar palabras adicionales.
9. Detectar diferencias.
10. Presentar resultados.
11. Recomendar palabras para practicar.

Ejemplo:

Frase esperada:

"The President lives in the White House."

Transcripción reconocida:

"The President live in the White House."

El sistema deberá identificar la diferencia correspondiente a lives y live.

Utiliza un motor de alineación de secuencias basado en técnicas apropiadas, como:

- Tokenización.
- Normalización.
- Distancia de Levenshtein.
- Alineación dinámica.
- Identificación de inserciones.
- Identificación de eliminaciones.
- Identificación de sustituciones.

Estados visuales:

- Correctamente reconocida.
- Diferente de la esperada.
- Parcialmente coincidente.
- Incierta.
- Omitida.
- Adicional.
- Pendiente.

Utiliza colores, símbolos y texto para representar estos estados.

Colores sugeridos:

- Verde: coincidencia.
- Rojo: diferencia.
- Naranja: incertidumbre.
- Gris: omisión.
- Azul: palabra adicional.

Contempla que las transcripciones parciales pueden cambiar antes del resultado definitivo.

No marques resultados parciales como definitivos.

Permite:

- Escuchar una palabra.
- Escuchar la frase completa.
- Repetir una palabra específica.
- Repetir toda la frase.
- Consultar su significado.
- Guardarla en el vocabulario personal.

Diferencia estrictamente:

- Exactitud de transcripción.
- Exactitud semántica.
- Fluidez estimada.
- Pronunciación.
- Entonación.
- Comprensión.

El reconocimiento de voz convencional no proporciona necesariamente una evaluación fonética precisa.

No inventes puntuaciones de pronunciación, fonemas o entonación cuando el proveedor no pueda evaluarlos.

Para una evaluación fonética avanzada, prepara una interfaz de integración especializada.

---

<!-- USS END S22 -->

<a id="s23"></a>

<!-- USS BEGIN S23 -->
# 23. SISTEMA DE SÍNTESIS DE VOZ

Implementa Text-to-Speech para reproducir:

- Preguntas.
- Respuestas.
- Palabras.
- Frases.
- Instrucciones.
- Explicaciones.
- Conversaciones.
- Diálogos.
- Entrevistas.
- Ejemplos.

Características:

- Inglés estadounidense como idioma principal de práctica.
- Soporte para los cinco idiomas cuando existan voces compatibles.
- Selección de voz.
- Velocidad normal.
- Velocidad lenta.
- Velocidad configurable.
- Repetición.
- Pausa cuando sea compatible.
- Cancelación.
- Reproducción individual de palabras.
- Reproducción de frases completas.
- Diferentes voces para personajes.
- Diferentes velocidades de dificultad.
- Gestión de colas.
- Manejo de interrupciones.

Evita que el reconocimiento de voz capture accidentalmente el audio reproducido por la propia aplicación.

Cancela la reproducción cuando cambie la pantalla o comience una actividad incompatible.

No dependas de una única voz o proveedor.

Si una voz no está disponible, utiliza una alternativa compatible o informa al usuario.

---

<!-- USS END S23 -->

<a id="s24"></a>

<!-- USS BEGIN S24 -->
# 24. ARQUITECTURA Y COMPATIBILIDAD DEL SISTEMA DE VOZ

Implementa interfaces independientes como:

- SpeechRecognitionProvider.
- TextToSpeechProvider.
- PronunciationAssessmentProvider.
- AudioRecorderProvider.
- ConversationProvider.

Prepara proveedores intercambiables.

Proveedor inicial:

- Web Speech API, cuando exista compatibilidad.

Posibles integraciones futuras:

- Azure AI Speech.
- Google Cloud Speech-to-Text.
- Amazon Transcribe.
- OpenAI.
- Modelos locales de transcripción.
- Motores especializados de evaluación fonética.
- Servicios especializados de conversación.

Evalúa compatibilidad en:

- Chrome.
- Edge.
- Safari.
- Firefox.
- Android.
- iOS.
- Windows.
- PWA instalada.
- Navegador convencional.

Implementa detección real de capacidades.

No asumas que una API está disponible solamente por identificar el nombre del navegador.

Considera que:

- Algunas funciones requieren Internet.
- Algunas voces pueden funcionar localmente.
- Algunos navegadores ofrecen soporte parcial.
- Los permisos pueden cambiar.
- Una PWA instalada puede comportarse de forma diferente al navegador.
- Los resultados parciales pueden no estar disponibles.
- Los dispositivos pueden ofrecer diferentes niveles de precisión.

Cuando no exista compatibilidad:

- Informa claramente.
- Permite responder por texto.
- Ofrece ejercicios alternativos.
- No bloquees el progreso.
- No consumas vidas.
- No registres un fallo académico.

No almacenes claves privadas de servicios de voz en el frontend.

Las integraciones comerciales requerirán un backend seguro o un mecanismo autorizado equivalente.

---

<!-- USS END S24 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
