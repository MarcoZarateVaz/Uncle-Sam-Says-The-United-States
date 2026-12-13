# DESIGN_SYSTEM · Uncle Sam Says v0.1

Propuesta visual escrita con la skill **Hallmark** (análisis, dirección y crítica). Es un documento: no hay pantallas construidas. Cuando se autorice la fase 1, los tokens de este archivo pasan a `src/styles/tokens.css` y cada pantalla se revisa con `sloplint --scope app` de Hallmark.

Fuentes: [S06](docs/02-DESIGN.md#s06) · [S07](docs/07-CHARACTERS.md#s07) · [S08](docs/07-CHARACTERS.md#s08) · [S18](docs/03-LEARNING.md#s18) · [S22](docs/05-VOICE.md#s22) · [S48](docs/02-DESIGN.md#s48) · [S49](docs/02-DESIGN.md#s49) · [S50](docs/02-DESIGN.md#s50) · [Refuerzo de visibilidad](docs/02-DESIGN.md#visibilidad) · [Calendario](docs/06-GAMIFICATION.md#calendario) · [Medallas](docs/06-GAMIFICATION.md#medallas) · [Tienda](docs/08-STORE.md#tienda) · [Inventario](docs/08-STORE.md#inventario) · [Recorridos V01–V09](docs/13-TESTING.md#recorridos).

## 0. Bloque de decisiones Hallmark

**Inferencias** (Hallmark pide preguntar material, público, uso y tono; el encargo ya los responde): público = adultos, incluidos mayores, que preparan la naturalización en sesiones cortas desde el móvil · uso = completar la siguiente lección y volver mañana · tono = lúdico y cálido sin infantilizar · ancla de color = #0A3161 con rojo, blanco y dorado de S06.

**Hallmark · v2.0.0**

- **Alcance** · pantallas de aplicación (`shape: app screen`), no una página de marketing. Género *playful*.
- **Tema** · *Hum*, repartido 1 de 3 (alternativas descartadas: *Arcade*, demasiado nocturno y retro para mayores; *Piste*, demasiado frío y anguloso). Se toma su material, no su paleta: papel crema con grano, cartulina que se hunde al pulsar, tinta azul oscura, un acento por función y un verde de crecimiento. La paleta se rehace sobre los colores de S06.
- **Pantalla firma** · la **ruta de Aprender** como un camino de fichas de cartulina sobre papel, con el águila posada junto al nodo actual. Es lo que la persona ve al abrir y lo que recordará.
- **Momento firma** · las palabras de la frase como **fichas que se iluminan** mientras la persona habla (seguimiento tipo karaoke de [S22](docs/05-VOICE.md#s22)). Es el «producto haciendo su trabajo» que Hallmark pide mostrar.
- **Estados** · cada vista dibuja normal, cargando, vacío, error, sin conexión, incompatible y permiso denegado (S49).
- **Material** · real: los 57 apartados, la paleta de S06, las 50 pantallas, los 9 recorridos. Imágenes: ninguna todavía (águila, personajes y avatares por diseñar). Ausente: preguntas oficiales verificadas, nombre del águila y de la moneda, ilustraciones.
- **Barrido** · no aplicable en esta fase (no hay CSS que analizar). Queda como criterio de cierre de cada pantalla en F1.

**Crítica previa (escala Hallmark 1–5)**: Filosofía 4 · Jerarquía 4 · Ejecución 3 · Especificidad 4 · Contención 4 · Variedad 4. La más débil es **Ejecución** (3), porque solo existe por escrito: depende de que el águila y las fichas se dibujen con oficio. Para subirla, la fase 1 empieza con un prototipo de la ruta y de la lección revisado con el *hero review* de Hallmark antes de construir el resto.

## 1. La idea

> **Estudiar civismo se siente como ir sumando fichas a un cuaderno propio, no como rellenar un formulario del gobierno.**

Es una postura que se puede discutir: renuncia a la estética institucional (sellos, serifas solemnes, banderas a sangre) que muchos productos de ciudadanía usan para parecer «oficiales». Aquí lo oficial se reconoce por una etiqueta de fuente y fecha de verificación, no por el decorado. Eso cumple S06 («no utilices sellos gubernamentales») y libera la interfaz para ser cálida.

Tres reglas de la idea:

1. **Una acción grande por pantalla.** En Aprender es «Continuar»; en una lección, «Comprobar»; en Resultados, «Seguir». Todo lo demás es secundario y más pequeño.
2. **El juego explica de dónde viene.** Cada moneda, XP, medalla u objeto muestra su motivo («+10 XP · Lección 3 completada»). Nunca aparece un premio sin origen ([S29](docs/06-GAMIFICATION.md#s29), [S33](docs/06-GAMIFICATION.md#s33)).
3. **Lo académico y lo lúdico no comparten color.** El dominio usa verde de crecimiento y barras; las recompensas usan dorado. Una persona puede ganar mucho XP sin que su barra de dominio se mueva, y lo ve ([S28](docs/09-ADAPTIVE.md#s28), principio 7 de [S04](docs/00-PROJECT.md#s04)).

**Qué se toma de Duolingo y qué no.** Se toma el patrón conceptual: ruta vertical, lecciones cortas, feedback inmediato en una hoja inferior, racha diaria, misiones y tienda. No se toma: verde lima como color de marca, búho, tipografía Feather, botones con su perfil exacto, sonidos, nombres (gemas, corazones, ligas con sus nombres) ni la composición de su ruta en zigzag con sus iconos. La ruta de Uncle Sam Says es un camino de cartulina con curvas suaves y paradas con forma propia (§ 5.3).

## 2. Color

Todos los colores pasan por tokens. Ningún componente escribe un hexadecimal. Contraste medido con la fórmula WCAG 2.x sobre el fondo indicado.

### 2.1 Marca (S06) y su papel

| Token | Claro | Oscuro | Para qué | Contraste |
| --- | --- | --- | --- | --- |
| `--brand-navy` | #0A3161 | #F3EEDF (se invierte como tinta) | Tinta principal, títulos, iconos | 11,77 sobre papel claro · 15,07 en oscuro |
| `--brand-red` | #B31942 | #FF6F8E | Un solo momento fuerte: llama de racha, nodo legendario | 6,10 sobre papel · 6,59 en oscuro |
| `--brand-gold` | #D9AE4E | #E6C063 | Recompensas: monedas, cofres, medallas | Tinta navy sobre dorado 6,23 |
| `--brand-white` | #FFFFFF | — | Solo en iconos de instalación y splash; las superficies usan papel crema | — |

### 2.2 Superficies y tinta

| Token | Claro | Oscuro | Notas |
| --- | --- | --- | --- |
| `--paper` | #F8F4EA | #0B1A2E | Fondo con grano SVG muy sutil (desactivable en gama baja) |
| `--paper-2` | #F1ECDF | #10223A | Bandas y barra superior |
| `--card` | #FFFDF7 | #132640 | Tarjetas y hojas |
| `--ink` | #0A3161 | #F3EEDF | Texto principal |
| `--ink-2` | #33445F | #D5DCE7 | Texto secundario (8,96) |
| `--muted` | #5A6478 | #A9B3C4 | Etiquetas y ayudas (5,42 / 8,27) |
| `--rule` | #DDD5C3 | #24395A | Bordes de 1px |
| `--edge` | #CFC5AE | #0A1424 | Canto inferior de la cartulina |

### 2.3 Acción, foco y enlaces

| Token | Claro | Oscuro | Notas |
| --- | --- | --- | --- |
| `--action` | #E2B547 | #E6C063 | Botón principal (tinta navy encima, 6,73 / 10,06) |
| `--action-edge` | #A07A22 | #9C7A26 | Canto de 5px del botón principal (3,61, no textual) |
| `--focus` | #1F5FBF | #8DB8FF | Anillo de foco de 3px y enlaces (5,55 / 8,68) |

El botón principal es dorado y no rojo ni azul: el azul ya es la tinta, y el rojo se reserva para un momento. Dorado también significa «premio», así que la acción principal lleva visualmente a recompensas, que es la promesa del producto. El foco azul sobre dorado mide 3,17, por encima del 3:1 que pide WCAG 2.2 para indicadores no textuales.

### 2.4 Estados semánticos (separados de la marca)

[S22](docs/05-VOICE.md#s22) sugiere rojo, verde, naranja, gris y azul para el seguimiento de palabras, y [S06](docs/02-DESIGN.md#s06) usa rojo y azul como marca (incidencia C02). Decisión: tokens semánticos propios, con tono distinto de la marca, y **siempre con símbolo y texto**.

| Estado | Token | Claro (texto / relleno) | Oscuro | Símbolo | Texto accesible |
| --- | --- | --- | --- | --- | --- |
| Correcto / coincide | `--ok` | #1B6E40 / #DDF2E3 | #6FD39A | ✓ | «correcta» |
| Incorrecto / diferente | `--bad` | #B42318 / #FCE4E1 | #FF8A7A | ✕ | «diferente: dijiste *live*» |
| Parcial / incierto | `--unsure` | #8A5A00 / #FBEFCF | #F2C35B | ? | «no estamos seguros» |
| Omitida | `--omit` | #5F6B7A, subrayado discontinuo | #A9B3C4 | – | «no se oyó» |
| Adicional | `--extra` | #1F5FBF | #8DB8FF | + | «palabra de más» |
| Pendiente | `--pending` | contorno `--rule` | contorno `--rule` | ninguno | «pendiente» |
| Dominio / crecimiento | `--grow` | #1F7A55 | #6FD39A | hoja | «dominado 82 de 100» |

`--bad` (#B42318, tono rojo-bermellón) y `--brand-red` (#B31942, carmesí) son distintos y nunca aparecen juntos: el rojo de marca no se usa en feedback de error. Un error nunca se muestra solo con color de fondo: la hoja de feedback incorrecto lleva título («Casi»), símbolo, la respuesta válida y la explicación.

### 2.5 Categorías educativas

Cada categoría de [S11](docs/04-CITIZENSHIP.md#s11) tiene un color de lomo y un pictograma propio (no emoji). El color nunca es la única pista.

| Categoría | Color | Pictograma |
| --- | --- | --- |
| Principios de la democracia | #3F6FB5 | columna |
| Sistema de gobierno | #2E5E8C | tres ramas |
| Derechos y responsabilidades | #7A4FB3 | mano alzada |
| Época colonial e independencia | #A0522D | pluma |
| Siglo XIX | #8C6D1F | locomotora |
| Historia moderna | #4A7C59 | radio |
| Geografía | #1E7F8C | río |
| Símbolos | #B31942 | estrella |
| Días festivos | #C27C0E | calendario |
| Mi estado | #2F8F5B | silueta de estado |
| Inglés (lectura, escritura, escucha, habla) | #5A6478 | libro, lápiz, oído, boca |

La clasificación definitiva se cierra tras verificar las categorías oficiales del banco 2025 ([CONTENT_SOURCES.md](CONTENT_SOURCES.md)).

## 3. Tipografía

**Decisión:** una sola familia para toda la interfaz latina y vietnamita, **Nunito** (OFL, variable 400–900, terminales redondeadas, cubre latín extendido y vietnamita), y **Noto Sans SC** para chino simplificado, cargada solo cuando el idioma es `zh`. Se descarta *Chillax*, la fuente del tema Hum, porque no hemos podido confirmar que cubra los diacríticos apilados del vietnamita; perder un idioma obligatorio ([S10](docs/01-ARCHITECTURE.md#s10)) pesa más que la personalidad de la letra. Verificar en F1 con una prueba de glifos y licencia antes de fijarla (ADR-009).

| Rol | Tamaño / interlínea | Peso | Uso |
| --- | --- | --- | --- |
| Display | 32/36 (móvil) · 40/44 (escritorio) | 800 | Celebraciones, número de racha, nivel |
| Título 1 | 26/32 | 800 | Encabezado de pantalla |
| Título 2 | 21/28 | 700 | Unidad, sección, ficha |
| Cuerpo grande | 19/28 | 600 | Pregunta de la lección (en inglés) |
| Cuerpo | 17/26 | 500 | Texto general (mínimo 16) |
| Etiqueta | 15/20 | 600 | Botones, pestañas, chips; minúscula de frase, sin espaciado añadido |
| Nota | 14/20 | 500 | Ayudas y metadatos (nunca información esencial) |

- Escala fija con razón ≈1,2 (regla de Hallmark para pantallas de aplicación). El tamaño base sube a 17px porque el público incluye adultos mayores (principio 8 de S04); el usuario puede llevarlo a 200% sin pérdida (texto configurable de S50).
- Cifras tabulares en contadores, saldo y estadísticas.
- Nunca mayúsculas con espaciado en etiquetas ni encabezados de tabla (suelo de Hallmark y legibilidad en cinco idiomas). Nunca una palabra en cursiva dentro de un título.
- **Pregunta oficial en inglés siempre visible y en su tipografía** sobre la traducción, que va debajo, en `--ink-2` y marcada «Traducción de ayuda» ([S10](docs/01-ARCHITECTURE.md#s10)).
- Chino: interlínea +10% y sin cursivas sintéticas. Vietnamita: interlínea mínima 1,45 para los diacríticos apilados. Los diseños admiten un 40% de expansión de texto (tagalo y español son los más largos).

## 4. Espacio, forma, profundidad

| Token | Valor | Notas |
| --- | --- | --- |
| Espaciado | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 | Rejilla de 4px; márgenes de pantalla 16 (móvil) y 24 (tablet) |
| `--radius-sheet` | 24px | Hojas inferiores y tarjetas grandes |
| `--radius-stock` | 16px | Botones de cartulina y fichas |
| `--radius-input` | 14px | Campos de texto |
| `--radius-pill` | 999px | Chips de la barra superior |
| `--shadow-card` | sombra suave desde arriba a la izquierda | Una sola dirección de luz en toda la app |
| `--edge-h` | 5px · 7px en hover · 1px al pulsar | Canto de cartulina de botones, nodos y fichas |
| Objetivos táctiles | mínimo 48×48 | WCAG 2.2 pide 24; se sube por el público |
| Contenedor | máximo 640px de columna de estudio | En escritorio crece el margen, no la columna |

Sin tarjeta dentro de tarjeta, sin vidrio, sin degradados morado-azul, sin emoji como icono. Iconografía propia de trazo redondeado de 2px a 24px, con relleno en estado activo.

## 5. Navegación y pantallas principales

### 5.1 Esqueleto móvil (S48)

```
┌──────────────────────────────────────┐
│ Sección 2 ▾ │ racha 12 │ 340 mon │ 5 vid │ Nv 7 │  barra superior: 5 chips, cada uno abre su vista
├──────────────────────────────────────┤
│                                      │
│           contenido de la vista      │
│                                      │
├──────────────────────────────────────┤
│ Aprender Practicar Misiones Tienda Perfil │  barra inferior: icono + nombre siempre visibles
└──────────────────────────────────────┘
```

(Bocetos de baja fidelidad: los corchetes marcan iconos e ilustraciones originales por dibujar; no se usan emoji como iconos.)

- **Barra superior**: sección actual (abre el selector de secciones), racha (abre **Calendario de rachas**), monedas (abre **Tienda**), vidas (solo si el flag `energy` está activo; si no, ese hueco lo ocupa el nivel, incidencia C03) y nivel/XP (abre el detalle de nivel). Cada chip tiene nombre accesible completo: «Racha: 12 días. Abrir calendario».
- **Barra inferior**: cinco destinos con icono y nombre, nunca solo icono. El destino activo combina relleno del icono, subrayado de 3px y peso del nombre.
- **Botón Language**: fijo en la bienvenida y en Configuración y siempre rotulado «Language» en inglés, como pide S09, con el idioma actual al lado («Language · Español»).

### 5.2 Mapa de accesos (refuerzo de visibilidad)

| Vista | Se abre desde | Pantalla S49 |
| --- | --- | --- |
| Ruta | Aprender (inicio) | 11 |
| Tienda | Tienda · chip de monedas | 28 |
| Inventario | Tienda (pestaña «Mis objetos») · Perfil · Resultados cuando se gana un objeto | 29 |
| Calendario de rachas | Chip de racha · Perfil | 33 (mes) y 34 (detalle de racha) |
| Medallas | Misiones (pestaña «Medallas») · Perfil | 27 (una sola colección) |
| Avatar | Perfil · Inventario («Probar en mi avatar») | 30 |

Ninguna de estas vistas es un modal: tienen ruta propia (`/store`, `/inventory`, `/streak`, `/medals`) para poder enlazarlas, volver con «Atrás» y abrirlas con teclado. Al cerrar cualquiera se vuelve al punto exacto de la ruta.

### 5.3 Aprender: la ruta (S18)

```
  Unidad 3 · Las tres ramas          [Guía ▸]
  Explica qué hace cada rama.
  ───────────────────────────────────
              ( ✓ )  completado
                 ╲
                ( ★ )  dominado
                 ╱
  [águila] ⟶ [ ▶ Continuar ]  ← nodo actual, mayor, con canto dorado
                 ╲
                ( ↻ )  necesita repaso · «Escucha»
                 ╱
              ( candado )  bloqueado · «Completa la unidad 3»
                 │
             [ cofre ]
```

- El camino es una tira de cartulina con curvas suaves; los nodos son fichas circulares de 64px (72px el actual) con canto inferior.
- **Siete estados sin depender del color** (S18):

| Estado | Forma y símbolo | Color | Texto en la ficha accesible |
| --- | --- | --- | --- |
| Bloqueado | ficha plana sin canto, candado | `--rule` / `--muted` | «Bloqueado. Falta: completar Unidad 3» |
| Disponible | ficha con canto, triángulo de inicio | `--card` con borde `--ink` | «Disponible» |
| En progreso | anillo de progreso alrededor | `--action` | «En progreso, 2 de 4» |
| Completado | marca ✓ | `--ok` | «Completado» |
| Necesita repaso | flecha circular + etiqueta de habilidad | `--unsure` | «Necesita repaso: escucha» |
| Dominado | hoja de crecimiento | `--grow` | «Dominado» |
| Legendario | estrella de cinco puntas con doble borde | `--brand-red` + `--brand-gold` | «Legendario» |

- Al abrir la app o volver de una lección, la ruta se desplaza al nodo actual (sin animación si hay movimiento reducido) y el foco del teclado va a «Continuar».
- El águila se posa a la izquierda del nodo actual, de 56px, y dice una frase corta sobre el siguiente paso. Nunca tapa un nodo.
- Encabezado de unidad pegajoso con nombre, objetivo y botón «Guía» (introducción, pantalla 13).
- Tocar un nodo abre una hoja con objetivo, requisito, duración estimada, habilidad que trabaja y botón «Empezar». Un nodo bloqueado explica qué falta, nunca «compra para desbloquear» (S18).
- Repaso y lecciones anteriores: botón flotante secundario «Repasar» (abre Practicar filtrado por la unidad).

### 5.4 Lección (S49)

```
┌──────────────────────────────────────┐
│ ✕   ▓▓▓▓▓▓▓░░░░░░░   5 vidas          │  salir · progreso · vidas si aplica
│                                      │
│ [águila] «Escucha y elige la respuesta.»│  personaje + instrucción en idioma de interfaz
│                                      │
│  What is the supreme law of the land? │  pregunta oficial en inglés · [oír] · [lento]
│  ¿Cuál es la ley suprema del país?    │  traducción de ayuda (ocultable)
│                                      │
│  [ The Constitution        ]          │  opciones: fichas de cartulina de 56px
│  [ The Declaration ...     ]          │
│  [ The Bill of Rights      ]          │
│                                      │
│ [         Comprobar          ]        │  acción única, deshabilitada hasta elegir
└──────────────────────────────────────┘
```

- **Hoja de feedback** que sube desde abajo: correcta (`--ok`, ✓, reacción breve del águila, sonido opcional) o incorrecta («Casi», ✕, tu respuesta, respuesta válida, explicación rápida con «Más» para la detallada, «Reintentar», «Reportar»). El botón de continuar ocupa el mismo sitio que «Comprobar».
- Ejercicio de voz: botón de micrófono de 72px con diez estados ([S21](docs/05-VOICE.md#s21)). «Escuchando» muestra ondas y el águila en pose de escucha; siempre hay un enlace visible «Prefiero escribir». El micrófono se apaga al salir.
- **Seguimiento de palabras**: cada palabra de la frase es una ficha. Mientras llegan parciales, las fichas se iluminan con un contorno discontinuo (provisional); el resultado final las rellena con el estado semántico y su símbolo (§ 2.4). Tocar una ficha la reproduce, muestra su significado y permite guardarla.

### 5.5 Resultados y entrega de recompensas

La pregunta clave del encargo: cómo se reflejan progreso, misiones y recompensas al terminar. Una secuencia fija, siempre omitible con «Saltar» y sin animación en movimiento reducido:

1. **Resultado académico primero**: precisión, aciertos, errores, tiempo, palabras practicadas y cambio de dominio por concepto (barra verde). Lo académico va antes que el premio (principio 7 de S04).
2. **Recompensas con su motivo**: «+10 XP · lección completada», «+5 monedas», barra de nivel que avanza. Si sube de nivel, pantalla de celebración (20).
3. **Misiones**: las misiones afectadas marcan su avance («2 de 3 lecciones hoy»). Si una se completa, muestra su premio y, si además cumple una medalla, enlaza su ficha ([refuerzo de medallas](docs/06-GAMIFICATION.md#medallas)).
4. **Racha**: si es la primera actividad válida del día, la llama del chip superior se enciende y aparece «Día 13 · Ver calendario».
5. **Objetos**: si hay cofre u objeto, «Abrir» (pantalla 21) y después «Está en tu Inventario · Ver».
6. **Siguiente paso**: «Seguir» vuelve a la ruta centrada en el siguiente nodo; «Practicar mis errores» abre la práctica individual sin penalización ([S43](docs/03-LEARNING.md#s43)).

Recargar o volver a abrir Resultados muestra la misma entrega (no repite premios: idempotencia de [ARCHITECTURE.md](ARCHITECTURE.md#5-ledger-de-recompensas)).

### 5.6 Tienda, Inventario, Calendario y Medallas

**Tienda (28)** · Saldo grande arriba con enlace «Movimientos», pestañas «Tienda / Mis objetos», categorías en chips desplazables, rejilla de fichas de 2 columnas. Cada ficha muestra imagen, nombre, precio y uno de cuatro estados con icono y texto: *disponible*, *bloqueado* (requisito en texto), *en propiedad*, *equipado*. La ficha abierta enseña la vista previa en el avatar o, para un protector, cuándo cubre un día. Confirmación con «Saldo antes 340 → después 290». Sin saldo: botón desactivado con explicación y sugerencia de cómo ganar monedas estudiando. Nunca dinero real, nunca cofres a la venta.

**Inventario (29)** · Filtros por categoría, estado vacío que explica cómo conseguir objetos, fichas con «Equipar / Quitar», consumibles con existencias («Protectores: 2»). Equipar actualiza el avatar de Perfil al instante.

**Calendario de rachas (33 y 34)** · Cabecera con racha actual en display, récord, objetivo de hoy, protectores disponibles y próximo hito (7, 14, 30…). Mes en rejilla de 7 columnas; cinco estados de día, cada uno con forma y texto: *hoy* (anillo), *estudiado* (ficha rellena con ✓), *protegido* (escudo), *sin actividad* (vacío, sin color de alarma), *futuro* (atenuado). Tocar un día explica qué actividad contó o qué protector se aplicó. Si hoy falta actividad: «Una lección de 3 minutos cuenta para hoy», sin culpa ni cuenta atrás ([S31](docs/06-GAMIFICATION.md#s31)).

**Medallas (27)** · Tres grupos: obtenidas, en progreso (barra y «te faltan 3»), pendientes (silueta y condición). Ficha con motivo, categoría, condición, progreso, nivel, rareza (texto + borde: común, especial, épica, legendaria), recompensa y fecha. Una sola colección, dos entradas.

### 5.7 Escritorio (≥ 1024px)

No se estira el móvil (S48). Tres columnas:

```
┌────────┬───────────────────────────┬──────────────────┐
│ Logo   │  Ruta (columna de 640px)  │ Racha y calendario │
│Aprender│                           │ Misiones de hoy    │
│Practicar│                          │ Recomendación      │
│Misiones│                           │ (águila)           │
│Tienda  │                           │ Accesos: Medallas, │
│Perfil  │                           │ Inventario, Stats  │
└────────┴───────────────────────────┴──────────────────┘
```

- Barra lateral izquierda de 240px con los cinco destinos (se contrae a iconos con nombre en tooltip y etiqueta accesible entre 768 y 1024px).
- Columna derecha de 320px con paneles que en móvil son vistas propias. La barra superior desaparece: sus indicadores pasan a la columna derecha.
- En lección, las columnas laterales se ocultan y el ejercicio se centra a 640px.
- Atajos de teclado: 1–4 para opciones, Intro para comprobar, Espacio para escuchar, Esc para salir con confirmación.

## 6. El águila y los personajes

### 6.1 Brief del águila (S07)

- **Quién es**: guía paciente y con humor seco, compañera de estudio adulta; nunca maestra que regaña. Nombre por decidir (G03); se configura en `content/characters/eagle.json`.
- **Silueta**: águila calva reconocible a 24px (cabeza blanca, pico dorado grande y redondeado, cuerpo azul marino). Proporciones de cabeza grande para expresividad, pero postura erguida y gestos de adulto. Sin sombrero de copa ni ropa de bandera de serie: Uncle Sam es otro personaje con diseño original.
- **Diferenciación**: nada de búho, nada de verde, nada de ojos enormes redondos de mascota infantil. Ojos almendrados, cejas muy expresivas (la emoción se lee en las cejas y las alas).
- **Rejilla de construcción**: formas simples en SVG por capas (cabeza, cejas, pico, cuerpo, alas) para animarse en Rive con huesos; versión estática SVG por emoción para gama baja y movimiento reducido.
- **Tamaños**: 24 (icono), 56 (ruta), 96 (lección), 160 (bienvenida y celebraciones).
- **19 emociones** (S08) agrupadas en 6 poses base para abaratar la animación: *reposo* (idle, neutral, esperando, descansando), *atención* (escuchando, concentrado, pensativo), *habla* (hablando, enseñando, saludando), *ánimo* (motivando, comprensivo, confundido), *alegría* (feliz, celebrando, aplaudiendo, orgulloso, sorprendido), *vuelo* (volando).
- **Reglas**: la animación nunca bloquea un botón ni retrasa el siguiente paso; cada animación tiene versión estática; las reacciones aleatorias usan el generador con semilla (C05).
- **Dónde aparece**: bienvenida y onboarding (160), ruta junto al nodo actual (56), lección (96, a la izquierda de la instrucción), feedback (reacción de 1 s), resultados, cofres, hitos de racha, regreso tras ausencia.

### 6.2 Reparto

| Personaje | Rol | Rasgo visual |
| --- | --- | --- |
| Águila | Guía principal | Navy, blanco, pico dorado |
| Profesora de historia | Historia | Gafas, archivador |
| Especialista en gobierno | Sistema de gobierno | Chaqueta, tres botones como las tres ramas |
| Profesor de inglés | Lectura y escritura | Lápiz tras la oreja |
| Coach de pronunciación | Habla | Auriculares |
| Personaje de vocabulario | Palabras | Tarjetero |
| Compañera de conversación | Diálogos | Taza de café |
| Entrevistador virtual | Simulador | Traje sobrio, tono profesional, sin uniforme ni escudo oficial |
| «Tío» inspirado en Uncle Sam | Hitos y celebraciones | Sombrero de copa reinterpretado, sin reproducir el cartel histórico |

Personas diversas en edad, origen y tono de piel. Se definen en JSON (id, rol, personalidad, estilo, expresiones, voz configurable).

## 7. Movimiento y sonido

| Token | Valor | Uso |
| --- | --- | --- |
| `--dur-micro` | 120ms | Pulsar cartulina, cambio de chip |
| `--dur-short` | 220ms | Hoja de feedback, cambio de pestaña |
| `--dur-celebrate` | ≤ 1200ms | Celebraciones (siempre omitibles) |
| `--ease-snap` | cubic-bezier(0.22, 1, 0.36, 1) | General |
| `--ease-spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | Solo botón principal y reacción del águila |

- Solo `transform` y `opacity`; nunca `transition: all`.
- `prefers-reduced-motion` y el ajuste «Animaciones» de la app muestran el estado final directamente; las celebraciones se convierten en una tarjeta fija con el mismo texto.
- Sonidos originales para los 9 eventos de S50, con control de volumen de voz y efectos por separado; nunca un sonido es la única señal de un resultado. Vibración opcional en acierto y error.
- La interfaz no se mueve sola mientras la persona lee: nada de carruseles automáticos.

## 8. Componentes y estados

Cada control tiene ocho estados: reposo, hover, foco visible (anillo de 3px instantáneo), pulsado, desactivado (con explicación cercana), cargando, éxito y error.

| Componente | Notas |
| --- | --- |
| Botón de cartulina (principal, secundario, terciario) | 56px de alto en móvil; canto de 5px que baja a 1px al pulsar |
| Chip indicador | 40px, pill, icono + número + nombre accesible |
| Ficha de ruta | 7 estados (§ 5.3) |
| Opción de respuesta | Ficha de 56px; seleccionada = borde de 3px `--ink` + check |
| Ficha de palabra | 7 estados de S22 (§ 2.4) |
| Botón de micrófono | 10 estados de S21 |
| Hoja inferior | Feedback, detalle de nodo, confirmación de compra |
| Barra de progreso | Lección (dorada), dominio (verde), nivel (navy) |
| Celda de calendario | 5 estados |
| Ficha de medalla | 3 estados × 4 rarezas |
| Ficha de tienda | 4 estados |
| Avatar | Capas SVG ordenadas; vista previa y comparación |
| Bloque de estado de pantalla | Cargando (esqueleto con la forma), vacío (qué va aquí y una acción), error (qué pasó y qué hacer), sin conexión (qué funciona sin red), incompatible (alternativa), permiso denegado (cómo volver a pedirlo y alternativa) |
| Sello de fuente | «Fuente: USCIS · verificado 12 nov 2026» en preguntas oficiales y datos gubernamentales; aviso si debe reverificarse |

## 9. Accesibilidad (WCAG 2.2 AA, S50)

- Contrastes medidos en § 2; ningún estado depende solo del color.
- Objetivos de 48px, foco siempre visible y nunca tapado por barras fijas (2.4.11).
- Arrastrar (ordenar palabras) siempre tiene alternativa de tocar en orden (2.5.7).
- Sin temporizadores por defecto; el formato 20 y la entrevista con tiempo son opcionales (C11).
- Lector de pantalla: la ruta es una lista ordenada de nodos con estado; los cambios de feedback se anuncian en una región `aria-live` educada; el seguimiento de palabras anuncia solo el resultado final, no cada parcial.
- Alternativas: quien no oye recibe transcripción y subtítulos de cada audio; quien no habla tiene escritura en lugar de voz sin perder avance; quien no ve bien usa zoom al 400% sin desplazamiento horizontal.
- Cinco idiomas: `lang` correcto por fragmento (la pregunta en inglés lleva `lang="en"` dentro de una interfaz en vietnamita).

## 10. Modo oscuro

Papel navy profundo (#0B1A2E), tinta crema, dorado más claro; los cantos de cartulina se convierten en sombra interior más oscura. El grano se reduce a la mitad. Se sigue la preferencia del sistema y se puede fijar en Configuración.

## 11. Rendimiento visual

Ilustraciones en SVG; Rive cargado bajo demanda solo en pantallas con personaje animado y nunca en la carga inicial; grano de papel como SVG `feTurbulence` en una sola capa fija (desactivado en «ahorro de datos» y gama baja); fuentes subconjuntadas por idioma. Presupuesto en [PLAN.md](PLAN.md#5-presupuesto-de-rendimiento).

## 12. Revisión crítica

| Decisión | Riesgo | Por qué se mantiene o qué la vigila |
| --- | --- | --- |
| Botón principal dorado | El dorado puede leerse como «premium/pago» | Nunca se asocia a dinero real; texto del botón siempre es la acción («Continuar») |
| Papel crema en vez de blanco | Puede parecer «antiguo» | Grano casi imperceptible, tipografía redondeada actual; probar con 5 usuarios mayores en F1 |
| Nunito en vez de Chillax | Menos personalidad | Cubre los cinco idiomas con una familia; la personalidad la aportan el águila y la cartulina |
| Águila en la ruta | Ruido visual | 56px, un solo personaje por pantalla, nunca sobre nodos |
| Cinco chips arriba | Saturación en móviles de 320px | En 320px el chip de sección se reduce a icono y el de nivel pasa a Perfil; prueba V09 |
| Celebraciones | Pueden alargar la sesión | Omitibles, ≤ 1,2 s, sin bloquear |
| Rojo de marca casi ausente | La identidad estadounidense pierde fuerza | Aparece en la llama de racha, legendarios, splash e icono; el navy y el águila cargan la identidad |

## 13. Pendiente para la fase autorizada

- Dibujar el águila (seis poses base) y validar reconocimiento a 24px.
- Prototipo de alta fidelidad de Ruta, Lección y Resultados, con el *hero review* de Hallmark y `sloplint --scope app` sobre su CSS.
- Prueba de glifos de Nunito y Noto Sans SC con textos reales de los cinco idiomas.
- Pruebas V01–V09 y lector de pantalla en iOS VoiceOver y Android TalkBack.
- Decidir nombre del águila, de la moneda y de los rangos (G03).
