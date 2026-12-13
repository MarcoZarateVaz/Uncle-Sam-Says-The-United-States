# PLAN · Uncle Sam Says v0.1

Plan de trabajo por fases, dependencias y decisiones reversibles. Fuente: [S56](docs/14-ROADMAP.md#s56), [S57](docs/14-ROADMAP.md#s57) y el [refuerzo de planificación](docs/14-ROADMAP.md). Calendario de producto en [ROADMAP.md](ROADMAP.md); requisitos en [REQUIREMENTS_MATRIX.md](REQUIREMENTS_MATRIX.md); estado actual en [PROGRESS.md](PROGRESS.md).

**Estado**: Fase 0 completada en documentación. **Nada de la PWA se programa hasta que el propietario lo autorice** (ADR-001).

## 1. Los 15 pasos previos de S57

| Paso | Dónde quedó |
| --- | --- |
| 1. Analizar la especificación | 57/57 apartados leídos; huella verificada; [GRAPH_REPORT.md](graphify-out/GRAPH_REPORT.md) |
| 2. Dependencias | § 2 de este plan y relaciones «depende de» del grafo |
| 3. Contenido anterior | No disponible en el paquete; posible repositorio v16 detectado (ADR-016) |
| 4. Arquitectura | [ARCHITECTURE.md](ARCHITECTURE.md) |
| 5. Modelo de datos | [DATA_MODEL.md](DATA_MODEL.md) |
| 6. Sistema visual | [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) |
| 7. Motor educativo | ARCHITECTURE § 4 y § 7 |
| 8. Motor de evaluación | ARCHITECTURE § 8 |
| 9. Gamificación | ARCHITECTURE § 5 y § 6, DATA_MODEL (ledger) |
| 10. Limitaciones reales de voz | ARCHITECTURE § 9, incidencia G07 |
| 11. Estrategia offline | ARCHITECTURE § 10 |
| 12. Reportes | ARCHITECTURE § 13, ADR-011 |
| 13. Fases | Este plan y ROADMAP.md |
| 14. Matriz de requisitos | REQUIREMENTS_MATRIX.md (245 requisitos) |
| 15. Decisiones iniciales | [DECISIONS.md](DECISIONS.md) (16 ADR) |

## 2. Dependencias y camino crítico

```
Fuentes oficiales verificadas (G02) ──┐
Archivos v16 autorizados (G01) ───────┼─► Banco y esquemas de contenido (S11, S12, S52) ─► Evaluación (S20)
                                      │                                                    │
Esqueleto PWA + Dexie + i18n (S05, S10, S51, S54) ─► Onboarding y Mi estado (S09, S13, S14) │
                                      │                                                    ▼
                                      └────────────────► Ruta + motor de ejercicios (S16–S19) ─► Lección completa (F1)
                                                                                                 │
                     Ledger idempotente (ADR-007) ─► XP, monedas, rachas, misiones, medallas (F2) ┤
                     Proveedores de voz + capacidades (S24) ─► ASR, TTS, alineación (F3)          │
                     Catálogo de objetos + ilustración del águila ─► Tienda, inventario, avatar (F4)
                     Historial de intentos suficiente ─► Adaptativo, SRS, dominio, entrevista (F5)
                     Endpoint del propietario (opcional) ─► Reportes Sheets (F6)
```

Camino crítico: **verificar el banco 2025 y las reglas del examen** → esquemas → evaluación → lección. Todo lo demás puede avanzar con datos de demostración identificados, pero F1 no se puede cerrar sin contenido verificado (S11, S57).

Bloqueos externos:

| Bloqueo | Afecta a | Quién lo resuelve | Mientras tanto |
| --- | --- | --- | --- |
| Lista oficial de 128 preguntas y respuestas | S11, S12, S15, S19 | Equipo de contenido con uscis.gov | Esquema + 5 preguntas de demostración marcadas `demo` |
| Reglas del test 2025 y transición | S09, S40 | Verificación oficial | `ExamRules` con `validationStatus: pending` |
| Funcionarios por estado | S13, S14 | Fuentes oficiales (senate.gov, house.gov, sitios de gobernadores) | Entrada manual del usuario; nunca valor inventado |
| Archivos de v16 | S02, S15, S45 | Propietario | Trabajo independiente del legado |
| Ilustración del águila y personajes | S07, S08, F4 | Ilustrador | SVG provisional sencillo, marcado como provisional |
| Nombres (águila, moneda, rangos) | S07, S30, S33 | Propietario | Claves de configuración provisionales |

## 3. Trabajo por fases

Cada fase termina con una app comprobable (S56) y con: pruebas, lint, tipos, build, revisión de documentación, actualización de la matriz y de PROGRESS.md, y regeneración del grafo (S55). Nada se marca «Implementada y probada» sin una prueba ejecutada.

### Fase 0 · Análisis y arquitectura · **completada en documentación**

Entregables de este PR. Queda abierto: verificación de fuentes (G02) y decisión sobre v16 (ADR-016).

### Fase 1 · Fundamentos

1. Proyecto Vite + React + TS estricto, ESLint (límites de capas), Prettier, Vitest, Playwright, GitHub Actions con despliegue a Pages.
2. Tokens de DESIGN_SYSTEM → `tokens.css`; componentes base con sus 8 estados; barra superior e inferior; escritorio con barra lateral.
3. Dexie (`uss-user` v1), repositorios, respaldo/importación/borrado, `navigator.storage.persist`.
4. PWA: manifest, SW `injectManifest`, instalación, offline, actualización diferida durante lección.
5. i18n con los cinco idiomas y CI de claves.
6. Esquemas de contenido + importador + validación en CI; banco verificado o demo marcado.
7. Onboarding completo (idioma, perfil, versión de examen, estado, meta, avatar básico, diagnóstico opcional).
8. Mi estado y datos gubernamentales versionados.
9. Ruta (7 estados), lección, 6 formatos iniciales de S19 (opción múltiple, V/F, multiselección, completar, ordenar, escrita), evaluación con las 5 políticas, resultados.
10. Navegación completa a las 50 pantallas (las de fases posteriores muestran un estado «Próximamente» honesto, sin datos simulados).

**Salida F1**: V01 y V09 (parcial) pasan; una persona completa onboarding y una lección offline en los cinco idiomas.

### Fase 2 · Gamificación

Ledger; XP y bonificaciones; niveles 1–100; rachas con calendario, protectores y día local; vidas con flag; monedas; cofres; misiones; medallas; sonido y háptica. **Salida**: V02, V03, V04, V05.

### Fase 3 · Voz e interacción

Proveedores y detección de capacidades; ASR con 10 estados; TTS con cola y exclusión mutua; alineación de palabras y fichas karaoke; vocabulario personal y diccionario; ejercicios auditivos y orales (formatos 9–16, 24). **Salida**: V08 y matriz de compatibilidad real (S24).

### Fase 4 · Personajes y personalización

Águila en Rive + SVG; motor de emociones; reparto; avatares por capas; tienda; inventario; equipamiento. **Salida**: V06, V07.

### Fase 5 · Aprendizaje avanzado

Adaptativo; FSRS; dominio y Readiness Score; centro de práctica (17 modos); práctica individual; conversaciones; simulador (10 modos); rotación con semilla; estadísticas. Formatos restantes de S19.

### Fase 6 · Operación y publicación

Reportes, CSV, adaptador Apps Script con confirmación verificable, notificaciones locales, flujo de actualización gubernamental en Actions, pruebas de compatibilidad, auditoría de accesibilidad, optimización, guías de S57.

### Fase 7 · Expansión

Backend, autenticación, sincronización, IA, evaluación fonética, Web Push, ligas, CMS, idiomas y cursos nuevos, apps nativas, modelo comercial con autorización.

## 4. Decisiones reversibles adoptadas

Resumen (detalle en DECISIONS.md): ledger idempotente, motores puros, FSRS, Rive, BrowserRouter, Nunito, colores semánticos, XP de misiones excluido, confirmación verificable de reportes, día local, actividad mínima de un día válido = una lección o repaso completado o 5 minutos efectivos (G05), vidas solo en evaluaciones de unidad y desafíos (G08), lección perfecta = 15 XP en total (G09), temporizadores apagados por defecto (C11).

## 5. Presupuesto de rendimiento

Objetivos medibles que S50 pide fijar (G04), medidos en Lighthouse móvil con CPU ×4 y en un Android de gama baja real:

| Métrica | Objetivo |
| --- | --- |
| JS inicial comprimido (shell + ruta) | ≤ 170 KB |
| LCP en 4G lenta | ≤ 2,5 s |
| INP | ≤ 200 ms |
| CLS | ≤ 0,05 |
| Tiempo hasta interactivo offline (segunda visita) | ≤ 1,5 s |
| Rive + personaje | cargado tras la interacción, ≤ 150 KB por personaje |
| Fuentes por idioma | ≤ 60 KB latín · subconjunto chino por demanda |
| Memoria tras 10 lecciones seguidas | sin crecimiento sostenido (micrófono y audio liberados) |
| Accesibilidad Lighthouse | 100 + axe sin errores |

## 6. Riesgos

| Riesgo | Probabilidad | Mitigación |
| --- | --- | --- |
| Web Speech no reconoce tagalo o vietnamita en todos los navegadores | Alta | Respuesta escrita siempre; misiones sin voz para esos perfiles; documentar matriz real |
| iOS limita reconocimiento de voz en PWA instalada | Media | Detección de capacidad y texto; probar en F3 |
| Usuarios borran datos del navegador y pierden progreso | Media | `storage.persist`, recordatorio de respaldo, exportación sencilla |
| Contenido oficial cambia | Alta (datos de funcionarios) | Datos versionados con fecha, aviso de reverificación, CI de antigüedad |
| La gamificación eclipsa el aprendizaje | Media | Resultado académico antes que premios; dominio independiente; revisión anti-manipulación por fase |
| Alcance enorme para v0.1 | Alta | Fases con salida comprobable; funciones futuras visibles pero honestas («Próximamente») |
