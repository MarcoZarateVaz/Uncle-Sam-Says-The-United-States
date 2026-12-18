import Dexie, { type EntityTable } from 'dexie';
import type { Locale } from '../content/schema.ts';
import type { ExerciseInstance } from '../engines/learning/exercises.ts';
import type { Outcome } from '../engines/assessment/types.ts';
import type { RewardEntry } from '../engines/gamification/rewards.ts';
import type { ChestRarity } from '../config/gamification.ts';
import type { SkillMap, VocabState } from '../engines/learning/vocabulary.ts';
import type { QuestionStats } from '../engines/adaptive/stats.ts';
import type { ReportRecord } from '../engines/reports/reports.ts';
import type { Card } from '../engines/adaptive/fsrs.ts';

/** Perfil local único en F1 (S07). Nunca guarda dirección ni datos sensibles. */
export interface Profile {
  id: string;
  createdAt: number;
  updatedAt: number;
  onboardingCompleted: boolean;
  dailyGoalMinutes: number;
  examFiledDate: string | null;
  examChoice: 'date' | 'not_filed' | 'unknown';
  /** Versión elegida a mano cuando no hay fecha de presentación. Nunca se asume una por defecto. */
  examVersionId?: string | null;
  englishLevel: 'beginner' | 'intermediate' | 'advanced' | null;
  speakingComfort: 'low' | 'medium' | 'high' | null;
  interviewDate: string | null;
  avatarId: string;
  timeZone: string;
  /** Índice de la ruta sugerido por el diagnóstico opcional (S08). 0 = desde el principio. */
  placementIndex: number;
}

export interface Preferences {
  profileId: string;
  locale: Locale;
  theme: 'system' | 'light' | 'dark';
  textSize: 'normal' | 'large' | 'xlarge';
  motion: 'system' | 'reduced';
  showTranslations: boolean;
  /** Efectos de sonido opcionales (S37). Desactivados si no existe el campo. */
  sound?: boolean;
  /** Vibración opcional en móviles compatibles. */
  haptics?: boolean;
  /** Ejercicios con micrófono en las lecciones (S35: nunca obligatorios). Por defecto, activados si hay soporte. */
  voicePractice?: boolean;
  /** Voz y velocidad de la síntesis (S23). */
  ttsVoiceUri?: string | null;
  ttsRate?: number;
  ttsVolume?: number;
}

/** Ubicación mínima (S13): estado y representante escrito por la persona. */
export interface LocationProfile {
  profileId: string;
  stateId: string | null;
  representative: string | null;
  updatedAt: number;
}

export interface UserProgress {
  profileId: string;
  lessonId: string;
  status: 'in_progress' | 'completed';
  completedCount: number;
  bestAccuracy: number;
  lastAccuracy: number;
  lastCompletedAt: number | null;
}

export interface QueueEntry {
  exerciseId: string;
  /** true si es una repetición de un error dentro de la misma lección (S19). */
  retry: boolean;
}

export interface LessonAttempt {
  id: string;
  profileId: string;
  lessonId: string;
  seed: string;
  startedAt: number;
  completedAt: number | null;
  localDate: string;
  exercises: ExerciseInstance[];
  queue: QueueEntry[];
  position: number;
  contentVersion: string;
  /** Día local en que se completó (puede diferir del de inicio si cruza medianoche, S31). */
  completedLocalDate?: string;
  /** Sin errores académicos y con respuestas evaluables. */
  perfect?: boolean;
}

export interface ExerciseAttempt {
  /** Clave de idempotencia: un mismo envío nunca se registra dos veces. */
  id: string;
  lessonAttemptId: string;
  exerciseId: string;
  questionId: string;
  kind: ExerciseInstance['kind'];
  retry: boolean;
  answerText: string;
  outcome: Outcome;
  matchedConceptIds: string[];
  answeredAt: number;
  localDate: string;
  mode: 'learn';
  /** Pistas pedidas antes de responder (no restan XP; bajan el dominio, S26, S28). */
  hints?: number;
}

export interface StudyDay {
  localDate: string;
  lessonsCompleted: number;
  exercisesAnswered: number;
}

export interface Setting {
  key: string;
  value: unknown;
}

export interface MigrationRecord {
  id: number;
  appliedAt: number;
  description: string;
}

/** Movimiento de XP (S29). Solo se añade; el total es la suma. */
export interface XpTransaction {
  id: string;
  idempotencyKey: string;
  profileId: string;
  source: RewardEntry['source'];
  amount: number;
  reason: string;
  occurredAt: number;
  localDate: string;
  /** Sesión o hecho que lo originó (intento de lección, reconciliación…). */
  sourceRef: string;
}

/** Movimiento de moneda (S33) con el saldo resultante. Nunca negativo. */
export interface CoinTransaction extends XpTransaction {
  balanceAfter: number;
}

/** Inventario como ledger: los protectores de racha suman y restan (S31). */
/** Un simulacro terminado. `official` = con la regla oficial de la versión elegida (S41-R02). */
export interface SimulationRecord {
  id: string;
  at: number;
  versionId: string;
  study6520: boolean;
  correct: number;
  incorrect: number;
  passed: boolean;
  official: boolean;
}

/** Una práctica terminada de conversación o entrevista, para el historial (S39, S40). Sin audio ni transcripciones. */
export interface PracticeRun {
  id: string;
  at: number;
  kind: 'conversation' | 'interview' | 'writing';
  /** Escenario o modo. */
  ref: string;
  /** Resumen numérico: aciertos, respuestas por voz, resultado de práctica… */
  data: Record<string, number | string | boolean | null>;
}

export interface InventoryTransaction {
  id: string;
  idempotencyKey: string;
  /** 'protector' (consumible) o el id de un elemento del catálogo (F4). */
  itemId: string;
  delta: number;
  reason: string;
  occurredAt: number;
  sourceRef: string;
}

export interface StreakProtection {
  localDate: string;
  idempotencyKey: string;
  usedAt: number;
}

export interface Chest {
  id: string;
  idempotencyKey: string;
  rarity: ChestRarity;
  reason: string;
  grantedAt: number;
  openedAt: number | null;
  sourceRef: string;
}

export interface UserQuest {
  /** questId:periodKey — una sola entrega por misión y periodo. */
  id: string;
  questId: string;
  periodKey: string;
  period: 'daily' | 'weekly';
  status: 'completed';
  completedAt: number;
  expiresOn: string;
  sourceRef: string;
}

export interface UserAchievement {
  /** achievementId:tier */
  id: string;
  achievementId: string;
  tier: number;
  earnedAt: number;
  sourceRef: string;
}

/** Historial de una palabra (S25-R01): 20 campos, dominio separado por habilidad. */
export interface VocabularyEntry {
  /** Palabra normalizada en minúsculas. */
  id: string;
  word: string;
  language: 'en';
  /** Traducción de la palabra: null hasta tener una fuente revisada (no se inventa). */
  translation: string | null;
  meaning: string | null;
  category: string;
  conceptIds: string[];
  /** Preguntas donde aparece (ejemplos de uso). */
  examples: string[];
  /** Audio disponible: síntesis del dispositivo. Nunca grabaciones del usuario (S53). */
  audio: 'tts';
  seen: number;
  correct: number;
  errors: number;
  lastPracticedAt: number | null;
  avgResponseMs: number | null;
  skills: SkillMap;
  state: VocabState;
  /** Tarjeta FSRS de la palabra (S27-R01). Las palabras anteriores a la unificación la crean al practicarse. */
  card?: Card;
  /** Día local del próximo repaso, derivado de `card.due`. */
  nextReviewOn: string;
  favorite: boolean;
  difficult: boolean;
  savedAt: number;
}

/** Estado local de sincronización: huella de cada fila ya subida. No forma parte de la copia de seguridad. */
export interface SyncRecord {
  rowId: string;
  hash: string;
}

export const SCHEMA_VERSION = 7;

export class UssDatabase extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  preferences!: EntityTable<Preferences, 'profileId'>;
  locationProfiles!: EntityTable<LocationProfile, 'profileId'>;
  userProgress!: Dexie.Table<UserProgress, [string, string]>;
  lessonAttempts!: EntityTable<LessonAttempt, 'id'>;
  exerciseAttempts!: EntityTable<ExerciseAttempt, 'id'>;
  studyDays!: EntityTable<StudyDay, 'localDate'>;
  settings!: EntityTable<Setting, 'key'>;
  syncState!: EntityTable<SyncRecord, 'rowId'>;
  migrations!: EntityTable<MigrationRecord, 'id'>;
  xpLedger!: EntityTable<XpTransaction, 'id'>;
  coinLedger!: EntityTable<CoinTransaction, 'id'>;
  inventoryLedger!: EntityTable<InventoryTransaction, 'id'>;
  streakProtections!: EntityTable<StreakProtection, 'localDate'>;
  chests!: EntityTable<Chest, 'id'>;
  userQuests!: EntityTable<UserQuest, 'id'>;
  userAchievements!: EntityTable<UserAchievement, 'id'>;
  vocabulary!: EntityTable<VocabularyEntry, 'id'>;
  questionStats!: EntityTable<QuestionStats, 'questionId'>;
  simulations!: EntityTable<SimulationRecord, 'id'>;
  practiceRuns!: EntityTable<PracticeRun, 'id'>;
  reports!: EntityTable<ReportRecord, 'id'>;

  constructor(name = 'uss-user') {
    super(name);
    // Versión 1 (DATA_MODEL.md §3, subconjunto de F1). Las tablas de fases posteriores llegan con su versión.
    this.version(1).stores({
      profiles: 'id',
      preferences: 'profileId',
      locationProfiles: 'profileId',
      userProgress: '[profileId+lessonId], status',
      lessonAttempts: 'id, lessonId, completedAt, [profileId+lessonId]',
      exerciseAttempts: 'id, lessonAttemptId, questionId, localDate, outcome',
      studyDays: 'localDate',
      settings: 'key',
      migrations: 'id',
    });
    // Versión 2 (F2): ledgers de solo-añadir con clave de idempotencia única (ARCHITECTURE §5).
    this.version(2)
      .stores({
        xpLedger: 'id, &idempotencyKey, occurredAt, localDate, source, sourceRef',
        coinLedger: 'id, &idempotencyKey, occurredAt, sourceRef',
        inventoryLedger: 'id, &idempotencyKey, itemId, sourceRef',
        streakProtections: 'localDate, &idempotencyKey',
        chests: 'id, &idempotencyKey, rarity, openedAt, sourceRef',
        userQuests: 'id, [questId+periodKey], periodKey, status, sourceRef',
        userAchievements: 'id, achievementId, earnedAt, sourceRef',
      })
      .upgrade(async (tx) => {
        await tx
          .table('migrations')
          .put({ id: 2, appliedAt: 0, description: 'Gamificación F2: ledgers, misiones y medallas' });
      });
    // Versión 3 (F3): vocabulario personal.
    this.version(3)
      .stores({ vocabulary: 'id, state, nextReviewOn, category' })
      .upgrade(async (tx) => {
        await tx.table('migrations').put({ id: 3, appliedAt: 0, description: 'Voz F3: vocabulario personal' });
      });
    // Versión 4 (F5): registro por pregunta (repetición espaciada, dominio, rotación) y simulacros.
    this.version(4)
      .stores({ questionStats: 'questionId, category, lastSeenAt', simulations: 'id, at' })
      .upgrade(async (tx) => {
        await tx
          .table('migrations')
          .put({ id: 4, appliedAt: 0, description: 'Aprendizaje F5: estadísticas por pregunta y simulacros' });
      });
    this.version(5)
      .stores({ practiceRuns: 'id, kind, at' })
      .upgrade(async (tx) => {
        await tx
          .table('migrations')
          .put({ id: 5, appliedAt: 0, description: 'Historial de conversaciones y entrevistas (F5)' });
      });
    // Versión 6 (F6): reportes de problemas y de ejercicios, con su estado de envío (S45).
    this.version(6)
      .stores({ reports: 'id, kind, status, category, createdAt' })
      .upgrade(async (tx) => {
        await tx
          .table('migrations')
          .put({ id: 6, appliedAt: 0, description: 'Reportes de problemas y ejercicios (F6)' });
      });
    // Versión 7 (F7): estado de sincronización de cuentas opcionales (solo local).
    this.version(7)
      .stores({ syncState: 'rowId' })
      .upgrade(async (tx) => {
        await tx
          .table('migrations')
          .put({ id: 7, appliedAt: 0, description: 'Cuentas opcionales: estado de sincronización (F7)' });
      });
    this.on('populate', (tx) => {
      void tx.table('migrations').bulkAdd([
        { id: 1, appliedAt: 0, description: 'Esquema inicial F1' },
        { id: 2, appliedAt: 0, description: 'Gamificación F2: ledgers, misiones y medallas' },
        { id: 3, appliedAt: 0, description: 'Voz F3: vocabulario personal' },
        { id: 4, appliedAt: 0, description: 'Aprendizaje F5: estadísticas por pregunta y simulacros' },
        { id: 5, appliedAt: 0, description: 'Historial de conversaciones y entrevistas (F5)' },
        { id: 6, appliedAt: 0, description: 'Reportes de problemas y ejercicios (F6)' },
        { id: 7, appliedAt: 0, description: 'Cuentas opcionales: estado de sincronización (F7)' },
      ]);
    });
  }
}

export const db = new UssDatabase();

export const USER_TABLES = [
  'profiles',
  'preferences',
  'locationProfiles',
  'userProgress',
  'lessonAttempts',
  'exerciseAttempts',
  'studyDays',
  'settings',
  'xpLedger',
  'coinLedger',
  'inventoryLedger',
  'streakProtections',
  'chests',
  'userQuests',
  'userAchievements',
  'vocabulary',
  'questionStats',
  'simulations',
  'practiceRuns',
  'reports',
] as const;
export type UserTable = (typeof USER_TABLES)[number];

export const LOCAL_PROFILE_ID = 'local';
