import { z } from 'zod';

/** Esquemas de contenido compartidos por la app y el validador de CI (S11, S52). */

import { LOCALES } from './locales.ts';
export { LOCALES, TRANSLATION_LOCALES, type Locale } from './locales.ts';
export const LocaleSchema = z.enum(LOCALES);

export const ValidationStatus = z.enum(['demo', 'pending', 'verified', 'obsolete']);
export const TranslationStatus = z.enum(['machine', 'reviewed', 'verified']);

const Translated = z.object({ text: z.string().min(1), status: TranslationStatus });
// Las preguntas oficiales llegan sin traducción: se añaden aparte, nunca dentro del texto oficial.
const Translations = z.object({ es: Translated, zh: Translated, tl: Translated, vi: Translated }).partial();
const LocalizedText = z.object({
  en: z.string().min(1),
  es: z.string().min(1),
  zh: z.string().min(1),
  tl: z.string().min(1),
  vi: z.string().min(1),
});

export const ExerciseType = z.enum([
  'multiple_choice',
  'true_false',
  'multi_select',
  'fill_blank',
  'written_answer',
  'word_order',
  'listen_select',
  'listen_write',
  'listen_repeat',
  'read_aloud',
  'speak_answer',
  'listen_missing',
  'translate',
  'pronunciation_pick',
  'audio_match',
]);
export type ExerciseType = z.infer<typeof ExerciseType>;

export const ConceptSchema = z.object({
  id: z.string().regex(/^concept\.[a-z0-9.-]+$/),
  official: z.string().min(1),
  variants: z.array(z.string().min(1)).default([]),
});

export const DynamicAnswerType = z.enum(['state_capital', 'senator', 'governor', 'representative']);

export const QuestionSchema = z.object({
  id: z.string().regex(/^q\.[a-z0-9.-]+$/),
  officialId: z.string().nullable(),
  examVersionIds: z.array(z.string()).min(1),
  origin: z.enum(['official', 'derived']),
  category: z.string().min(1),
  subcategory: z.string().min(1),
  text: z.string().min(1),
  translations: Translations,
  requiredAnswerCount: z.number().int().min(1),
  concepts: z.array(ConceptSchema),
  dynamicAnswer: DynamicAnswerType.nullable(),
  distractors: z.array(z.string().min(1)),
  explanation: z.object({ quick: LocalizedText, detailed: LocalizedText.optional() }).nullable(),
  keywords: z.array(z.string()),
  difficulty: z.number().int().min(1).max(5),
  source: z.object({ id: z.string(), url: z.string().url().nullable() }),
  lastVerifiedAt: z.string().nullable(),
  validationStatus: ValidationStatus,
  compatibleExerciseTypes: z.array(ExerciseType).min(1),
  /** Banco oficial: marca 65/20, de dónde sale la respuesta y reglas de calificación. */
  study6520: z.boolean().default(false),
  answerSource: z.enum(['demo', 'fixed', 'profile', 'testupdates']).default('demo'),
  /** Cargo federal del que depende la respuesta (presidente, vicepresidente…); se resuelve por fecha. */
  officialKey: z.string().nullable().default(null),
});
export type Question = z.infer<typeof QuestionSchema>;

export const LessonSchema = z.object({
  id: z.string().regex(/^lesson\.[a-z0-9.-]+$/),
  title: LocalizedText,
  kind: z.enum(['normal', 'challenge', 'checkpoint', 'legendary', 'review']),
  targetMinutes: z.number().min(2).max(7),
  questionIds: z.array(z.string()).min(1),
  exerciseTypes: z.array(ExerciseType).min(1),
  exerciseCount: z.number().int().min(2).max(15),
  stage: z.number().int().min(1).max(8),
});
export const UnitSchema = z.object({
  id: z.string().regex(/^unit\.[a-z0-9.-]+$/),
  title: LocalizedText,
  goal: LocalizedText,
  lessons: z.array(LessonSchema).min(1),
});
export const SectionSchema = z.object({
  id: z.string().regex(/^section\.[a-z0-9.-]+$/),
  number: z.number().int().min(1),
  title: LocalizedText,
  isProvisional: z.boolean(),
  units: z.array(UnitSchema).min(1),
});
export const CourseSchema = z.object({
  id: z.string(),
  version: z.string(),
  contentVersion: z.string(),
  targetLanguage: z.literal('en-US'),
  validationStatus: ValidationStatus,
  sections: z.array(SectionSchema).min(1),
});
export type Course = z.infer<typeof CourseSchema>;
export type Section = z.infer<typeof SectionSchema>;
export type Unit = z.infer<typeof UnitSchema>;
export type Lesson = z.infer<typeof LessonSchema>;

export const ExamVersionSchema = z.object({
  id: z.string(),
  name: z.string(),
  questionCount: z.number().int().nullable(),
  appliesTo: z.object({ filedFrom: z.string().nullable(), filedBefore: z.string().nullable() }),
  sourceId: z.string(),
  validationStatus: ValidationStatus,
  /** Reglas del examen de civismo de esta versión (listas oficiales de USCIS). */
  rules: z
    .object({
      asked: z.number().int(),
      passAt: z.number().int(),
      asked6520: z.number().int(),
      passAt6520: z.number().int(),
    })
    .optional(),
});
export type ExamVersion = z.infer<typeof ExamVersionSchema>;
export type ExamRules = NonNullable<ExamVersion['rules']>;

export const StateSchema = z.object({
  id: z.string().length(2),
  name: z.string(),
  jurisdictionType: z.enum(['state', 'district']),
  capital: z.string().nullable(),
  governor: z.string().nullable(),
  senators: z.array(z.string()),
  lastUpdated: z.string().nullable(),
  sourceId: z.string(),
  validationStatus: ValidationStatus,
});
export const GovernmentDataSchema = z.object({
  versionId: z.string(),
  publishedAt: z.string(),
  verifiedAt: z.string().nullable(),
  validationStatus: ValidationStatus,
  states: z.array(StateSchema),
});
export type StateData = z.infer<typeof StateSchema>;
export type GovernmentData = z.infer<typeof GovernmentDataSchema>;
