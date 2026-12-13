# 06 · XP, rachas, misiones y medallas

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Cada premio debe poder explicarse a partir de una actividad y su registro. Comprueba qué ve el estudiante al volver a la ruta, consultar su calendario y abrir la colección de medallas.

**En este documento**

- [29 · Experiencia y bonificaciones](#s29)
- [30 · Niveles y ascensos](#s30)
- [31 · Rachas, calendario y protectores](#s31)
- [32 · Vidas y práctica libre](#s32)
- [33 · Monedas y movimientos](#s33)
- [34 · Cofres y recompensas](#s34)
- [35 · Misiones y desafíos](#s35)
- [36 · Logros, insignias y medallas](#s36)
- [47 · Ligas y comunidad](#s47)

**Consultar también** · [18 Ruta visual de aprendizaje](03-LEARNING.md#s18) · [28 Dominio y preparación](09-ADAPTIVE.md#s28) · [37 Avatar y equipamiento](08-STORE.md#s37) · [38 Tienda e inventario](08-STORE.md#s38) · [48 Diseño y navegación](02-DESIGN.md#s48) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51)

<a id="calendario"></a>

## Refuerzo de experiencia · Calendario de rachas

El indicador de racha y **Perfil** abren el mismo calendario. Al cambiar de mes se conservan el historial y una leyenda legible. Distingue hoy, días de estudio válido, días protegidos, días sin actividad y fechas futuras. Usa símbolos con etiquetas y una descripción accesible por fecha. Al elegir un día, explica qué actividad contó o qué protector se aplicó.

Junto al calendario, muestra racha actual, récord, objetivo del día, protectores disponibles y próximo hito. Si falta actividad, ofrece una práctica útil con un tono respetuoso. Recalcula según el día local y la actividad mínima configurada en el apartado 31. Volver a abrir la aplicación debe conservar el mismo resultado.

<a id="medallas"></a>

## Refuerzo de experiencia · Logros y medallas

**Misiones** y **Perfil** abren una colección independiente. Permite distinguir medallas obtenidas, en progreso y pendientes. En cada ficha presenta el motivo del logro, su categoría, condición, progreso, nivel, rareza y recompensa. Incluye la fecha si ya se obtuvo. Para un logro progresivo, explica el siguiente hito.

Al completar una misión, presenta qué avanzó y qué premio corresponde. Si también se cumple la condición de una medalla, enlaza su ficha. El registro de la actividad debe explicar ambos cambios. Reabrir la celebración conserva la entrega original. Si hay un objeto, muestra dónde encontrarlo en [Inventario](08-STORE.md#inventario).

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s29"></a>

<!-- USS BEGIN S29 -->
# 29. SISTEMA DE EXPERIENCIA XP

Implementa un motor configurable de puntos de experiencia.

Valores iniciales sugeridos:

| Actividad | XP |
|---|---:|
| Lección normal | 10 |
| Lección perfecta | 15 |
| Repaso inteligente | 10 |
| Ejercicio especial de voz | 15 |
| Desafío de unidad | 25 |
| Evaluación de sección | 50 |
| Simulación completa | 75 |
| Lección legendaria | 40 |
| Misión diaria | 20 |

Incluye bonificaciones por:

- Respuestas consecutivas correctas.
- Lecciones perfectas.
- Objetivos diarios.
- Dominio académico.
- Superación de dificultades.
- Desafíos especiales.
- Hitos de aprendizaje.

Implementa un registro transaccional de XP.

Cada transacción deberá incluir:

- Identificador.
- Usuario local.
- Actividad.
- Cantidad.
- Fecha.
- Motivo.
- Identificador de sesión.
- Clave de idempotencia.

Evita:

- Recompensas duplicadas.
- Acumulación ilimitada mediante ejercicios triviales.
- Otorgar XP por recargar la página.
- Manipular el dominio académico mediante XP.

Todos los valores deberán configurarse centralmente.

---

<!-- USS END S29 -->

<a id="s30"></a>

<!-- USS BEGIN S30 -->
# 30. SISTEMA DE NIVELES DEL USUARIO

Implementa una progresión general basada en XP.

Contempla inicialmente hasta 100 niveles.

Rangos sugeridos:

- Nivel 1–10: Explorador.
- Nivel 11–20: Aprendiz.
- Nivel 21–30: Estudiante dedicado.
- Nivel 31–40: Investigador.
- Nivel 41–50: Conocedor.
- Nivel 51–60: Especialista.
- Nivel 61–70: Experto.
- Nivel 71–80: Maestro.
- Nivel 81–90: Guardián del conocimiento.
- Nivel 91–100: Leyenda.

Los nombres podrán ajustarse posteriormente a una temática estadounidense original.

Cada ascenso podrá desbloquear:

- Avatares.
- Ropa.
- Accesorios.
- Fondos.
- Insignias.
- Animaciones.
- Desafíos.
- Elementos cosméticos.

Incluye:

- Nivel actual.
- XP total.
- XP necesario.
- Barra de progreso.
- Historial de ascensos.
- Próximas recompensas.
- Animación de nivel.

Diseña una curva progresiva configurable.

El nivel general no debe impedir el acceso al contenido académico esencial.

---

<!-- USS END S30 -->

<a id="s31"></a>

<!-- USS BEGIN S31 -->
# 31. SISTEMA DE RACHAS

Implementa un sistema de rachas diarias.

Registra:

- Racha actual.
- Récord personal.
- Días estudiados.
- Calendario.
- Actividad diaria.
- Objetivo diario.
- Días protegidos.
- Historial.
- Próximos hitos.

Recompensas sugeridas:

- 3 días.
- 7 días.
- 14 días.
- 30 días.
- 50 días.
- 100 días.
- 180 días.
- 365 días.

Implementa protectores de racha.

Permite configurar qué actividad mínima cuenta como día válido.

Considera:

- Zona horaria local.
- Cambio de fecha.
- Horario de verano.
- Sesiones que atraviesan medianoche.
- Reinicios.
- Funcionamiento offline.
- Sincronización futura.
- Cambios de dispositivo.
- Prevención de recompensas duplicadas.

No utilices solamente fechas UTC para determinar el día local del usuario.

Evita mensajes que generen culpa por descansar o perder una racha.

---

<!-- USS END S31 -->

<a id="s32"></a>

<!-- USS BEGIN S32 -->
# 32. SISTEMA DE VIDAS O ENERGÍA

Implementa un sistema opcional de vidas.

Configuración inicial sugerida:

- Máximo de 5 vidas.
- Consumo de una vida por respuesta incorrecta en modos determinados.
- Recuperación gradual.
- Recuperación mediante actividades de práctica.
- Recuperación mediante recompensas.
- Protección temporal.
- Configuración centralizada.

Incluye:

- Vidas disponibles.
- Tiempo estimado de recuperación.
- Animaciones.
- Alternativas de práctica.

El usuario deberá poder seguir estudiando aunque no tenga vidas disponibles.

Implementa un modo de práctica libre sin penalizaciones.

No consumas vidas por:

- Fallos del micrófono.
- Problemas de conexión.
- Errores de reproducción.
- Navegadores incompatibles.
- Respuestas no evaluables.
- Problemas técnicos.

Permite desactivar completamente este sistema mediante feature flags.

---

<!-- USS END S32 -->

<a id="s33"></a>

<!-- USS BEGIN S33 -->
# 33. ECONOMÍA VIRTUAL Y MONEDAS

Crea una moneda virtual propia de Uncle Sam Says.

El nombre definitivo podrá definirse posteriormente.

La moneda podrá obtenerse mediante:

- Lecciones.
- Rachas.
- Misiones.
- Logros.
- Niveles.
- Cofres.
- Desafíos.
- Evaluaciones.
- Dominio de unidades.

Podrá utilizarse para:

- Ropa.
- Accesorios.
- Avatares.
- Fondos.
- Animaciones.
- Protectores de racha.
- Potenciadores.
- Elementos cosméticos.

Implementa un registro transaccional.

Cada movimiento deberá incluir:

- ID.
- Tipo.
- Cantidad.
- Fecha.
- Actividad.
- Motivo.
- Saldo.
- Referencia.
- Clave de idempotencia.

Evita saldos negativos y compras duplicadas.

La entrega de recompensas deberá ser atómica cuando sea posible.

No vincules la moneda virtual con dinero real en la primera versión.

No implementes apuestas ni recompensas aleatorias adquiridas mediante dinero real.

---

<!-- USS END S33 -->

<a id="s34"></a>

<!-- USS BEGIN S34 -->
# 34. COFRES Y RECOMPENSAS

Implementa cofres distribuidos en:

- Ruta educativa.
- Hitos.
- Misiones.
- Desafíos.
- Logros.
- Ascensos de nivel.

Tipos iniciales:

- Común.
- Especial.
- Épico.
- Legendario.

Contenido posible:

- Monedas.
- Accesorios.
- Atuendos.
- Fondos.
- Animaciones.
- Protectores de racha.
- Potenciadores de XP.
- Insignias.

Incluye:

- Animación de apertura.
- Efectos sonoros opcionales.
- Rareza.
- Vista previa.
- Confirmación.
- Inventario.
- Historial de recompensas.

Permite omitir las animaciones.

Los cofres deben ser recompensas educativas, no mecanismos de apuesta.

Ningún objeto aleatorio deberá ser indispensable para avanzar académicamente.

---

<!-- USS END S34 -->

<a id="s35"></a>

<!-- USS BEGIN S35 -->
# 35. MISIONES Y DESAFÍOS

Implementa misiones:

- Diarias.
- Semanales.
- Mensuales.
- Especiales.
- Académicas.
- De habilidades.

Ejemplos diarios:

- Completar 3 lecciones.
- Obtener 50 XP.
- Pronunciar 10 frases.
- Repasar 5 preguntas difíciles.
- Estudiar durante 10 minutos.
- Completar una lección perfecta.

Ejemplos semanales:

- Estudiar durante 5 días.
- Dominar 20 palabras.
- Completar una unidad.
- Realizar 3 conversaciones.
- Superar una evaluación.

Ejemplos especiales:

- Completar una entrevista.
- Dominar una sección.
- Responder preguntas sin pistas.
- Superar una racha de respuestas correctas.
- Mejorar una habilidad débil.

Cada misión deberá incluir:

- ID.
- Título.
- Descripción.
- Categoría.
- Objetivo.
- Progreso.
- Fecha de inicio.
- Fecha de vencimiento.
- Recompensa.
- Requisitos.
- Estado.

Las misiones deberán adaptarse al usuario y a las capacidades de su dispositivo.

No generes misiones obligatorias de micrófono para usuarios que no pueden utilizarlo.

---

<!-- USS END S35 -->

<a id="s36"></a>

<!-- USS BEGIN S36 -->
# 36. LOGROS E INSIGNIAS

Desarrolla un catálogo extensible.

Categorías:

- Constancia.
- Conocimiento.
- Historia.
- Gobierno.
- Vocabulario.
- Pronunciación.
- Comprensión auditiva.
- Lectura.
- Escritura.
- Experiencia.
- Exploración.
- Dominio.
- Superación personal.
- Simulaciones.

Ejemplos:

- Primera lección.
- Primera semana.
- 100 preguntas correctas.
- 1,000 XP.
- Primera conversación.
- 50 palabras dominadas.
- 100 ejercicios de voz.
- Primera entrevista.
- 30 días de estudio.
- Primera sección dominada.

Cada logro deberá incluir:

- ID.
- Nombre.
- Descripción.
- Icono.
- Categoría.
- Rareza.
- Condición.
- Progreso.
- Fecha de obtención.
- Recompensa.
- Nivel de logro.

Incluye logros progresivos.

Utiliza iconografía original.

No marques logros como obtenidos hasta verificar su condición real.

---

<!-- USS END S36 -->

<a id="s47"></a>

<!-- USS BEGIN S47 -->
# 47. CLASIFICACIONES, LIGAS Y FUNCIONES SOCIALES

Prepara la arquitectura para incorporar posteriormente:

- Clasificaciones semanales.
- Ligas.
- Ascensos.
- Descensos.
- Competencias amistosas.
- Grupos de estudio.
- Amigos.
- Desafíos cooperativos.
- Perfiles públicos opcionales.
- Reacciones.
- Compartir logros.

Las ligas deberán ser configurables.

La participación deberá ser voluntaria.

Evita fomentar una competencia que incentive XP sin aprendizaje real.

Protege la privacidad de los usuarios.

No utilices usuarios falsos presentados como personas reales.

Si la versión inicial es completamente local:

- Mantén las funciones sociales desactivadas.
- O utiliza demostraciones claramente identificadas.

No simules servidores, clasificaciones o sincronización inexistentes.

---

<!-- USS END S47 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
