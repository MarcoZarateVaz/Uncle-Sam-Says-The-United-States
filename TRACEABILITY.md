# Índice de trazabilidad · Uncle Sam Says v0.1

[Guía del paquete](README.md) · [Encargo inicial](START_PROMPT.md#encargo) · [Fusión con v16](#fusion) · [Integridad](#integridad)

**Cobertura documental** · 57 de 57 apartados. **Estado de implementación en esta entrega** · Pendiente para todas las filas. Las comprobaciones son propuestas de aceptación. El desarrollo y las pruebas de la PWA corresponden a fases posteriores.

El número de archivo identifica el módulo y enlaza con el original. Los cruces son relaciones de lectura seleccionadas para esta edición. Una comprobación ilustra un punto de control y se complementa con todos los requisitos del apartado enlazado.

Para la futura `REQUIREMENTS_MATRIX.md`, desglosa cada fila en requisitos individuales, por ejemplo `S38-R01`. Conserva el ID padre e incluye módulo, archivo de implementación, estado, prueba, dependencia, limitación y evidencia. Usa los estados del [apartado 55](docs/13-TESTING.md#s55).

[01–10 · Fundamentos](#grupo01) · [11–20 · Enseñanza](#grupo11) · [21–28 · Voz y dominio](#grupo21) · [29–38 · Juego y tienda](#grupo29) · [39–47 · Práctica y operación](#grupo39) · [48–57 · Diseño y entrega](#grupo48)

<a id="grupo01"></a>

## 01–10 · Fundamentos y personalización

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S01](docs/00-PROJECT.md#s01) · Equipo y responsabilidades | [00-PROJECT.md](docs/00-PROJECT.md) | [03](docs/00-PROJECT.md#s03), [55](docs/13-TESTING.md#s55) | Identificar responsables del contenido, accesibilidad, diseño, voz y pruebas, con entregables revisables. | Autoría y recursos originales. |
| [S02](docs/00-PROJECT.md#s02) · Alcance de la versión anterior | [00-PROJECT.md](docs/00-PROJECT.md) | [11](docs/04-CITIZENSHIP.md#s11), [51](docs/10-PWA.md#s51) | Cotejar cada extracción de v16 con la lista permitida y registrar lo que falta por importar. | La referencia histórica requiere revisión. |
| [S03](docs/00-PROJECT.md#s03) · Objetivo y visión | [00-PROJECT.md](docs/00-PROJECT.md) | [16](docs/03-LEARNING.md#s16), [40](docs/03-LEARNING.md#s40) | Describir un recorrido desde comprender una pregunta hasta contestarla oralmente y sin pistas en una entrevista. | Conservar la práctica de inglés y de civismo. |
| [S04](docs/00-PROJECT.md#s04) · Principios del producto | [00-PROJECT.md](docs/00-PROJECT.md) | [28](docs/09-ADAPTIVE.md#s28), [32](docs/06-GAMIFICATION.md#s32), [50](docs/02-DESIGN.md#s50) | Comprobar que el usuario puede seguir estudiando tras un error técnico, con accesibilidad y a su ritmo. | La estimación académica tiene límites. |
| [S05](docs/01-ARCHITECTURE.md#s05) · Arquitectura tecnológica | [01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) | [51](docs/10-PWA.md#s51), [52](docs/01-ARCHITECTURE.md#s52), [54](docs/01-ARCHITECTURE.md#s54) | Trazar el flujo de un ejercicio desde la interfaz hasta la persistencia y justificar los adaptadores externos. | Alojamiento estático y dependencias compatibles. |
| [S06](docs/02-DESIGN.md#s06) · Identidad y dirección visual | [02-DESIGN.md](docs/02-DESIGN.md) | [07](docs/07-CHARACTERS.md#s07), [48](docs/02-DESIGN.md#s48) | Revisar nombre, iconos y modos de color en bienvenida e instalación. Identificar el producto como independiente. | Evitar confusión con organismos oficiales. |
| [S07](docs/07-CHARACTERS.md#s07) · Águila y personajes | [07-CHARACTERS.md](docs/07-CHARACTERS.md) | [08](docs/07-CHARACTERS.md#s08), [39](docs/03-LEARNING.md#s39) | Verificar cómo el águila guía, explica, reacciona al error y entrega una recompensa. Revisar el rol de cada personaje. | Diseños y voces configurables, con identidad propia. |
| [S08](docs/07-CHARACTERS.md#s08) · Emociones y animaciones | [07-CHARACTERS.md](docs/07-CHARACTERS.md) | [07](docs/07-CHARACTERS.md#s07), [50](docs/02-DESIGN.md#s50) | Relacionar los eventos de aprendizaje con las reacciones del personaje y revisar su alternativa con movimiento reducido. | La animación debe dejar avanzar. |
| [S09](docs/02-DESIGN.md#s09) · Bienvenida y perfil inicial | [02-DESIGN.md](docs/02-DESIGN.md) | [10](docs/01-ARCHITECTURE.md#s10), [13](docs/04-CITIZENSHIP.md#s13), [37](docs/08-STORE.md#s37) | Omitir diagnóstico, elegir idioma y meta y reabrir el perfil. Comprobar que la ruta se puede ajustar. | Datos personales opcionales cuando proceda. |
| [S10](docs/01-ARCHITECTURE.md#s10) · Cinco idiomas | [01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) | [09](docs/02-DESIGN.md#s09), [23](docs/05-VOICE.md#s23), [46](docs/11-REPORTS.md#s46) | Cambiar entre los cinco idiomas y mantener el original en inglés. Probar formatos, preferencias y claves ausentes. | Distinguir traducciones de formulaciones oficiales. |

<a id="grupo11"></a>

## 11–20 · Contenido y enseñanza

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S11](docs/04-CITIZENSHIP.md#s11) · Banco cívico y versiones | [04-CITIZENSHIP.md](docs/04-CITIZENSHIP.md) | [12](docs/04-CITIZENSHIP.md#s12), [14](docs/04-CITIZENSHIP.md#s14), [15](docs/03-LEARNING.md#s15) | Contrastar el banco de 128 con las fuentes oficiales. Probar faltantes, duplicados e incompatibilidades de versión. | Validación de contenido y vigencia pendientes. |
| [S12](docs/04-CITIZENSHIP.md#s12) · Respuestas válidas y conceptos | [04-CITIZENSHIP.md](docs/04-CITIZENSHIP.md) | [11](docs/04-CITIZENSHIP.md#s11), [20](docs/03-LEARNING.md#s20) | En una pregunta que exige dos conceptos, repetir uno con otra formulación. Comprobar que cuenta una sola vez. | Variantes admitidas según la fuente. |
| [S13](docs/04-CITIZENSHIP.md#s13) · Mi estado | [04-CITIZENSHIP.md](docs/04-CITIZENSHIP.md) | [09](docs/02-DESIGN.md#s09), [14](docs/04-CITIZENSHIP.md#s14) | Cambiar de estado y comprobar capital, gobernador y senadores. Confirmar que el representante depende del perfil. | Puede faltar el representante o su verificación. |
| [S14](docs/04-CITIZENSHIP.md#s14) · Información gubernamental | [04-CITIZENSHIP.md](docs/04-CITIZENSHIP.md) | [11](docs/04-CITIZENSHIP.md#s11), [13](docs/04-CITIZENSHIP.md#s13), [51](docs/10-PWA.md#s51) | Actualizar un cargo, consultar la fecha sin conexión y confirmar que se conserva el historial no afectado. | La vigencia puede cambiar. |
| [S15](docs/03-LEARNING.md#s15) · Explicaciones educativas | [03-LEARNING.md](docs/03-LEARNING.md) | [11](docs/04-CITIZENSHIP.md#s11), [19](docs/03-LEARNING.md#s19), [25](docs/09-ADAPTIVE.md#s25) | Seguir un concepto desde su explicación revisada hasta una microlección, el vocabulario y un ejercicio derivado. | El material complementario debe identificarse. |
| [S16](docs/03-LEARNING.md#s16) · Estructura del aprendizaje | [03-LEARNING.md](docs/03-LEARNING.md) | [15](docs/03-LEARNING.md#s15), [17](docs/03-LEARNING.md#s17), [18](docs/03-LEARNING.md#s18) | Recorrer la jerarquía desde curso hasta conceptos y revisar requisitos, unidades y objetivos de las secciones. | La estructura debe admitir otros cursos. |
| [S17](docs/03-LEARNING.md#s17) · Dificultad progresiva | [03-LEARNING.md](docs/03-LEARNING.md) | [16](docs/03-LEARNING.md#s16), [20](docs/03-LEARNING.md#s20), [28](docs/09-ADAPTIVE.md#s28) | Seguir un concepto por las ocho etapas y comprobar cómo cambian las ayudas y la producción exigida. | El dominio requiere evidencia suficiente. |
| [S18](docs/03-LEARNING.md#s18) · Ruta visual de aprendizaje | [03-LEARNING.md](docs/03-LEARNING.md) | [16](docs/03-LEARNING.md#s16), [28](docs/09-ADAPTIVE.md#s28), [34](docs/06-GAMIFICATION.md#s34), [48](docs/02-DESIGN.md#s48) | Reabrir en el nodo actual, distinguir los siete estados y comprobar qué permite avanzar o volver a repasar. | El progreso académico determina el desbloqueo. |
| [S19](docs/03-LEARNING.md#s19) · Lecciones y ejercicios | [03-LEARNING.md](docs/03-LEARNING.md) | [15](docs/03-LEARNING.md#s15), [17](docs/03-LEARNING.md#s17), [20](docs/03-LEARNING.md#s20) | Revisar los 25 formatos y generar actividades distintas con un concepto, sus instrucciones, evaluación y alternativas. | Algunos formatos dependen del dispositivo. |
| [S20](docs/03-LEARNING.md#s20) · Evaluación de respuestas | [03-LEARNING.md](docs/03-LEARNING.md) | [12](docs/04-CITIZENSHIP.md#s12), [19](docs/03-LEARNING.md#s19), [22](docs/05-VOICE.md#s22) | Contrastar negación, respuesta incompleta, ambigüedad y fallo técnico en distintas modalidades. | Las reglas dependen de la habilidad evaluada. |

<a id="grupo21"></a>

## 21–28 · Voz, vocabulario y dominio

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S21](docs/05-VOICE.md#s21) · Reconocimiento de voz | [05-VOICE.md](docs/05-VOICE.md) | [20](docs/03-LEARNING.md#s20), [24](docs/05-VOICE.md#s24), [53](docs/12-SECURITY.md#s53) | Denegar permiso, cancelar y salir durante una grabación. Comprobar el apagado del micrófono y la alternativa escrita. | Permisos y disponibilidad reales. |
| [S22](docs/05-VOICE.md#s22) · Seguimiento palabra a palabra | [05-VOICE.md](docs/05-VOICE.md) | [20](docs/03-LEARNING.md#s20), [21](docs/05-VOICE.md#s21), [25](docs/09-ADAPTIVE.md#s25) | Alinear «lives» con «live», revisar adiciones y omisiones y permitir que cambie una transcripción parcial. | La fonética precisa requiere un proveedor apto. |
| [S23](docs/05-VOICE.md#s23) · Síntesis de voz | [05-VOICE.md](docs/05-VOICE.md) | [10](docs/01-ARCHITECTURE.md#s10), [21](docs/05-VOICE.md#s21), [24](docs/05-VOICE.md#s24) | Repetir una palabra, variar velocidad, cambiar de pantalla e iniciar escucha sin recoger la voz de la aplicación. | Las voces instaladas varían. |
| [S24](docs/05-VOICE.md#s24) · Proveedores y compatibilidad de voz | [05-VOICE.md](docs/05-VOICE.md) | [21](docs/05-VOICE.md#s21), [23](docs/05-VOICE.md#s23), [51](docs/10-PWA.md#s51) | Probar detección de capacidades en navegador y PWA instalada, con y sin conexión. Verificar la salida por texto. | Servicios comerciales sujetos a infraestructura segura. |
| [S25](docs/09-ADAPTIVE.md#s25) · Vocabulario personal | [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | [15](docs/03-LEARNING.md#s15), [22](docs/05-VOICE.md#s22), [27](docs/09-ADAPTIVE.md#s27) | Guardar una palabra difícil, localizarla, escucharla y comprobar su historial por habilidad y próximo repaso. | Un acierto aislado aporta evidencia limitada. |
| [S26](docs/09-ADAPTIVE.md#s26) · Aprendizaje adaptativo | [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | [20](docs/03-LEARNING.md#s20), [25](docs/09-ADAPTIVE.md#s25), [28](docs/09-ADAPTIVE.md#s28) | Comparar dos historiales de errores y justificar en cada caso la práctica que recomienda el motor local. | Distinguir incidencias técnicas de debilidades. |
| [S27](docs/09-ADAPTIVE.md#s27) · Repetición espaciada | [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | [25](docs/09-ADAPTIVE.md#s25), [26](docs/09-ADAPTIVE.md#s26), [51](docs/10-PWA.md#s51) | Fallar un concepto estudiado y comprobar cómo cambia la siguiente revisión sin conexión. Identificar el material nuevo. | Intervalos ilustrativos sujetos al desempeño. |
| [S28](docs/09-ADAPTIVE.md#s28) · Dominio y preparación | [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | [20](docs/03-LEARNING.md#s20), [27](docs/09-ADAPTIVE.md#s27), [44](docs/11-REPORTS.md#s44) | Variar el XP manteniendo fija la evidencia académica. Revisar el desglose y el estado de evidencia insuficiente. | Indicador orientativo, sin garantía de aprobación. |

<a id="grupo29"></a>

## 29–38 · Juego, medallas y tienda

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S29](docs/06-GAMIFICATION.md#s29) · Experiencia y bonificaciones | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [19](docs/03-LEARNING.md#s19), [30](docs/06-GAMIFICATION.md#s30), [52](docs/01-ARCHITECTURE.md#s52) | Reabrir una lección ya premiada y conciliar el XP con una única transacción para su clave. | Los valores propuestos son configurables. |
| [S30](docs/06-GAMIFICATION.md#s30) · Niveles y ascensos | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [28](docs/09-ADAPTIVE.md#s28), [29](docs/06-GAMIFICATION.md#s29), [37](docs/08-STORE.md#s37) | Cruzar un umbral y comprobar barra, historial, recompensa y siguiente nivel en la curva de hasta 100 niveles. | El nivel general respeta el acceso académico. |
| [S31](docs/06-GAMIFICATION.md#s31) · Rachas, calendario y protectores | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [33](docs/06-GAMIFICATION.md#s33), [38](docs/08-STORE.md#s38), [51](docs/10-PWA.md#s51) | Revisar día local, medianoche, cambio horario, protección y reapertura offline. Conciliar racha, récord e historial. | Actividad mínima configurable. |
| [S32](docs/06-GAMIFICATION.md#s32) · Vidas y práctica libre | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [21](docs/05-VOICE.md#s21), [43](docs/03-LEARNING.md#s43), [54](docs/01-ARCHITECTURE.md#s54) | Agotar vidas, practicar libremente y probar el modo desactivado. Comprobar el saldo tras un fallo de voz. | Sistema opcional, con alternativas para estudiar. |
| [S33](docs/06-GAMIFICATION.md#s33) · Monedas y movimientos | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [29](docs/06-GAMIFICATION.md#s29), [34](docs/06-GAMIFICATION.md#s34), [38](docs/08-STORE.md#s38) | Conciliar un abono y una compra. Repetir la petición y comprobar el saldo y el identificador de movimiento. | Economía virtual en la primera versión. |
| [S34](docs/06-GAMIFICATION.md#s34) · Cofres y recompensas | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [18](docs/03-LEARNING.md#s18), [33](docs/06-GAMIFICATION.md#s33), [38](docs/08-STORE.md#s38) | Abrir un cofre, omitir la animación y cotejar el contenido con inventario, saldo e historial tras recargar. | Premios educativos ajenos a apuestas. |
| [S35](docs/06-GAMIFICATION.md#s35) · Misiones y desafíos | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [24](docs/05-VOICE.md#s24), [29](docs/06-GAMIFICATION.md#s29), [36](docs/06-GAMIFICATION.md#s36) | Avanzar dentro del periodo válido, revisar el vencimiento y repetir con micrófono incompatible. | Objetivos ajustados a las capacidades disponibles. |
| [S36](docs/06-GAMIFICATION.md#s36) · Logros, insignias y medallas | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [28](docs/09-ADAPTIVE.md#s28), [35](docs/06-GAMIFICATION.md#s35), [48](docs/02-DESIGN.md#s48) | Verificar una condición antes y después de cumplirla. Cotejar fecha, nivel, progreso y premio en Misiones y Perfil. | La obtención requiere evidencia real. |
| [S37](docs/08-STORE.md#s37) · Avatar y equipamiento | [08-STORE.md](docs/08-STORE.md) | [09](docs/02-DESIGN.md#s09), [30](docs/06-GAMIFICATION.md#s30), [38](docs/08-STORE.md#s38) | Previsualizar capas, cancelar, guardar y reabrir el avatar. Revisar compatibilidad y orden de accesorios. | El catálogo define desbloqueos y compatibilidades. |
| [S38](docs/08-STORE.md#s38) · Tienda e inventario | [08-STORE.md](docs/08-STORE.md) | [31](docs/06-GAMIFICATION.md#s31), [33](docs/06-GAMIFICATION.md#s33), [37](docs/08-STORE.md#s37), [51](docs/10-PWA.md#s51) | Consultar un artículo, comprarlo, equiparlo y reiniciar. Probar saldo insuficiente, doble confirmación y propiedad previa. | Respetar requisitos y acumulabilidad de cada objeto. |

<a id="grupo39"></a>

## 39–47 · Práctica, seguimiento y operación

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S39](docs/03-LEARNING.md#s39) · Conversaciones | [03-LEARNING.md](docs/03-LEARNING.md) | [07](docs/07-CHARACTERS.md#s07), [20](docs/03-LEARNING.md#s20), [23](docs/05-VOICE.md#s23) | Recorrer dos ramas de diálogo, solicitar repetición y recuperar el hilo tras una respuesta inesperada. | El flujo inicial usa árboles y respuestas predefinidas. |
| [S40](docs/03-LEARNING.md#s40) · Entrevista de naturalización | [03-LEARNING.md](docs/03-LEARNING.md) | [11](docs/04-CITIZENSHIP.md#s11), [24](docs/05-VOICE.md#s24), [41](docs/09-ADAPTIVE.md#s41) | Comparar modo realista y adaptativo. Revisar ayudas, versión, cierre, resultados y recomendaciones. | Reglas del examen sujetas a verificación oficial. |
| [S41](docs/09-ADAPTIVE.md#s41) · Rotación de preguntas | [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | [11](docs/04-CITIZENSHIP.md#s11), [26](docs/09-ADAPTIVE.md#s26), [40](docs/03-LEARNING.md#s40) | Repetir con la misma semilla e historial y comprobar selección, cobertura y tratamiento de preguntas poco vistas. | La simulación realista conserva su propio formato. |
| [S42](docs/03-LEARNING.md#s42) · Centro de práctica | [03-LEARNING.md](docs/03-LEARNING.md) | [25](docs/09-ADAPTIVE.md#s25), [27](docs/09-ADAPTIVE.md#s27), [43](docs/03-LEARNING.md#s43) | Entrar desde Practicar, escoger duración y revisar la recomendación según el historial y la habilidad más débil. | El modo contrarreloj queda como opción futura. |
| [S43](docs/03-LEARNING.md#s43) · Repaso individual sin penalización | [03-LEARNING.md](docs/03-LEARNING.md) | [20](docs/03-LEARNING.md#s20), [32](docs/06-GAMIFICATION.md#s32), [42](docs/03-LEARNING.md#s42) | Repetir un error desde resultados y comprobar vidas, evaluación original, historial y registro independiente. | Limitar la repetición de recompensas. |
| [S44](docs/11-REPORTS.md#s44) · Estadísticas y progreso | [11-REPORTS.md](docs/11-REPORTS.md) | [28](docs/09-ADAPTIVE.md#s28), [29](docs/06-GAMIFICATION.md#s29), [31](docs/06-GAMIFICATION.md#s31) | Cambiar el periodo y la habilidad, conciliar cifras con eventos y revisar el caso de perfil nuevo. | Estados vacíos cuando falten datos. |
| [S45](docs/11-REPORTS.md#s45) · Reportes, CSV y Google Sheets | [11-REPORTS.md](docs/11-REPORTS.md) | [51](docs/10-PWA.md#s51), [52](docs/01-ARCHITECTURE.md#s52), [53](docs/12-SECURITY.md#s53) | Crear reporte offline, exportar CSV y reintentar el envío. Comprobar la recepción antes de confirmar una sola fila. | Google Sheets es opcional. Una respuesta opaca deja el envío pendiente. |
| [S46](docs/11-REPORTS.md#s46) · Notificaciones | [11-REPORTS.md](docs/11-REPORTS.md) | [10](docs/01-ARCHITECTURE.md#s10), [31](docs/06-GAMIFICATION.md#s31), [45](docs/11-REPORTS.md#s45) | Configurar horario y categorías, desactivar avisos y distinguir los recordatorios del correo administrativo. | El dispositivo limita los avisos con la PWA cerrada. |
| [S47](docs/06-GAMIFICATION.md#s47) · Ligas y comunidad | [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | [29](docs/06-GAMIFICATION.md#s29), [53](docs/12-SECURITY.md#s53), [56](docs/14-ROADMAP.md#s56) | Comprobar que la versión local mantiene lo social desactivado o identifica la demostración. Revisar privacidad y adhesión voluntaria. | Expansión futura con infraestructura real. |

<a id="grupo48"></a>

## 48–57 · Diseño, calidad y entrega

| ID y apartado | Módulo y archivo | Cruces | Comprobación propuesta | Condición o límite |
| --- | --- | --- | --- | --- |
| [S48](docs/02-DESIGN.md#s48) · Diseño y navegación | [02-DESIGN.md](docs/02-DESIGN.md) | [06](docs/02-DESIGN.md#s06), [18](docs/03-LEARNING.md#s18), [49](docs/02-DESIGN.md#s49) | Recorrer los cinco destinos en móvil y escritorio, verificar los indicadores interactivos y conservar el foco visible. | Respetar las áreas seguras y ambos temas. |
| [S49](docs/02-DESIGN.md#s49) · Pantallas y flujo de lección | [02-DESIGN.md](docs/02-DESIGN.md) | [18](docs/03-LEARNING.md#s18), [19](docs/03-LEARNING.md#s19), [48](docs/02-DESIGN.md#s48) | Revisar las 50 pantallas, sus estados y los recorridos de acierto, error, reporte, resultados y siguiente actividad. | Aplicar incompatibilidad y permisos según contexto. |
| [S50](docs/02-DESIGN.md#s50) · Sonido, accesibilidad y rendimiento | [02-DESIGN.md](docs/02-DESIGN.md) | [08](docs/07-CHARACTERS.md#s08), [23](docs/05-VOICE.md#s23), [48](docs/02-DESIGN.md#s48) | Probar teclado, lector, ampliación, movimiento reducido y controles de sonido. Medir rendimiento en un dispositivo limitado. | Objetivo de accesibilidad WCAG 2.2 AA. |
| [S51](docs/10-PWA.md#s51) · Instalación, uso offline y persistencia | [10-PWA.md](docs/10-PWA.md) | [05](docs/01-ARCHITECTURE.md#s05), [52](docs/01-ARCHITECTURE.md#s52), [53](docs/12-SECURITY.md#s53) | Recuperar una sesión local, actualizar durante una lección y restaurar un respaldo válido. Rechazar uno inválido. | Requiere recursos locales previos y alternativas a funciones remotas. |
| [S52](docs/01-ARCHITECTURE.md#s52) · Modelo de datos | [01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) | [05](docs/01-ARCHITECTURE.md#s05), [11](docs/04-CITIZENSHIP.md#s11), [51](docs/10-PWA.md#s51) | Reorganizar contenidos y migrar versiones conservando IDs, progreso, relaciones y coherencia con los eventos. | Controlar integridad y versiones. |
| [S53](docs/12-SECURITY.md#s53) · IA, seguridad y privacidad | [12-SECURITY.md](docs/12-SECURITY.md) | [11](docs/04-CITIZENSHIP.md#s11), [21](docs/05-VOICE.md#s21), [45](docs/11-REPORTS.md#s45) | Revisar permisos, eliminación de datos y manejo del audio. Verificar que la IA respeta las respuestas oficiales. | Informar del procesamiento remoto y proteger secretos. |
| [S54](docs/01-ARCHITECTURE.md#s54) · Estructura y configuración | [01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) | [05](docs/01-ARCHITECTURE.md#s05), [29](docs/06-GAMIFICATION.md#s29), [52](docs/01-ARCHITECTURE.md#s52) | Localizar parámetros de recompensas y probar la desactivación de un módulo conservando su arquitectura. | Documentar las decisiones y sus motivos. |
| [S55](docs/13-TESTING.md#s55) · Pruebas y aceptación | [13-TESTING.md](docs/13-TESTING.md) | [49](docs/02-DESIGN.md#s49), [51](docs/10-PWA.md#s51), [57](docs/14-ROADMAP.md#s57) | Relacionar cada requisito con pruebas, estado y limitaciones. Registrar comprobaciones ejecutadas y resultados por fase. | Una pantalla visible por sí sola aporta evidencia parcial. |
| [S56](docs/14-ROADMAP.md#s56) · Fases y expansión | [14-ROADMAP.md](docs/14-ROADMAP.md) | [05](docs/01-ARCHITECTURE.md#s05), [47](docs/06-GAMIFICATION.md#s47), [55](docs/13-TESTING.md#s55) | Contrastar las fases 0 a 7 con el índice y ubicar explícitamente los módulos de largo plazo. | Las suscripciones requieren autorización posterior. |
| [S57](docs/14-ROADMAP.md#s57) · Entregables y continuidad | [14-ROADMAP.md](docs/14-ROADMAP.md) | [02](docs/00-PROJECT.md#s02), [55](docs/13-TESTING.md#s55), [56](docs/14-ROADMAP.md#s56) | Revisar los documentos de inicio, las guías y las evidencias exigidas para cada entrega autorizada. | La sesión de preparación se limita al alcance solicitado. |

<a id="fusion"></a>

## Los 14 elementos aprobados para la fusión con v16

Las entradas remiten a los requisitos del nuevo proyecto. La [guía histórica](legacy-reference/LEEME.md) delimita la consulta de archivos anteriores.

| Elemento | Apartados |
| --- | --- |
| Banco de 128 preguntas y verificación oficial | [S02](docs/00-PROJECT.md#s02) · [S11](docs/04-CITIZENSHIP.md#s11) · [S14](docs/04-CITIZENSHIP.md#s14) |
| Varias respuestas válidas y conceptos distintos | [S12](docs/04-CITIZENSHIP.md#s12) · [S20](docs/03-LEARNING.md#s20) |
| Gobernador, senadores, capital y representante según perfil | [S09](docs/02-DESIGN.md#s09) · [S13](docs/04-CITIZENSHIP.md#s13) · [S14](docs/04-CITIZENSHIP.md#s14) |
| Explicaciones para lecciones y vocabulario | [S15](docs/03-LEARNING.md#s15) · [S19](docs/03-LEARNING.md#s19) · [S25](docs/09-ADAPTIVE.md#s25) |
| Inglés, español, chino simplificado, tagalo y vietnamita | [S09](docs/02-DESIGN.md#s09) · [S10](docs/01-ARCHITECTURE.md#s10) · [S23](docs/05-VOICE.md#s23) |
| Progresión desde reconocimiento hasta producción oral | [S17](docs/03-LEARNING.md#s17) · [S21](docs/05-VOICE.md#s21) · [S22](docs/05-VOICE.md#s22) · [S28](docs/09-ADAPTIVE.md#s28) |
| Rotación inteligente de simulacros | [S40](docs/03-LEARNING.md#s40) · [S41](docs/09-ADAPTIVE.md#s41) |
| Repaso de preguntas y habilidades débiles | [S26](docs/09-ADAPTIVE.md#s26) · [S27](docs/09-ADAPTIVE.md#s27) · [S42](docs/03-LEARNING.md#s42) |
| Práctica individual sin penalización | [S32](docs/06-GAMIFICATION.md#s32) · [S43](docs/03-LEARNING.md#s43) |
| Reportes, Google Sheets, CSV y notificaciones | [S45](docs/11-REPORTS.md#s45) · [S46](docs/11-REPORTS.md#s46) · [S53](docs/12-SECURITY.md#s53) |
| Instalación, estudio offline y persistencia local | [S51](docs/10-PWA.md#s51) · [S52](docs/01-ARCHITECTURE.md#s52) |
| Nombre comercial Uncle Sam Says | [S02](docs/00-PROJECT.md#s02) · [S06](docs/02-DESIGN.md#s06) |
| Águila original como mascota educativa interactiva | [S07](docs/07-CHARACTERS.md#s07) · [S08](docs/07-CHARACTERS.md#s08) · [S09](docs/02-DESIGN.md#s09) |
| Identidad visual estadounidense y referencias cromáticas | [S06](docs/02-DESIGN.md#s06) · [S48](docs/02-DESIGN.md#s48) |

<a id="integridad"></a>

## Registro de cotejo

El bloque maestro se reproduce en UTF-8, con saltos de línea LF. La portada está en [00-PROJECT](docs/00-PROJECT.md#s00). Para recuperar el original, toma el texto que comienza justo después del salto de línea de cada comentario `<!-- USS BEGIN Snn -->` y termina justo antes de `<!-- USS END Snn -->`. Concatena S00 y S01 a S57 en orden numérico sin añadir separadores ni retirar espacios o líneas en blanco.

- Texto original reconstruible · **90.040 caracteres** y **92.306 bytes**.
- Huella SHA-256 del texto completo · `5b4ce9095905401a908e4e2f6779c5b8da4f66421a7e1413233d8fd1071091d3`.
- La tabla relaciona cada módulo con los fragmentos de origen. Las líneas corresponden a la numeración del bloque original, incluida la portada.

| Documento | Líneas del original por bloque | Caracteres originales |
| --- | --- | ---: |
| [00-PROJECT.md](docs/00-PROJECT.md) | S00 · 1–6, S01 · 7–44, S02 · 45–89, S03 · 90–135, S04 · 136–162 | 6315 |
| [01-ARCHITECTURE.md](docs/01-ARCHITECTURE.md) | S05 · 163–242, S10 · 510–571, S52 · 3150–3264, S54 · 3346–3483 | 8569 |
| [02-DESIGN.md](docs/02-DESIGN.md) | S06 · 243–303, S09 · 439–509, S48 · 2770–2844, S49 · 2845–2956, S50 · 2957–3028 | 8146 |
| [03-LEARNING.md](docs/03-LEARNING.md) | S15 · 865–922, S16 · 923–1003, S17 · 1004–1080, S18 · 1081–1132, S19 · 1133–1195, S20 · 1196–1247, S39 · 2218–2280, S40 · 2281–2358, S42 · 2399–2449, S43 · 2450–2489 | 13934 |
| [04-CITIZENSHIP.md](docs/04-CITIZENSHIP.md) | S11 · 572–670, S12 · 671–752, S13 · 753–814, S14 · 815–864 | 8471 |
| [05-VOICE.md](docs/05-VOICE.md) | S21 · 1248–1304, S22 · 1305–1396, S23 · 1397–1439, S24 · 1440–1506 | 6103 |
| [06-GAMIFICATION.md](docs/06-GAMIFICATION.md) | S29 · 1715–1766, S30 · 1767–1814, S31 · 1815–1863, S32 · 1864–1901, S33 · 1902–1954, S34 · 1955–2001, S35 · 2002–2057, S36 · 2058–2113, S47 · 2735–2769 | 7913 |
| [07-CHARACTERS.md](docs/07-CHARACTERS.md) | S07 · 304–373, S08 · 374–438 | 3194 |
| [08-STORE.md](docs/08-STORE.md) | S37 · 2114–2168, S38 · 2169–2217 | 1699 |
| [09-ADAPTIVE.md](docs/09-ADAPTIVE.md) | S25 · 1507–1565, S26 · 1566–1611, S27 · 1612–1659, S28 · 1660–1714, S41 · 2359–2398 | 5912 |
| [10-PWA.md](docs/10-PWA.md) | S51 · 3029–3149 | 2423 |
| [11-REPORTS.md](docs/11-REPORTS.md) | S44 · 2490–2553, S45 · 2554–2698, S46 · 2699–2734 | 5196 |
| [12-SECURITY.md](docs/12-SECURITY.md) | S53 · 3265–3345 | 1869 |
| [13-TESTING.md](docs/13-TESTING.md) | S55 · 3484–3590 | 2338 |
| [14-ROADMAP.md](docs/14-ROADMAP.md) | S56 · 3591–3747, S57 · 3748–3909 | 7958 |

[Volver a la guía del paquete](README.md)
