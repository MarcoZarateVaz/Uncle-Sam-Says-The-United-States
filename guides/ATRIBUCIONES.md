# Licencias y atribuciones

Producto nuevo con identidad propia. No usa código, arquitectura ni interfaz de la PWA anterior (`legacy-reference/` solo conserva las fuentes autorizadas por el apartado 2).

## Código de la aplicación

El repositorio no declara todavía una licencia propia: **decisión pendiente del propietario** (sin ella, por defecto todos los derechos quedan reservados). Hasta entonces, no se redistribuye fuera del proyecto.

## Contenido

| Recurso | Origen | Condición |
| --- | --- | --- |
| Preguntas y respuestas del examen (2008 y 2025) | USCIS, documentos oficiales listados en `content-sources/uscis/` y `CONTENT_SOURCES.md` | Documentos del Gobierno de EE. UU.; se cita versión y fecha de contraste. La app no es un servicio oficial ni usa sellos del Gobierno |
| Cargos federales y estatales | Fuentes oficiales con fecha de verificación (`officials.json`, `government.json`) | Se actualizan con el procedimiento de vigencia gubernamental |
| Lecciones, ejercicios, explicaciones, textos de interfaz | Originales del proyecto | Los idiomas zh, tl y vi son borradores automáticos sin revisar |
| Contenido marcado `demo` | Original del proyecto | Solo para demostración; la app lo avisa |

## Tipografías y arte

| Recurso | Licencia | Dónde |
| --- | --- | --- |
| Nunito Variable (`@fontsource-variable/nunito`) | SIL OFL 1.1 | Se empaqueta en la app. Cobertura vietnamita: verificar con prueba de glifos (CONTENT_SOURCES) |
| Noto Sans SC | SIL OFL 1.1 | Pendiente de incorporar para chino simplificado |
| Águila y personajes | Originales del proyecto (SVG/CSS) | Diseño provisional |
| Rive (runtime) | MIT | Solo si se adopta; no está incluido |
| Efectos de sonido | Propios | Por crear |

## Material que no debe usarse

Sellos de USCIS o del Gobierno, la imagen histórica del cartel de Uncle Sam tal cual, recursos de Duolingo y cualquier traducción presentada como formulación oficial del examen (CONTENT_SOURCES §5).

## Dependencias

Lista completa con versiones y licencias en [INVENTARIO-DEPENDENCIAS.md](INVENTARIO-DEPENDENCIAS.md). Las dependencias de ejecución directas usan licencias permisivas (MIT, Apache-2.0, OFL-1.1). Las de desarrollo incluyen MPL-2.0 (p. ej. axe-core); no se redistribuyen con la app. Al añadir un paquete: comprobar licencia, regenerar el inventario y anotar aquí cualquier condición de atribución.
