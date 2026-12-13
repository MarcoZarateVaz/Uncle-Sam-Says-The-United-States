import { z } from 'zod';

/** Parámetros centralizados del motor educativo (S54). */
export const LearningConfigSchema = z.object({
  reviewBelowAccuracy: z.number().min(0).max(1),
  masteredMinCompletions: z.number().int().min(1),
  masteredMinAccuracy: z.number().min(0).max(1),
  multipleChoiceOptions: z.number().int().min(2).max(6),
  wordOrderMaxWords: z.number().int().min(3),
});
export type LearningConfig = z.infer<typeof LearningConfigSchema>;

export const learningConfig: LearningConfig = LearningConfigSchema.parse({
  reviewBelowAccuracy: 0.8,
  masteredMinCompletions: 2,
  masteredMinAccuracy: 0.9,
  multipleChoiceOptions: 4,
  wordOrderMaxWords: 10,
});
