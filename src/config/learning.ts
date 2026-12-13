/** Parámetros centralizados del motor educativo (S54). Validados en config.test.ts. */
export interface LearningConfig {
  reviewBelowAccuracy: number;
  masteredMinCompletions: number;
  masteredMinAccuracy: number;
  multipleChoiceOptions: number;
  wordOrderMaxWords: number;
}

export const learningConfig: LearningConfig = {
  reviewBelowAccuracy: 0.8,
  masteredMinCompletions: 2,
  masteredMinAccuracy: 0.9,
  multipleChoiceOptions: 4,
  wordOrderMaxWords: 10,
};
