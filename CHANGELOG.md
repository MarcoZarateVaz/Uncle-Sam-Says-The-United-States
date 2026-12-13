# CHANGELOG

Formato basado en Keep a Changelog. Versiones del proyecto nuevo, desde cero (S57).

## [Sin publicar]

### Añadido · Fase 3 (voz y vocabulario)

- Escuchar preguntas y respuestas a velocidad normal o lenta, con elección de voz y velocidad.
- Ejercicios de escucha y habla en las lecciones; si el dispositivo no tiene voz o micrófono, se usan ejercicios escritos sin perder nada.
- Micrófono solo al pulsar, con estado visible, alternativa escrita y sin grabar audio; los fallos técnicos nunca cuentan como error.
- Comparación palabra a palabra (karaoke) con símbolo y texto además del color.
- Centro de práctica, diccionario personal con filtros y marcas, y diagnóstico de voz del dispositivo.

### Añadido · Fase 2 (gamificación)

- Ledger de premios idempotente: XP, monedas («Estrellas», nombre provisional), protectores y cofres se entregan una sola vez, también con recargas y varias pestañas.
- XP con bonificaciones y reglas contra el farmeo, 100 niveles con 10 rangos provisionales, rachas por día local con protectores e hitos, calendario de rachas accesible.
- Misiones diarias y semanales, colección de medallas progresivas, cofres con vista previa y animación omitible.
- Sonido y vibración opcionales; vidas preparadas detrás de una bandera desactivada.

### Añadido · Fase 1 (fundamentos)

- PWA instalable y sin conexión (Vite, React, TypeScript, Dexie, Workbox) para GitHub Pages.
- Onboarding (idioma, meta, examen, estado, perfil, avatar, diagnóstico opcional), ruta con 7 estados, lecciones con 6 formatos, resultados, perfil, Mi estado, configuración y gestión de datos.
- Interfaz en inglés, español, chino simplificado, tagalo y vietnamita (traducciones pendientes de revisión humana).
- Contenido de demostración claramente marcado; validación de contenido e idiomas; CI con pruebas unitarias, E2E y accesibilidad.

### Añadido · Fase 0 (documentación)

- Especificación maestra v0.1 importada sin cambios (57 apartados, huella verificada).
- Grafo de conocimiento de la especificación en `graphify-out/` y su generador en `scripts/spec-graph/`.
- ARCHITECTURE, DATA_MODEL, DESIGN_SYSTEM, REQUIREMENTS_MATRIX (245 requisitos), PLAN, ROADMAP, CONTENT_SOURCES, DECISIONS (16 ADR) y PROGRESS.

