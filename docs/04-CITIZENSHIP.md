# 04 · Ciudadanía y contenido oficial

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Al revisar una pregunta, comprueba su versión, número de conceptos exigidos, vigencia y dependencia del perfil. El apartado 11 define el banco que se deberá validar.

**En este documento**

- [11 · Banco cívico y versiones](#s11)
- [12 · Respuestas válidas y conceptos](#s12)
- [13 · Mi estado](#s13)
- [14 · Información gubernamental](#s14)

**Consultar también** · [02 Alcance de la versión anterior](00-PROJECT.md#s02) · [10 Cinco idiomas](01-ARCHITECTURE.md#s10) · [15 Explicaciones educativas](03-LEARNING.md#s15) · [20 Evaluación de respuestas](03-LEARNING.md#s20) · [40 Entrevista de naturalización](03-LEARNING.md#s40) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s11"></a>

<!-- USS BEGIN S11 -->
# 11. BANCO OFICIAL DE PREGUNTAS Y GESTIÓN DE CONTENIDO

Una de las prioridades fundamentales será incorporar el banco de 128 preguntas de conocimientos cívicos identificado en la PWA anterior como correspondiente a la versión 2025.

No asumas automáticamente que el contenido anterior está completo, vigente o libre de errores.

Verifica las preguntas y respuestas contra fuentes oficiales de USCIS.

Conserva, cuando correspondan:

- Identificadores oficiales.
- Preguntas originales en inglés.
- Respuestas oficiales.
- Respuestas alternativas aceptadas.
- Categorías.
- Subcategorías.
- Traducciones.
- Explicaciones existentes.
- Cantidad de respuestas requeridas.
- Preguntas dependientes del estado.
- Preguntas dependientes de funcionarios actuales.

Organiza el contenido inicial en áreas como:

- Gobierno estadounidense.
- Principios de la democracia.
- Sistema de gobierno.
- Derechos y responsabilidades.
- Historia estadounidense.
- Época colonial.
- Independencia.
- Desarrollo histórico.
- Historia moderna.
- Símbolos.
- Días festivos.

Verifica la clasificación real de las preguntas antes de importarlas.

Diseña el sistema para mantener diferentes versiones del examen sin sobrescribir versiones anteriores.

Contempla, cuando corresponda y previa validación oficial:

- Banco de 100 preguntas de versiones anteriores.
- Banco de 128 preguntas.
- Reglas de transición.
- Reglas especiales por edad y tiempo como residente permanente.
- Exenciones aplicables.
- Requisitos de inglés.
- Diferentes modalidades oficiales.

No conviertas automáticamente una modificación de contenido en una modificación del progreso existente.

Cada pregunta deberá tener como mínimo:

- ID interno estable.
- ID oficial.
- Versión del examen.
- Categoría.
- Subcategoría.
- Pregunta original.
- Traducciones.
- Respuestas oficiales.
- Respuestas alternativas.
- Cantidad de respuestas requeridas.
- Conceptos asociados.
- Explicaciones.
- Palabras clave.
- Nivel de dificultad.
- Fuente oficial.
- URL de referencia.
- Fecha de última verificación.
- Fecha de vigencia, cuando exista.
- Estado de validación.
- Dependencias de ubicación.
- Dependencias temporales.
- Recursos multimedia.
- Tipos de ejercicios compatibles.

El contenido deberá almacenarse inicialmente en formatos estructurados, como JSON, con esquemas validados.

Prepara la arquitectura para incorporar posteriormente un CMS o una base de datos remota.

Crea un importador de contenido que detecte:

- Identificadores duplicados.
- Preguntas faltantes.
- Respuestas vacías.
- Traducciones incompletas.
- Referencias inválidas.
- Cantidades de respuestas incoherentes.
- Versiones incorrectas.
- Datos gubernamentales sin verificar.

No inventes preguntas oficiales.

Los ejercicios educativos derivados deben identificarse como tales y mantenerse separados del banco oficial.

---

<!-- USS END S11 -->

<a id="s12"></a>

<!-- USS BEGIN S12 -->
# 12. SISTEMA DE MÚLTIPLES RESPUESTAS CORRECTAS

Conserva y mejora la capacidad de la PWA anterior para aceptar diferentes respuestas válidas.

Una misma pregunta puede admitir:

- Diferentes formulaciones.
- Sinónimos oficialmente aceptados.
- Variaciones gramaticales permitidas.
- Respuestas equivalentes.
- Respuestas abreviadas, cuando sean válidas.
- Diferentes órdenes de palabras.
- Una respuesta entre varias posibilidades.
- Dos o más respuestas obligatorias.

Ejemplo:

Pregunta:

"What is the form of government of the United States?"

Respuestas de referencia que deberán comprobarse con el banco oficial:

- Republic.
- Constitution-based federal republic.
- Representative democracy.

El sistema debe distinguir entre:

- Pregunta con varias respuestas alternativas, donde solamente se requiere una.
- Pregunta que exige dos respuestas diferentes.
- Pregunta que exige tres respuestas diferentes.
- Pregunta que exige una cantidad superior de elementos distintos.

No cuentes dos formulaciones equivalentes del mismo concepto como dos respuestas diferentes.

Define grupos semánticos para las respuestas.

Cada grupo deberá incluir:

- ID de concepto.
- Respuesta oficial.
- Variantes aceptadas.
- Sinónimos verificados.
- Palabras esenciales.
- Condiciones de evaluación.
- Dependencias de perfil.

### Opción múltiple

Cuando una pregunta admita varias respuestas y solamente requiera una:

- Selecciona aleatoriamente una respuesta válida.
- Genera distractores incorrectos.
- Evita mostrar otra respuesta válida como distractor.
- Varía el orden de las opciones.
- Evita repetir siempre la misma respuesta correcta.

### Selección múltiple

Cuando se requieran varias respuestas:

- Informa cuántas deben seleccionarse.
- Utiliza conceptos distintos.
- Valida cada selección.
- Explica respuestas faltantes.
- Evita ambigüedades.

### Respuestas abiertas

Evalúa las respuestas escritas y habladas mediante un motor robusto.

No reutilices el algoritmo anterior basado únicamente en coincidencias parciales de palabras.

Una palabra en común no debe ser suficiente para validar automáticamente una respuesta incorrecta.

Contempla negaciones, conceptos contradictorios, números, nombres propios y respuestas incompletas.

Si la respuesta es ambigua, ofrece una revisión o un nuevo intento en lugar de generar un falso acierto.

---

<!-- USS END S12 -->

<a id="s13"></a>

<!-- USS BEGIN S13 -->
# 13. PERSONALIZACIÓN POR ESTADO DE RESIDENCIA

Implementa un módulo denominado My State o Mi estado.

Debe ser una funcionalidad central del producto.

Incluye inicialmente los 50 estados de Estados Unidos y contempla jurisdicciones adicionales según las reglas oficiales aplicables.

Cada estado deberá contar, cuando corresponda, con:

- Identificador.
- Nombre.
- Abreviatura.
- Capital.
- Gobernador.
- Senadores.
- Información sobre representantes.
- Fecha de última actualización.
- Fuente oficial.
- Estado de validación.

Permite guardar el representante correspondiente al usuario.

No asumas que todos los residentes de un mismo estado tienen el mismo representante.

El usuario podrá:

- Seleccionar su estado.
- Modificarlo.
- Consultar la información gubernamental.
- Introducir manualmente su representante.
- Acceder a herramientas oficiales para identificarlo.
- Consultar cuándo se verificaron los datos.

No solicites una dirección personal completa salvo que resulte imprescindible para una función expresamente autorizada.

Las preguntas dependientes del estado deberán resolverse dinámicamente mediante el perfil.

Ejemplos:

- Identificar un senador del estado.
- Identificar al gobernador.
- Identificar la capital.
- Identificar al representante correspondiente.

Las respuestas personalizadas deberán utilizarse en:

- Lecciones.
- Preguntas de opción múltiple.
- Ejercicios escritos.
- Ejercicios de voz.
- Tarjetas de memoria.
- Repasos.
- Simulaciones.
- Conversaciones.

Si la información necesaria no está disponible, no presentes un funcionario inventado ni una respuesta genérica como correcta.

Permite completar el perfil, omitir temporalmente la pregunta o verificar la información.

---

<!-- USS END S13 -->

<a id="s14"></a>

<!-- USS BEGIN S14 -->
# 14. ACTUALIZACIÓN DE INFORMACIÓN GUBERNAMENTAL

El contenido de naturalización incluye respuestas que pueden cambiar con el tiempo.

Desarrolla un módulo independiente para gestionar información gubernamental actualizable.

Contempla:

- Presidente.
- Vicepresidente.
- Gobernadores.
- Senadores.
- Representantes.
- Funcionarios judiciales.
- Autoridades legislativas.
- Partidos políticos vinculados a preguntas oficiales.
- Cualquier dato temporal requerido por las versiones del examen.

No escribas permanentemente estos valores dentro de los componentes visuales.

Separa:

- Pregunta.
- Tipo de respuesta dinámica.
- Fuente.
- Valor vigente.
- Fecha de verificación.
- Historial.
- Método de actualización.

Prioriza fuentes oficiales gubernamentales.

Diseña inicialmente un archivo de datos versionado y un proceso de actualización verificable.

Cuando una actualización automática no sea posible, implementa un procedimiento manual documentado.

Prepara integraciones futuras mediante APIs oficiales o servicios confiables.

En GitHub Pages, contempla actualizaciones mediante archivos JSON publicados junto con la aplicación y procesos de validación en GitHub Actions.

No dependas de scraping frágil para funciones esenciales.

Cuando el usuario estudie offline, utiliza el último conjunto de datos verificado y muestra su fecha de actualización.

Advierte cuando una respuesta temporal necesite verificarse nuevamente.

Si una pregunta cambia, actualiza su contenido sin eliminar el historial de aprendizaje no afectado.

---

<!-- USS END S14 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
