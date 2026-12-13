import Dexie, { type EntityTable } from 'dexie';
import type { Locale } from '../content/schema.ts';
import type { ExerciseInstance } from '../engines/learning/exercises.ts';
import type { Outcome } from '../engines/assessment/types.ts';

/** Perfil local único en F1 (S07). Nunca guarda dirección ni datos sensibles. */
export interface Profile {
  id: string;
  createdAt: number;
  updatedAt: number;
  onboardingCompleted: boolean;
  dailyGoalMinutes: number;
  examFiledDate: string | null;
  examChoice: 'date' | 'not_filed' | 'unknown';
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

export const SCHEMA_VERSION = 1;

export class UssDatabase extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  preferences!: EntityTable<Preferences, 'profileId'>;
  locationProfiles!: EntityTable<LocationProfile, 'profileId'>;
  userProgress!: Dexie.Table<UserProgress, [string, string]>;
  lessonAttempts!: EntityTable<LessonAttempt, 'id'>;
  exerciseAttempts!: EntityTable<ExerciseAttempt, 'id'>;
  studyDays!: EntityTable<StudyDay, 'localDate'>;
  settings!: EntityTable<Setting, 'key'>;
  migrations!: EntityTable<MigrationRecord, 'id'>;

  constructor(name = 'uss-user') {
    super(name);
    // Versión 1 (DATA_MODEL.md §3, subconjunto de F1). Las tablas de fases posteriores llegan con su versión.
    this.version(SCHEMA_VERSION).stores({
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
    this.on('populate', (tx) => {
      void tx.table('migrations').add({ id: SCHEMA_VERSION, appliedAt: 0, description: 'Esquema inicial F1' });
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
] as const;
export type UserTable = (typeof USER_TABLES)[number];

export const LOCAL_PROFILE_ID = 'local';
