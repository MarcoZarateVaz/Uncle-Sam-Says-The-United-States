# CONTENT_SOURCES · Fuentes de contenido

Registro de fuentes para [S02](docs/00-PROJECT.md#s02), [S11](docs/04-CITIZENSHIP.md#s11), [S13](docs/04-CITIZENSHIP.md#s13), [S14](docs/04-CITIZENSHIP.md#s14) y [S40](docs/03-LEARNING.md#s40). **Ningún dato de esta tabla está verificado todavía para uso en la app.** El estado pasa a *verificado* solo cuando alguien contrasta la fuente primaria, anota la fecha y guarda la evidencia.

Estados: `pendiente` · `en revisión` · `verificado` · `obsoleto`.

## 1. Contenido oficial del examen

| ID | Fuente | Qué aporta | Estado | Notas del análisis |
| --- | --- | --- | --- | --- |
| SRC-USCIS-2025 | USCIS · «128 Civics Questions and Answers (2025 version)», M-1778 (09/25) | Preguntas, respuestas oficiales, categorías, preguntas con respuesta dinámica | verificado el 16 dic 2026 contra el documento aportado (copia en `content-sources/uscis/`) | Banco `src/content/banks/uscis-2025.json`. 8 respuestas variables o locales siguen pendientes. No se contrastó en línea (uscis.gov bloqueado en el entorno) |
| SRC-FR-2025 | Federal Register, «Notice of Implementation of 2025 Naturalization Civics Test» (18 sep 2025) | Fecha de aplicación y reglas de administración | pendiente | [federalregister.gov](https://www.federalregister.gov/documents/2025/09/18/2025-18050/notice-of-implementation-of-2025-naturalization-civics-test) |
| SRC-USCIS-2008 | USCIS · «Civics Questions and Answers (2008 version)», rev. 08/21 | Banco anterior para solicitudes previas | verificado el 16 dic 2026 contra el documento aportado | Banco `src/content/banks/uscis-2008.json`. 10 respuestas variables o locales siguen pendientes |
| SRC-USCIS-6520 | USCIS · consideraciones 65/20 | Reglas por edad y años de residencia | parcial | Las 20 preguntas marcadas y «10 de 20, 6 correctas» salen de las dos listas. **50/20 y 55/15: contrastados el 17 dic 2026 con la hoja informativa oficial de USCIS** (https://uscis.gov/sites/default/files/document/fact-sheets/Fact-Sheet-Promoting-Citizenship-for-50-and-Older.pdf: 50+ años con 20+ de residencia, o 55+ con 15+, quedan exentos de las pruebas de inglés y hacen el examen de civismo en el idioma de su elección, con intérprete). **N-648 sigue sin contrastar**: uscis.gov rechazó el acceso desde el contenedor (instrucciones del formulario y capítulo 3 del Manual de Políticas); el texto de la app es solo informativo. Para cerrarlo, comprobar a mano https://uscis.gov/es/node/73874 y https://www.uscis.gov/n-648 y anotar fecha y edición (G06) |
| SRC-USCIS-ENG | USCIS · reading and writing vocabulary | Vocabulario de lectura y escritura | pendiente | Alimenta las secciones 7 y 9 de S16 |

**Lo que dicen fuentes secundarias (a confirmar con las primarias).** Según la nota del Federal Register y la cobertura de prensa de 2025 ([NBC News](https://www.nbcnews.com/data-graphics/new-citizenship-test-longer-uscis-civics-quiz-rcna230744), [ProLiteracy](https://proliteracy.org/news/what-to-know-about-the-2025-updates-to-the-us-citizenship-civics-test)), el test 2025 tiene un banco de 128 preguntas, el oficial pregunta hasta 20 y se aprueba con 12 correctas, y aplica a solicitudes N-400 presentadas a partir del 20 de octubre de 2025; las presentadas antes siguen con el test de 2008 (100 preguntas, hasta 10, aprobado con 6). Los números de aprobado (2008: 6 de 10; 2025: 12 de 20; 65/20: 6 de 10) ahora están cargados en `exam-versions.json` porque las propias listas oficiales de USCIS los declaran en su encabezado. La fecha de corte (20 oct 2025) viene del encargo del propietario y de la nota del Federal Register; no se contrastó en línea.

## 2. Datos gubernamentales

**Actualización 16 dic 2026**: los datos de cargos, gobernadores, senadores y capitales están ahora en `src/content/officials.json` con fuente, URL y fecha por mandato (17 fuentes registradas en el propio archivo). Las filas de abajo son el plan original; ver PROGRESS.md (Sesión 6) para lo verificado, lo pendiente y la excepción de los representantes.

| ID | Fuente | Qué aporta | Estado |
| --- | --- | --- | --- |
| SRC-SENATE | senate.gov · Senators | Senadores por estado | pendiente |
| SRC-HOUSE | house.gov · Find your representative | Herramienta oficial para que la persona identifique su representante (S13) | pendiente |
| SRC-GOVERNORS | Sitios oficiales de cada estado / National Governors Association | Gobernadores | pendiente |
| SRC-USAGOV | usa.gov | Capitales, presidente, vicepresidente, enlaces oficiales | pendiente |
| SRC-SUPREMECOURT | supremecourt.gov | Presidente del Tribunal Supremo | pendiente |
| SRC-SPEAKER | house.gov | Presidente de la Cámara | pendiente |

Cada valor se guarda con fuente, fecha de verificación e historial (`GovernmentDataVersion`). Sin scraping en tiempo de ejecución (S14).

## 3. Versión anterior (v16)

| Archivo | Uso autorizado (S02) | Estado |
| --- | --- | --- |
| `index.html`, `standalone.html` | Banco de 128, respuestas, categorías, traducciones, explicaciones WHY, reglas estatales, ejemplos de práctica | No incluido en el paquete |
| `manifest.webmanifest`, `sw.js` | Requisitos de instalación y offline (no su código) | No incluido |
| `README.md`, `VERSION.txt` | Contexto y procedencia | No incluido |
| `GOOGLE_SHEETS_SETUP.md`, `apps-script.gs` | Requisitos del flujo de reportes | No incluido |

El conector Graphify lista un repositorio `MarcoZarateVaz/Uncle-Sam-Says` que contiene `apps-script.gs`, `sw.js`, `standalone.html`, `manifest.webmanifest`, `README.md` y `GOOGLE_SHEETS_SETUP.md`. No se ha abierto su contenido. Ver ADR-016.

Al importar: registrar archivo, versión, elemento, ID estable, fuente oficial, fecha de contraste y estado ([legacy-reference/LEEME.md](legacy-reference/LEEME.md)).

## 4. Recursos de diseño y técnicos

| ID | Recurso | Licencia | Estado |
| --- | --- | --- | --- |
| SRC-FONT-NUNITO | Nunito (Google Fonts) | SIL OFL 1.1 | verificar cobertura vietnamita con prueba de glifos |
| SRC-FONT-NOTOSC | Noto Sans SC | SIL OFL 1.1 | pendiente |
| SRC-RIVE | Rive runtime | MIT (runtime) | verificar en F1 |
| SRC-SOUNDS | Efectos de sonido originales | Propios | por crear |

## 5. Material que no debe usarse

Sellos de USCIS o del Gobierno, la imagen histórica del cartel de Uncle Sam tal cual, recursos de Duolingo (búho, ilustraciones, sonidos, tipografía), y cualquier traducción presentada como formulación oficial del examen.
