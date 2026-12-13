# 02 · Identidad, navegación y pantallas

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Revisa cómo se incorpora un estudiante y qué puede hacer desde cada destino. El apartado 49 enumera las 50 pantallas y los estados que hay que contemplar.

**En este documento**

- [06 · Identidad y dirección visual](#s06)
- [09 · Bienvenida y perfil inicial](#s09)
- [48 · Diseño y navegación](#s48)
- [49 · Pantallas y flujo de lección](#s49)
- [50 · Sonido, accesibilidad y rendimiento](#s50)

**Consultar también** · [07 Águila y personajes](07-CHARACTERS.md#s07) · [18 Ruta visual de aprendizaje](03-LEARNING.md#s18) · [31 Rachas, calendario y protectores](06-GAMIFICATION.md#s31) · [36 Logros, insignias y medallas](06-GAMIFICATION.md#s36) · [38 Tienda e inventario](08-STORE.md#s38) · [55 Pruebas y aceptación](13-TESTING.md#s55)

<a id="visibilidad"></a>

## Refuerzo de diseño · Qué debe encontrar el estudiante

Tras la bienvenida, **Aprender** abre la ruta vertical en la actividad actual. La primera decisión es continuar la lección o repasar. La barra superior permite consultar la racha, el saldo y el progreso con controles identificables. En móvil, la barra inferior conserva los cinco destinos del apartado 48. En escritorio, los mismos destinos mantienen su nombre y función.

| Destino | Acción visible | Qué confirma el resultado |
| --- | --- | --- |
| **Aprender** | Tocar el nodo actual, revisar su objetivo y empezar. | El águila guía el ejercicio. Al regresar se reconoce el siguiente nodo, el repaso disponible o el cofre ganado. |
| **Practicar** | Abrir Mis errores, vocabulario, escucha, voz o entrevista. | El estudiante distingue una práctica libre de una evaluación formal y puede continuar aunque falle el micrófono. |
| **Misiones** | Consultar metas, progreso, vencimiento y premios. Abrir **Medallas**. | Cada logro muestra la condición, lo que falta o la fecha de obtención. |
| **Tienda** | Ver el saldo y el catálogo, probar un objeto y abrir **Inventario**. | Tras confirmar se puede identificar el movimiento y encontrar lo adquirido. |
| **Perfil** | Editar el avatar y abrir **Calendario de rachas**, **Medallas** o estadísticas. | Cada vista coincide con las recompensas y la actividad registradas. |

**Pantallas con acceso propio.** Mantén Tienda, Inventario, Calendario de rachas y la colección de Medallas como vistas independientes. El indicador de racha lleva al calendario y el de monedas da acceso a la tienda. Las dos entradas a Medallas comparten la misma colección. Conserva las vistas de detalle de racha, logro y avatar que exige el apartado 49.

**Dirección para Hallmark.** Diseña para adultos que estudian en sesiones breves. Usa la paleta del apartado 6 como referencia, superficies despejadas y una ilustración original del águila que ayude a decidir qué hacer. Evita saturar las pantallas con banderas o fondos recargados. Combina texto, icono y color para mostrar los estados. Comprueba ampliación de texto, foco, movimiento reducido, modo oscuro y etiquetas en los cinco idiomas. Una persona debe poder reconocer el siguiente paso y volver a la ruta con el contexto intacto.

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s06"></a>

<!-- USS BEGIN S06 -->
# 6. IDENTIDAD COMERCIAL Y DIRECCIÓN VISUAL

El nombre oficial del producto será:

**Uncle Sam Says**

Utiliza este nombre de forma consistente en:

- Aplicación.
- Manifest.
- Documentación.
- Pantallas de bienvenida.
- Iconos.
- Metadatos.
- Configuración.
- Experiencia de instalación.
- Identidad comercial.

Diseña una identidad visual completamente nueva, moderna y reconocible.

La aplicación debe transmitir:

- Amabilidad.
- Confianza.
- Motivación.
- Diversión.
- Profesionalismo.
- Claridad.
- Progreso.
- Identidad estadounidense.

Utiliza como referencias cromáticas:

| Color | Referencia |
|---|---|
| Azul estadounidense | #0A3161 |
| Rojo estadounidense | #B31942 |
| Blanco | #FFFFFF |
| Dorado | #D9AE4E |

Estos colores representan una referencia conceptual, no una obligación de reproducir la paleta anterior.

Desarrolla una paleta complementaria que incluya:

- Fondos claros.
- Fondos oscuros.
- Colores secundarios.
- Colores de progreso.
- Colores de recompensas.
- Colores de estados.
- Colores de personajes.
- Colores de categorías educativas.

La interfaz debe ser amigable para adultos, evitando parecer un producto exclusivamente infantil.

Prioriza ilustraciones, formas suaves, botones táctiles, tipografía legible y una jerarquía visual moderna.

No utilices sellos gubernamentales oficiales ni elementos que puedan hacer creer que la aplicación pertenece a USCIS o al Gobierno de Estados Unidos.

---

<!-- USS END S06 -->

<a id="s09"></a>

<!-- USS BEGIN S09 -->
# 9. ONBOARDING Y PERSONALIZACIÓN INICIAL

Diseña una experiencia de bienvenida interactiva acompañada por el águila.

El onboarding deberá incluir:

### Idioma

- Detectar automáticamente el idioma preferido del dispositivo.
- Permitir seleccionar otro idioma.
- Guardar la selección manual.
- Mantener accesible un botón denominado Language.

### Experiencia educativa

Preguntar:

- ¿Cuál es tu idioma principal?
- ¿Cuál es tu nivel de inglés?
- ¿Cuánto conoces sobre Estados Unidos?
- ¿Qué habilidades deseas mejorar?
- ¿Qué tan cómodo te sientes hablando inglés?
- ¿Has iniciado tu proceso de naturalización?
- ¿Tienes una fecha estimada de entrevista?

Las preguntas personales deberán ser opcionales cuando no sean necesarias.

### Versión del examen

Permitir determinar qué versión del examen de naturalización corresponde al usuario utilizando información oficialmente verificada y la fecha de presentación de su solicitud cuando sea relevante.

No asumir que todos los usuarios presentan la misma versión.

### Estado de residencia

Solicitar el estado de residencia para personalizar el contenido gubernamental.

### Objetivos diarios

Permitir elegir:

- Casual: 5 minutos.
- Regular: 10 minutos.
- Comprometido: 15 minutos.
- Intensivo: 20 minutos.
- Avanzado: 30 minutos.
- Personalizado.

### Avatar

Permitir crear un avatar inicial o seleccionar uno prediseñado.

### Evaluación diagnóstica

Implementar una evaluación opcional que analice:

- Conocimiento cívico.
- Vocabulario.
- Comprensión lectora.
- Comprensión auditiva.
- Capacidad de formular respuestas.
- Expresión oral, cuando exista compatibilidad.

El usuario podrá omitir la evaluación y comenzar desde cero.

El diagnóstico deberá recomendar una ruta inicial, pero permitir al usuario modificarla.

No obligar a compartir información migratoria sensible.

---

<!-- USS END S09 -->

<a id="s48"></a>

<!-- USS BEGIN S48 -->
# 48. DISEÑO UI/UX Y NAVEGACIÓN

Crea un sistema de diseño original y reutilizable.

Incluye:

- Design tokens.
- Paleta.
- Tipografía.
- Espaciado.
- Radios.
- Sombras.
- Iconografía.
- Componentes.
- Estados.
- Animaciones.
- Ilustraciones.
- Variantes.

Implementa:

- Modo claro.
- Modo oscuro.
- Diseño responsive.
- Botones grandes.
- Tarjetas.
- Barras de progreso.
- Indicadores compactos.
- Microinteracciones.
- Navegación intuitiva.
- Compatibilidad con áreas seguras del dispositivo.
- Estados táctiles.
- Navegación mediante teclado.

### Navegación móvil

Utiliza una barra inferior con cinco accesos principales:

1. Aprender.
2. Practicar.
3. Misiones.
4. Tienda.
5. Perfil.

### Barra superior

Incluye indicadores compactos de:

- Sección.
- Racha.
- Monedas.
- Vidas.
- XP o nivel.

Los indicadores deberán ser interactivos cuando conduzcan a información relevante.

### Escritorio

Utiliza una barra lateral o una navegación adaptada.

Aprovecha el espacio disponible para:

- Ruta educativa.
- Misiones.
- Estadísticas.
- Personajes.
- Recomendaciones.
- Accesos rápidos.

No estires simplemente la interfaz móvil.

La aplicación debe sentirse como un producto nativo y no como una página web convencional.

---

<!-- USS END S48 -->

<a id="s49"></a>

<!-- USS BEGIN S49 -->
# 49. PANTALLAS OBLIGATORIAS Y EXPERIENCIA DE LECCIONES

Diseña las siguientes pantallas:

1. Splash screen.
2. Bienvenida.
3. Onboarding.
4. Selección de idioma.
5. Evaluación diagnóstica.
6. Objetivos diarios.
7. Selección de versión del examen.
8. Selección de estado.
9. My State.
10. Creación de avatar.
11. Ruta educativa.
12. Selección de secciones.
13. Introducción de unidades.
14. Lección interactiva.
15. Ejercicio de pronunciación.
16. Ejercicio de comprensión auditiva.
17. Seguimiento de palabras.
18. Conversación.
19. Resultados de lección.
20. Celebración de nivel.
21. Apertura de cofre.
22. Centro de práctica.
23. Diccionario personal.
24. Historial de errores.
25. Práctica individual.
26. Misiones.
27. Logros.
28. Tienda.
29. Inventario.
30. Personalización de avatar.
31. Perfil.
32. Estadísticas.
33. Calendario.
34. Rachas.
35. Simulador de entrevista.
36. Resultados de entrevista.
37. Configuración.
38. Accesibilidad.
39. Configuración de audio.
40. Configuración de voz.
41. Gestión de datos.
42. Reportar problema.
43. Reportar ejercicio.
44. Historial de reportes.
45. Ayuda y soporte.
46. Información de fuentes.
47. Actualizaciones de contenido.
48. Instalación PWA.
49. Estado offline.
50. Estados de error.

Cada pantalla deberá contemplar estados:

- Normal.
- Cargando.
- Vacío.
- Error.
- Sin conexión.
- Incompatible.
- Permiso denegado, cuando corresponda.

### Durante una lección

Mostrar:

- Barra de progreso.
- Botón de salida.
- Indicador de vidas cuando corresponda.
- Instrucción.
- Área del ejercicio.
- Personaje.
- Botón de comprobación.
- Retroalimentación.
- Botón de continuación.

### Respuesta correcta

- Confirmación visual.
- Sonido opcional.
- Reacción del personaje.
- Actualización del progreso.

### Respuesta incorrecta

- Explicación.
- Respuesta válida.
- Posibilidad de repetir.
- Registro del error.
- Opción de reportar.

### Finalización

Presentar:

- XP.
- Precisión.
- Tiempo.
- Aciertos.
- Errores.
- Palabras practicadas.
- Progreso.
- Recompensas.
- Misiones completadas.
- Próxima actividad.
- Práctica de preguntas incorrectas.

---

<!-- USS END S49 -->

<a id="s50"></a>

<!-- USS BEGIN S50 -->
# 50. SONIDOS, ACCESIBILIDAD Y RENDIMIENTO

### Sonidos

Implementa sonidos originales o con licencias adecuadas para:

- Respuestas correctas.
- Respuestas incorrectas.
- Lecciones.
- Logros.
- Niveles.
- Cofres.
- Compras.
- Inicio de grabación.
- Finalización de grabación.

Incluye vibración opcional mediante capacidades compatibles.

Permite configurar:

- Volumen de voz.
- Volumen de efectos.
- Música ambiental, si existe.
- Vibración.
- Animaciones.

### Accesibilidad

Establece WCAG 2.2 AA como objetivo.

Incluye:

- Lectores de pantalla.
- Navegación por teclado.
- Contraste.
- Texto configurable.
- Botones táctiles adecuados.
- Subtítulos.
- Alternativas textuales.
- Indicadores que no dependan exclusivamente del color.
- Reducción de movimiento.
- Alternativas para usuarios que no puedan escuchar.
- Alternativas para usuarios que no puedan hablar.
- Ausencia de temporizadores obligatorios innecesarios.
- Instrucciones claras.
- Gestión adecuada del foco.
- Compatibilidad con ampliación de pantalla.

### Rendimiento

Implementa:

- Lazy loading.
- Code splitting.
- Optimización de imágenes.
- Compresión.
- SVG.
- Carga diferida de animaciones.
- Caché eficiente.
- Reducción de renders.
- Gestión de memoria.
- Liberación de recursos de audio.
- Cancelación de reconocimiento.
- Prevención de procesos innecesarios.
- Optimización para dispositivos de bajo rendimiento.

Establece objetivos de rendimiento medibles.

No sacrifiques la estabilidad educativa por animaciones excesivas.

---

<!-- USS END S50 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
