# Uncle Sam Says · Guía para Claude Code

**Alcance actual** · El [encargo inicial](START_PROMPT.md#encargo) autoriza análisis, grafo y propuesta escrita de diseño. Las órdenes de construcción de los apartados 56 y 57 se conservan para el inicio del desarrollo cuando el propietario lo solicite. En esta sesión termina con la entrega documental. Mantén intacta la PWA anterior.

## Lectura eficiente

1. Consulta [README.md](README.md), [TRACEABILITY.md](TRACEABILITY.md) y `PROGRESS.md` si existe. La fuente maestra está repartida en los 15 Markdown de `docs/`. Cada apartado tiene un único destino.
2. En la primera revisión, cubre los 57 apartados por bloques. Registra el último identificador comprobado antes de cambiar de bloque. Al retomar, abre solo los apartados afectados y sus referencias. Conserva condiciones, ejemplos, alternativas, restricciones y fases futuras.
3. Busca las skills `graphify` y `hallmark` de Claude Code y lee sus instrucciones locales. Para analizar los documentos en profundidad, usa `/graphify docs --mode deep` si la versión instalada lo admite. Proporciona a Hallmark el encargo visual del proyecto y el límite documental de esta sesión.
4. Usa Graphify para documentar dependencias y Hallmark para jerarquía, lenguaje visual y accesibilidad. Coteja sus conclusiones con el texto original. Si falta una herramienta, indica el efecto concreto y conserva el trabajo independiente.

## Criterios permanentes

- Producto nuevo con identidad propia. Limita [legacy-reference/](legacy-reference/LEEME.md) a las fuentes autorizadas en el apartado 2. Descarta su código, arquitectura e interfaz como base técnica.
- Prioriza la ruta interactiva de [Aprender](docs/03-LEARNING.md#s18), el águila y la práctica adaptativa. Mantén los cinco destinos principales, las vistas independientes de Tienda, Inventario, Calendario y Medallas, y la relación entre actividad, XP, monedas, misiones y recompensas. Revisa los [recorridos](docs/13-TESTING.md#recorridos).
- Conserva inglés, español, chino simplificado, tagalo y vietnamita. Contrasta por versión las preguntas, respuestas y reglas con fuentes oficiales antes de validarlas. Separa evidencia académica, resultados de voz, fallos técnicos y recompensas.
- Protege la privacidad. Mantén disponibles la práctica sin penalización y las alternativas sin micrófono o conexión. Reserva los servicios de pago para una autorización expresa.

## Continuidad

En `PROGRESS.md` anota alcance, apartados, decisiones, archivos, evidencias, bloqueos y siguiente paso. Distingue siempre cobertura documental de implementación probada.

Cuando se autorice el desarrollo, sigue [las fases y los entregables](docs/14-ROADMAP.md#s56). Mantén `PLAN.md`, `ARCHITECTURE.md`, `REQUIREMENTS_MATRIX.md`, `DATA_MODEL.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md`, `CONTENT_SOURCES.md`, `PROGRESS.md` y `CHANGELOG.md`. Desglosa cada apartado en requisitos comprobables y registra las pruebas realmente ejecutadas según [el apartado 55](docs/13-TESTING.md#s55).
