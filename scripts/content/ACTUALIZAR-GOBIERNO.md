# Actualizar los datos gubernamentales (S14)

Los cargos y respuestas que cambian con las elecciones están en `src/content/officials.json`. **No hay scraping**: cada dato se verifica a mano con fuentes oficiales y se publica junto con la app.

## Cuándo

- Cada lunes el flujo **Vigencia de datos gubernamentales** (`.github/workflows/officials-freshness.yml`) ejecuta `npm run content:fresh`. Falla, y GitHub avisa, si:
  - la última verificación (`verifiedAt`) tiene más de **45 días**, o
  - algún mandato empezó o terminó **después** de `verifiedAt` (puede haber cambiado alguien).
- También avisa, sin fallar, de cambios en los próximos 14 días y de mandatos pendientes.
- En local: `npm run content:fresh` (o `-- --today=2027-02-20` para simular otra fecha).

## Procedimiento manual

1. Abre el resumen del flujo (o ejecuta el comando) y anota los cargos señalados (`speaker`, `AL:governor`, `OH:senator1`…).
2. Busca cada cargo en **dos fuentes oficiales o de prensa fiable que coincidan** (whitehouse.gov, senate.gov, sitios de los gobiernos estatales, USCIS). Un mandato con una sola fuente se deja como `"status": "pending"`: no se usa para calificar.
3. En `officials.json`: añade o cierra el mandato con `startsOn`/`endsOn` (AAAA-MM-DD), `sources` (ids de la sección `sources`, añadiendo la fuente con nombre, URL y fecha) y, si la fecha es estimada, `startUncertain`/`endUncertain` (±7 días no se califica).
4. Actualiza `versionId`, `publishedAt` y `verifiedAt` con la fecha de hoy. **No** pongas `verifiedAt` de hoy si no has comprobado todos los cargos señalados.
5. `npm run check` (valida esquema y casos con fecha) y `npm run content:fresh`.
6. Abre un PR. El historial de aprendizaje no se toca: las preguntas se identifican por id, no por la respuesta.

## Si falta el dato

Déjalo `pending`. La app no califica esa pregunta y muestra un aviso: nunca se inventa un funcionario.

## Futuro

Integraciones con APIs oficiales o servicios confiables pueden generar `officials.json` en un PR, siempre con la misma revisión.
