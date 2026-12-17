# Importación de preguntas, incorporación de contenido y traducciones

## Dónde vive el contenido

| Archivo | Qué contiene |
| --- | --- |
| `src/content/banks/uscis-2008.json`, `uscis-2025.json` | Bancos oficiales de USCIS (100 y 128 preguntas). Generados desde `content-sources/uscis/*.md` |
| `src/content/exam-versions.json` | Versiones de examen y reglas (umbrales, 65/20, exenciones) |
| `src/content/government.json`, `officials.json` | Datos gubernamentales por estado y cargos federales con fechas de mandato |
| `src/content/course.demo.json`, `questions.demo.json` | Curso y preguntas de **demostración** (marcadas `demo`) |
| `src/i18n/locales/<idioma>.json` y `<idioma>.more.json` | Textos de la interfaz (el segundo, pantallas de carga diferida) |

## Importar o regenerar las preguntas oficiales

1. Guardar el texto oficial de USCIS (versión y revisión) en `content-sources/uscis/` como Markdown. Registrar archivo, versión, fecha de contraste y fuente en `CONTENT_SOURCES.md`.
2. `python3 -I scripts/content/build-uscis-banks.py` convierte la lista a JSON. Solo extrae lo que dice el documento: no inventa respuestas ni traducciones.
3. `npm run content:check` valida esquemas (Zod), referencias, coherencia y etiquetado de demo.

Reglas que valida el comando (S11, S52): una pregunta con `validationStatus: verified` necesita `source.url` y `lastVerifiedAt`; una pregunta oficial no puede quedar como `demo`; una respuesta variable (cargo que cambia) nunca está «verificada» sino resuelta por fecha; contenido demo no se marca verificado.

## Añadir una pregunta propia o derivada

Campos mínimos (ver `QuestionSchema` en `src/content/schema.ts`): `id` (`q.…`), `origin` (`official` o `derived`), `examVersionIds`, `category`/`subcategory`, `text`, `requiredAnswerCount`, `concepts` (respuestas aceptadas con variantes), `distractors`, `difficulty` 1-5, `source`, `lastVerifiedAt`, `validationStatus`, `compatibleExerciseTypes`. Traducciones de la pregunta y de la explicación van por idioma en `translations` y `explanation`; una traducción sin revisar no se presenta como oficial.

**Criterio de verdad:** nada se valida como correcto sin contrastarlo con la fuente oficial de esa versión. Los resultados de voz, los fallos técnicos y las recompensas nunca cambian el estado de verificación.

## Añadir una lección

Las lecciones y nodos de la ruta están en `course.demo.json` (`LessonSchema`). Cada ejercicio referencia preguntas por `id`; `KIND_NEEDS` en `src/engines/learning/exercises.ts` dice qué datos exige cada tipo de ejercicio. `npm run content:check` falla si falta alguno.

## Traducciones (en, es, zh, tl, vi)

- Inglés y español son el texto de referencia. **Chino simplificado, tagalo y vietnamita son borradores automáticos sin revisar** y la app los marca así. Antes de darlos por buenos, los revisa una persona hablante.
- Una clave nueva debe existir en los cinco idiomas con las mismas variables `{{…}}`. `npm run i18n:check` falla si no.
- Pantallas de carga diferida: sus textos en inglés y los demás idiomas van en `<idioma>.more.json`. Los scripts `scripts/i18n/add-f*.py` son históricos (añadían bloques por fase y son idempotentes); para cambios nuevos se puede editar el JSON directamente y pasar `npm run i18n:check`.
- No se traducen nombres propios oficiales (formularios, cargos) de forma que parezcan la versión oficial del examen.

## Actualización gubernamental

Procedimiento, plazos y flujo semanal de comprobación: `scripts/content/ACTUALIZAR-GOBIERNO.md`. Resumen: los cargos se guardan con fechas de mandato y de verificación; si pasan 45 días sin verificar o cambia el mandato, la app avisa y el flujo semanal lo señala. No se hace scraping automático.
