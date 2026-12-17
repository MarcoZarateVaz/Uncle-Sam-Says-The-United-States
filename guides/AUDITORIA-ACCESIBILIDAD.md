# Auditoría de accesibilidad (S50)

Fecha: 17 dic 2026. Alcance: comprobaciones **automáticas** repetibles en CI (`e2e/a11y-audit.spec.ts`, `e2e/v01.spec.ts`, `e2e/voice.spec.ts`). **No sustituye** una prueba con lector de pantalla real: esa parte sigue pendiente y está en [COMPATIBILIDAD-E-INSTALACION.md](COMPATIBILIDAD-E-INSTALACION.md) (pasos 11 a 13).

## Qué se comprueba y con qué resultado

| Comprobación | Cómo | Resultado |
| --- | --- | --- |
| Reglas WCAG 2.0, 2.1 y 2.2 niveles A y AA (axe-core) en **31 pantallas** (ruta, práctica, entrevista, misiones, medallas, rachas, estadísticas, tienda, inventario, avatar, perfil, mi estado, fuentes, instalación, ayuda, reportes, ajustes, voz, audio, datos, notificaciones y «Actualizaciones»), en móvil y escritorio | `a11y-audit.spec.ts`, primera prueba | 0 infracciones |
| Reflujo a 320 px con texto «Muy grande» y movimiento reducido en 8 pantallas | segunda prueba | Sin scroll horizontal |
| Teclado: 30 pulsaciones de Tab en Practicar, todos los elementos enfocables muestran indicador de foco (contorno o sombra) y se recorren más de 8 elementos distintos | tercera prueba | Correcto |
| Ruta de aprendizaje a 320, 360 y 412 px sin nodos ni textos fuera de la pantalla | `path-layout.spec.ts` | Correcto (se corrigió un fallo real: nodos con desplazamiento negativo) |
| Onboarding, una lección y bienvenida | `v01.spec.ts` | 0 infracciones |
| Estados de voz con color, símbolo y texto (no solo color) | `voice.spec.ts` | 0 infracciones |

## Lo que la automatización no puede decir

- Si el orden de lectura y los nombres de los controles **tienen sentido** para quien usa un lector de pantalla (TalkBack, VoiceOver, NVDA).
- Si los avisos dinámicos (`role="status"`, `aria-live`) se anuncian en el momento oportuno.
- La calidad de las traducciones al chino, tagalo y vietnamita leídas por voz sintética.
- Contraste en estados que axe no alcanza (por ejemplo, el águila animada o los gráficos), el tamaño de los objetivos táctiles en dispositivos reales y el comportamiento con zoom del sistema.
- Usabilidad real con personas que usan tecnologías de apoyo.

## Estado de S50-R02

«Implementada parcialmente»: cobertura automática completa de las pantallas; falta la auditoría humana con lector de pantalla. Se cierra cuando la lista de compatibilidad se complete en dispositivos reales y se corrijan los hallazgos.
