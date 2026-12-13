# DATA_MODEL · Uncle Sam Says v0.1

Modelo de datos propuesto para las 74 entidades de [S52](docs/01-ARCHITECTURE.md#s52). Diseño documental: los esquemas definitivos serán Zod + tablas Dexie en F1. Arquitectura general en [ARCHITECTURE.md](ARCHITECTURE.md).

## 1. Principios

- **Dos mundos**: el *contenido* (preguntas, cursos, personajes, catálogo de tienda) se publica como JSON versionado con la app y es de solo lectura en el cliente; los *datos del usuario* viven en IndexedDB (base `uss-user`). El contenido se referencia siempre por ID estable, nunca por posición.
- **IDs estables**: contenido con slugs legibles y permanentes (`q.civics-2025.012`, `concept.constitution`, `unit.government.branches`, `item.hat.tricorn-blue`); registros de usuario con UUID v7 (ordenables por tiempo). Reorganizar secciones cambia `order` y relaciones, nunca IDs (S52).
- **Eventos antes que totales**: intentos, transacciones y concesiones son de solo-añadir; totales, niveles, rachas y estadísticas son proyecciones recalculables (S52, S44).
- **Toda entidad** lleva `id`, `schemaVersion`, `createdAt`, `updatedAt` (si es mutable), `status` cuando aplica, y validación Zod. Fechas como ISO 8601 UTC más `localDate`/`timeZone` donde importa el día del usuario.
- **Versionado de contenido**: `ContentVersion` (semver del paquete) y `ExamVersion` (`civics-2008` 100 preguntas, `civics-2025` 128 preguntas, a verificar). El progreso apunta a `questionId`; si una pregunta cambia de texto, su historial no afectado se conserva (S11, S14).

## 2. Entidades por grupo

Clave: **C** = contenido (JSON), **U** = usuario (IndexedDB), **L** = ledger de solo-añadir.

### Usuarios

| Entidad | Tipo | Campos clave | Relaciones e integridad |
| --- | --- | --- | --- |
| UserProfile | U | id, displayName?, goalMinutes, examVersionId?, applicationFiledDate?, interviewDate?, diagnosticResultId?, createdAt | Un perfil local en v0.1; multiperfil preparado (S56). Campos personales opcionales (S09) |
| UserPreferences | U | profileId, uiLocale, instructionLocale, questionLocale, translationLocale, explanationLocale, conversationLocale, characterLocale, ttsLocale, asrLocale, notificationLocale, reportLocale, contentLocale, theme, textScale, reducedMotion, sound{voice,effects,music}, vibration, animations | 12 ejes de idioma de S10 |
| UserLocationProfile | U | profileId, stateId, representative{name, district?, source:"manual"\|"official-lookup", verifiedAt?} | Sin dirección completa (S13, S53) |
| Avatar | U | profileId, layers{category→avatarItemId}, updatedAt | Cada capa debe ser propiedad o gratuita |
| AvatarItem | C | id, category, asset, compatibleWith[], layerOrder, rarity, unlock{type: free\|level\|achievement\|purchase\|challenge, ref}, price? | Catálogo; inclusivo (S37) |

### Contenido

| Entidad | Tipo | Campos clave | Notas |
| --- | --- | --- | --- |
| Course | C | id, name{locale}, description, targetLanguage:"en-US", version, requirements, sectionIds[], objectives | Reutilizable para otros cursos (S56) |
| Section | C | id, courseId, order, title, goals, isProvisional | 12 secciones provisionales de S16 |
| Unit | C | id, sectionId, order, title, intro, prerequisites[] | |
| Level | C | id, unitId, order, stage (1–8 de S17) | «Tramo» en la interfaz (C14) |
| Lesson | C | id, levelId, order, kind: normal\|challenge\|checkpoint\|legendary\|review, targetMinutes(2–7), exerciseTemplateIds[], conceptIds[] | |
| Exercise | C | id, type (25 de S19), instructionsKey, prompt{questionId?\|conceptId?\|wordId?}, resources, validAnswerRef, distractorPolicy, difficulty, evaluationPolicy, explanationRef, hints[], skill, techRequirements[], accessibleAlternatives[], rewardsKey, completion, origin: official\|derived | Plantillas; las instancias se generan (S19) |
| Question | C | id, officialId, examVersionId, category, subcategory, text_en, translations{locale→{text,status}}, requiredAnswerCount, conceptIds[], explanationIds[], keywords[], difficulty, source{name,url}, lastVerifiedAt, validFrom?, validTo?, validationStatus, locationDependency?, temporalDependency?, media[], compatibleExerciseTypes[] | 23 campos de S11 |
| AcceptedAnswer | C | id, questionId, conceptId, text_en, isOfficial, isVariant | |
| AnswerConcept | C | id, questionId, officialAnswer, variants[], verifiedSynonyms[], essentialTokens[], negationMarkers[], conditions, profileDependency? | Grupos semánticos de S12 |
| EducationalExplanation | C | id, targetRef, depth: quick\|simple\|detailed\|vocabulary\|context, text{locale}, origin: official\|supplementary, reviewedAt | S15 |
| VocabularyWord | C | id, text_en, partOfSpeech, meaning{locale}, translations, conceptIds[], examples[], audio[] | |
| LearningConcept | C | id, name, description, questionIds[], wordIds[], prerequisites[] | Unidad de dominio (S28) |
| Translation | C | key, locale, text, status: machine\|reviewed\|verified, reviewer?, reviewedAt? | UI y contenido |
| ContentSource | C | id, name, url, publisher, retrievedAt, license, notes | Ver CONTENT_SOURCES.md |
| ContentVersion | C | id (semver), publishedAt, changes[], migrationNotes | |
| ExamVersion | C | id, name, questionCount, appliesTo{filedFrom?, filedTo?}, sourceId, status | Elegida por fecha de presentación (S09) |
| ExamRules | C | examVersionId, questionsAsked, passThreshold, stopOnPass, stopOnFail, specialConsiderations[], englishRequirements, verifiedAt | Valores solo tras verificación oficial (S40) |

### Gobierno

| Entidad | Tipo | Campos clave | Notas |
| --- | --- | --- | --- |
| State | C | id (USPS), name, abbreviation, capital, jurisdictionType: state\|district\|territory, lastUpdated, sourceId, validationStatus | 50 estados + jurisdicciones (S13) |
| GovernmentOfficial | C | id, role, name, party?, jurisdictionId, termStart?, termEnd?, sourceId, verifiedAt | |
| StateGovernmentData | C | stateId, governorId, senatorIds[], representativeIds[], versionId | |
| Representative | C | id, stateId, district, officialId | Se guarda el del usuario en UserLocationProfile |
| DynamicAnswer | C | questionId, answerType: president\|vicePresident\|governor\|senator\|representative\|capital\|speaker\|chiefJustice\|party…, resolver, sourceId | Resuelta con el perfil al evaluar |
| GovernmentDataVersion | C | id, publishedAt, verifiedAt, entries[], history[], updateMethod: manual\|ci | S14 |

### Aprendizaje

| Entidad | Tipo | Campos clave | Notas |
| --- | --- | --- | --- |
| UserProgress | U | profileId, lessonId, status (7 estados de S18), bestAccuracy, completedAt?, legendaryAt? | Proyección; recalculable de LessonAttempt |
| ExerciseAttempt | L | id, lessonAttemptId?, practiceSessionId?, exerciseInstance{templateId, questionId, seed}, answer, outcome (7 de S20), conceptsMatched[], hintsUsed, durationMs, mode: formal\|practice, occurredAt, localDate | Práctica no altera formal (S43) |
| LessonAttempt | L | id, lessonId, startedAt, completedAt?, accuracy, xpKey, outcome | |
| SpeechAttempt | L | id, exerciseAttemptId, providerId, locale, transcriptFinal, partialsCount, confidence?, technicalError?, audioStored:false | Audio nunca persistido por defecto (S53) |
| WordAlignmentResult | L | speechAttemptId, tokens[{expected, heard, state (7 de S22)}] | |
| WordMastery | U | wordId, meaning, listening, writing, speaking (0–100 cada uno), status (6 de S25), favorite, difficult, exposures, correct, errors, lastPracticedAt, nextReviewAt | |
| ConceptMastery | U | conceptId, score 0–100, band (6 de S28), evidenceCount, lastEvidenceAt | Nunca afectado por XP |
| SkillMastery | U | skill: civics\|listening\|reading\|writing\|speaking, score, evidenceCount | Base del Readiness Score |
| SpacedRepetitionSchedule | U | itemRef, difficulty, stability/ease, lastReviewAt, nextReviewAt, reps, lapses, intervalDays, state, history[] | FSRS (ADR-012) |
| PracticeSession | L | id, mode (17 de S42), durationTarget, startedAt, endedAt, rewardCapKey | Recompensas acotadas (S43) |
| AssessmentResult | L | id, kind: diagnostic\|unit\|section\|interview, scores{skill}, startedAt, completedAt | |

### Gamificación

| Entidad | Tipo | Campos clave | Notas |
| --- | --- | --- | --- |
| ExperienceTransaction | L | id, profileId, activity, amount, occurredAt, reason, sessionId, idempotencyKey (único), source: lesson\|quest\|achievement\|bonus | S29 |
| CurrencyTransaction | L | id, type: earn\|spend\|refund, amount, occurredAt, activity, reason, balanceAfter, reference, idempotencyKey (único) | Sin saldo negativo (S33) |
| UserLevel | U | profileId, level, totalXp, xpIntoLevel, history[] | Proyección |
| Streak | U | profileId, current, record, lastValidLocalDate, milestonesReached[] | Proyección de StudyDay |
| StreakProtection | L | id, localDate, inventoryItemId, appliedAt, idempotencyKey | |
| EnergyState | U | profileId, lives, max, nextRefillAt, protectedUntil? | Solo con flag `energy` |
| Achievement | C | id, name, description, icon, category (14 de S36), rarity, condition{metric, threshold}, tiers[], reward | |
| UserAchievement | U | achievementId, progress, tier, earnedAt?, rewardGrantKey? | Solo se marca obtenida tras verificar (S36) |
| Quest | C | id, title, description, category, period: daily\|weekly\|monthly\|special, objective{metric, target}, reward, requirements{capabilities[]} | |
| UserQuest | U | id, questId, periodKey, progress, status, startedAt, expiresAt | |
| Reward | C | id, kind: xp\|coins\|item\|protector\|boost\|badge, amount?, itemId? | |
| RewardChest | C | id, tier: common\|special\|epic\|legendary, lootTable[{rewardId, weight}], published odds | No comprable (C07) |
| InventoryItem | U | id, itemId, quantity, acquiredAt, source: purchase\|chest\|level\|achievement, equipped | |
| StoreItem | C | id, category (8 de S38), name, description, image, price, rarity, requirements, stackable, maxOwned | |

Entidad añadida: **StudyDay** (U) `localDate, timeZone, minutesStudied, validActivityRef?, protectedBy?` — proyección diaria que alimenta calendario y racha; no está en S52 pero hace explícita la regla de día válido (S31). Entidad añadida: **RewardGrant** (L) `id, sourceRef, rewardId, idempotencyKey` para enlazar cada entrega con su origen (V02).

### Personajes

| Entidad | Tipo | Campos clave |
| --- | --- | --- |
| Character | C | id, name, role, personality, appearance, communicationStyle, expressionIds[], voice{locale→voicePrefs} |
| CharacterAnimation | C | id, characterId, emotion, kind: enter\|exit\|loop\|transition\|reaction, asset{rive?, svgStatic}, priority |
| CharacterDialogue | C | id, characterId, eventKey, lines{locale}[] |
| CharacterVoice | C | characterId, locale, preferredVoiceNames[], rate, pitch |
| CharacterEmotion | C | id (19 de S08), fallbackStaticAsset |

### Conversaciones

| Entidad | Tipo | Campos clave |
| --- | --- | --- |
| Conversation | C | id, scenario, level, characterId, rootNodeId, skills[] |
| ConversationNode | C | id, speakerLine{en, translations}, acceptedResponses[{conceptGroup, next}], fallbackNext, conditions |
| ConversationAttempt | L | id, conversationId, path[], outcomes[], occurredAt |
| MockInterview | L | id, mode (10 de S40), examVersionId, seed, questionIds[], startedAt, completedAt |
| InterviewResult | L | mockInterviewId, correct, incorrect, incomplete, skipped, notEvaluable, listening, speech, byCategory, timeMs, weakAreas, recommendations |

### Operación

| Entidad | Tipo | Campos clave |
| --- | --- | --- |
| Report | U | id, type: general\|exercise, category, exerciseId?, questionId?, examVersionId?, contentVersion, appVersion, questionText?, userAnswer?, transcript?, acceptedAnswers?, outcome?, locale, createdAt, techInfo (mínima), comment, syncStatus (6 de S45) |
| ReportSyncAttempt | L | id, reportId, attemptedAt, result: confirmed\|opaque\|network\|server_error, httpStatus?, nextRetryAt |
| ReportSettings | U | endpointUrl?, enabled, shakeToReport |
| NotificationPreferences | U | categories{10 de S46}, schedule, frequency, sound, pausedUntil?, disabled |
| AppSettings | U | appVersion, lastMigration, storagePersisted, installState |
| FeatureFlag | U | key, value, source: default\|local |
| DataMigration | U | id, fromVersion, toVersion, appliedAt, result |

## 3. Tablas Dexie (base `uss-user`, versión 1)

```
profiles:            id
preferences:         profileId
locationProfiles:    profileId
avatars:             profileId
userProgress:        [profileId+lessonId], status
lessonAttempts:      id, lessonId, completedAt
exerciseAttempts:    id, lessonAttemptId, practiceSessionId, exerciseInstance.questionId, localDate, outcome
speechAttempts:      id, exerciseAttemptId
alignmentResults:    speechAttemptId
wordMastery:         wordId, status, nextReviewAt, difficult, favorite
conceptMastery:      conceptId, band
skillMastery:        skill
srsSchedules:        itemRef, nextReviewAt, state
practiceSessions:    id, startedAt
assessmentResults:   id, kind
xpLedger:            id, &idempotencyKey, occurredAt, source
coinLedger:          id, &idempotencyKey, occurredAt
rewardGrants:        id, &idempotencyKey, sourceRef
userLevel:           profileId
studyDays:           localDate
streak:              profileId
streakProtections:   id, &idempotencyKey, localDate
energy:              profileId
userAchievements:    achievementId, earnedAt
userQuests:          id, [questId+periodKey], status, expiresAt
inventory:           id, itemId, equipped
conversationAttempts:id, conversationId
mockInterviews:      id, completedAt
interviewResults:    mockInterviewId
reports:             id, syncStatus, createdAt
reportSyncAttempts:  id, reportId, nextRetryAt
settings:            key
featureFlags:        key
migrations:          id
```

`&` = índice único (garantiza idempotencia en la propia base de datos).

## 4. Migraciones, respaldo y borrado

- Cada cambio de esquema sube la versión Dexie con una función `upgrade` probada con datos de la versión anterior; se registra en `migrations` (S51, S52).
- **Respaldo**: exportación JSON con `schemaVersion`, `appVersion`, `contentVersion` y suma de verificación; importación con validación completa en memoria antes de reemplazar nada; un respaldo de versión antigua se migra; uno inválido se rechaza sin tocar datos.
- **Borrado** por categorías (voz y transcripciones, reportes, progreso, perfil, todo) y restablecimiento completo (S53).
- Sin migración automática desde v16 (S51).

## 5. Invariantes que se prueban

1. Suma de `xpLedger.amount` = `userLevel.totalXp` (V02).
2. Último `coinLedger.balanceAfter` = suma de movimientos ≥ 0 (V06).
3. Una sola transacción por `idempotencyKey` en cualquier ledger.
4. `streak.current` y `record` se recalculan desde `studyDays` con el mismo resultado tras reiniciar (V03, V04).
5. Cambiar XP no cambia ningún `conceptMastery.score` (S28).
6. Toda `UserAchievement` con `earnedAt` cumple su condición recalculada (S36, V05).
7. Todo `InventoryItem` no acumulable tiene `quantity = 1` (S38).
8. Ninguna `ExerciseAttempt` con `mode = practice` modifica un `AssessmentResult` (S43).
