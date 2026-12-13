# 01 · Arquitectura, idiomas y datos

[Uncle Sam Says v0.1](../README.md) · [Índice de trazabilidad](../TRACEABILITY.md) · [Encargo inicial](../START_PROMPT.md#encargo)

Rastrea la relación entre perfiles, ejercicios, eventos y datos persistidos. El modelo debe conservar los identificadores al actualizar el contenido o cambiar el idioma.

**En este documento**

- [05 · Arquitectura tecnológica](#s05)
- [10 · Cinco idiomas](#s10)
- [52 · Modelo de datos](#s52)
- [54 · Estructura y configuración](#s54)

**Consultar también** · [11 Banco cívico y versiones](04-CITIZENSHIP.md#s11) · [20 Evaluación de respuestas](03-LEARNING.md#s20) · [33 Monedas y movimientos](06-GAMIFICATION.md#s33) · [51 Instalación, uso offline y persistencia](10-PWA.md#s51) · [53 IA, seguridad y privacidad](12-SECURITY.md#s53)

---

> **Texto maestro original · v0.1**  
> Los apartados conservan su numeración y redacción. La guía anterior pertenece a esta edición documental.

<a id="s05"></a>

<!-- USS BEGIN S05 -->
# 5. ARQUITECTURA TECNOLÓGICA

Diseña una arquitectura moderna, modular, escalable y mantenible.

Tecnologías iniciales recomendadas:

- React.
- TypeScript en modo estricto.
- Vite.
- Tailwind CSS.
- Motion para microinteracciones.
- Rive o Lottie para personajes animados.
- Zustand para gestión de estado.
- IndexedDB mediante Dexie.js.
- Zod o una alternativa para validación de esquemas.
- Workbox para funcionalidades PWA.
- Service Workers.
- Sistema de internacionalización, preferentemente i18next o equivalente.
- Web Speech API como proveedor inicial de voz, cuando exista compatibilidad.
- Web Audio API para efectos y procesamiento básico de audio.
- Vitest.
- React Testing Library.
- Playwright.
- ESLint.
- Prettier.
- GitHub Actions.

Antes de seleccionar dependencias, verifica su mantenimiento, compatibilidad, licencias y documentación.

Utiliza versiones compatibles y estables. No elijas tecnologías únicamente por popularidad.

Separa la aplicación en módulos independientes:

- Motor educativo.
- Motor de ejercicios.
- Motor de evaluación.
- Motor de gamificación.
- Motor de recompensas.
- Motor de niveles.
- Motor de aprendizaje adaptativo.
- Motor de repetición espaciada.
- Motor de voz.
- Motor de pronunciación.
- Motor de vocabulario.
- Motor de conversaciones.
- Motor de entrevistas.
- Motor de personajes.
- Motor de avatares.
- Gestión de perfiles.
- Gestión de contenido.
- Gestión de información gubernamental.
- Gestión de traducciones.
- Gestión de progreso.
- Gestión de reportes.
- Gestión de estadísticas.
- Gestión de notificaciones.
- Persistencia local.
- Sincronización futura.

Aplica principios SOLID cuando sean pertinentes.

Separa la lógica de negocio de los componentes visuales.

Evita:

- Componentes excesivamente grandes.
- Dependencias circulares.
- Código duplicado.
- Funciones globales innecesarias.
- Valores importantes escritos directamente en componentes.
- Acoplamiento entre contenido educativo y diseño visual.
- Dependencia obligatoria de servicios de pago.
- Almacenamiento de credenciales privadas en el frontend.

La arquitectura inicial debe ser compatible con hosting estático y GitHub Pages.

Los servicios que requieran backend deberán aislarse mediante interfaces y adaptadores.

---

<!-- USS END S05 -->

<a id="s10"></a>

<!-- USS BEGIN S10 -->
# 10. SISTEMA DE INTERNACIONALIZACIÓN

Los cinco idiomas iniciales serán:

- Inglés.
- Español.
- Chino, inicialmente chino simplificado.
- Tagalo.
- Vietnamita.

Estos cinco idiomas son requisitos de la aplicación, no simplemente posibilidades futuras.

Prepara la arquitectura para incorporar otros idiomas.

Separa:

1. Idioma de la interfaz.
2. Idioma de las instrucciones.
3. Idioma de las preguntas originales.
4. Idioma de las traducciones.
5. Idioma de las explicaciones.
6. Idioma de las conversaciones.
7. Idioma de los personajes.
8. Idioma de síntesis de voz.
9. Idioma del reconocimiento de voz.
10. Idioma de las notificaciones.
11. Idioma de los reportes.
12. Idioma del contenido educativo.

Ejemplo:

Un usuario puede utilizar toda la aplicación en español, escuchar preguntas en inglés y responder verbalmente en inglés.

Otro usuario puede utilizar la interfaz en vietnamita y estudiar exactamente el mismo curso.

El contenido oficial en inglés debe conservarse independientemente de sus traducciones.

Las traducciones deben considerarse ayudas educativas.

No presentar una traducción como formulación oficial del examen sin verificarlo.

Implementa:

- Detección automática inicial.
- Persistencia de preferencias.
- Selector de idiomas.
- Fallbacks controlados.
- Formatos locales de fechas.
- Pluralización.
- Compatibilidad con caracteres internacionales.
- Fuentes tipográficas adecuadas.
- Validación de claves de traducción.
- Detección de traducciones faltantes.

Las traducciones existentes podrán reutilizarse como material de referencia después de su revisión.

Completa los idiomas que presenten contenido faltante.

No consideres terminada la internacionalización si solamente se traduce la navegación principal.

---

<!-- USS END S10 -->

<a id="s52"></a>

<!-- USS BEGIN S52 -->
# 52. MODELO DE DATOS

Diseña entidades independientes para:

### Usuarios

- UserProfile.
- UserPreferences.
- UserLocationProfile.
- Avatar.
- AvatarItem.

### Contenido

- Course.
- Section.
- Unit.
- Level.
- Lesson.
- Exercise.
- Question.
- AcceptedAnswer.
- AnswerConcept.
- EducationalExplanation.
- VocabularyWord.
- LearningConcept.
- Translation.
- ContentSource.
- ContentVersion.
- ExamVersion.
- ExamRules.

### Gobierno

- State.
- GovernmentOfficial.
- StateGovernmentData.
- Representative.
- DynamicAnswer.
- GovernmentDataVersion.

### Aprendizaje

- UserProgress.
- ExerciseAttempt.
- LessonAttempt.
- SpeechAttempt.
- WordAlignmentResult.
- WordMastery.
- ConceptMastery.
- SkillMastery.
- SpacedRepetitionSchedule.
- PracticeSession.
- AssessmentResult.

### Gamificación

- ExperienceTransaction.
- CurrencyTransaction.
- UserLevel.
- Streak.
- StreakProtection.
- EnergyState.
- Achievement.
- UserAchievement.
- Quest.
- UserQuest.
- Reward.
- RewardChest.
- InventoryItem.
- StoreItem.

### Personajes

- Character.
- CharacterAnimation.
- CharacterDialogue.
- CharacterVoice.
- CharacterEmotion.

### Conversaciones

- Conversation.
- ConversationNode.
- ConversationAttempt.
- MockInterview.
- InterviewResult.

### Operación

- Report.
- ReportSyncAttempt.
- ReportSettings.
- NotificationPreferences.
- AppSettings.
- FeatureFlag.
- DataMigration.

Todas las entidades deberán utilizar:

- Identificadores estables.
- Tipos estrictos.
- Relaciones claras.
- Fechas.
- Versiones.
- Validaciones.
- Estados.
- Restricciones de integridad.

El progreso deberá mantenerse asociado a IDs estables aunque se reorganice el contenido.

Evita almacenar estadísticas derivadas de manera incoherente con sus eventos originales.

---

<!-- USS END S52 -->

<a id="s54"></a>

<!-- USS BEGIN S54 -->
# 54. ESTRUCTURA DEL PROYECTO Y CONFIGURACIÓN CENTRALIZADA

Utiliza una estructura modular similar a:

```text
uncle-sam-says/
├── public/
│   ├── icons/
│   ├── illustrations/
│   └── offline/
├── src/
│   ├── app/
│   ├── assets/
│   │   ├── characters/
│   │   ├── avatars/
│   │   ├── animations/
│   │   ├── illustrations/
│   │   ├── sounds/
│   │   └── icons/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── feedback/
│   │   └── accessibility/
│   ├── features/
│   │   ├── onboarding/
│   │   ├── learning/
│   │   ├── lessons/
│   │   ├── exercises/
│   │   ├── speech/
│   │   ├── pronunciation/
│   │   ├── vocabulary/
│   │   ├── conversations/
│   │   ├── interviews/
│   │   ├── government/
│   │   ├── my-state/
│   │   ├── practice/
│   │   ├── gamification/
│   │   ├── experience/
│   │   ├── streaks/
│   │   ├── energy/
│   │   ├── achievements/
│   │   ├── quests/
│   │   ├── rewards/
│   │   ├── store/
│   │   ├── inventory/
│   │   ├── avatars/
│   │   ├── characters/
│   │   ├── statistics/
│   │   ├── reports/
│   │   ├── notifications/
│   │   ├── settings/
│   │   └── profile/
│   ├── engines/
│   │   ├── learning/
│   │   ├── assessment/
│   │   ├── adaptive/
│   │   ├── spaced-repetition/
│   │   ├── gamification/
│   │   ├── speech/
│   │   ├── word-alignment/
│   │   ├── question-selection/
│   │   └── mastery/
│   ├── content/
│   │   ├── courses/
│   │   ├── exam-versions/
│   │   ├── questions/
│   │   ├── explanations/
│   │   ├── vocabulary/
│   │   ├── government/
│   │   └── conversations/
│   ├── database/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── migrations/
│   ├── providers/
│   ├── services/
│   ├── stores/
│   ├── hooks/
│   ├── i18n/
│   │   ├── en/
│   │   ├── es/
│   │   ├── zh/
│   │   ├── tl/
│   │   └── vi/
│   ├── types/
│   ├── config/
│   ├── utils/
│   └── tests/
├── scripts/
│   ├── content-import/
│   ├── content-validation/
│   └── government-updates/
├── integrations/
│   └── google-apps-script/
├── docs/
├── tests/
├── .github/
│   └── workflows/
├── package.json
├── vite.config.ts
├── README.md
├── CHANGELOG.md
└── ROADMAP.md
```

Puedes reorganizar la estructura cuando exista justificación técnica.

Todos los parámetros importantes deberán ser configurables centralmente:

- XP.
- Niveles.
- Monedas.
- Precios.
- Vidas.
- Recuperación.
- Recompensas.
- Misiones.
- Logros.
- Dificultad.
- Duración.
- Umbrales de dominio.
- Intervalos de repaso.
- Proveedores.
- Idiomas.
- Temas visuales.
- Funciones habilitadas.
- Reglas de simulación.
- Configuración de reportes.

Implementa feature flags.

Permite desactivar módulos sin eliminar su arquitectura.

Documenta las decisiones importantes mediante registros de decisiones arquitectónicas o mecanismos equivalentes.

---

<!-- USS END S54 -->

[Volver al índice de trazabilidad](../TRACEABILITY.md) · [Guía del paquete](../README.md)
