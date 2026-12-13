/** Tipos de la configuración de gamificación (S29–S36). Los valores viven en src/config/gamification.ts. */

export type ChestRarity = 'common' | 'special' | 'epic' | 'legendary';
export type QuestMetric = 'lessons' | 'correct' | 'lessonXp' | 'perfectLessons' | 'studyDays' | 'minutes';
export type AchievementMetric =
  'lessons' | 'correct' | 'totalXp' | 'streakRecord' | 'perfectLessons' | 'studyDays' | 'quests' | 'level';

export interface QuestDef {
  id: string;
  period: 'daily' | 'weekly';
  category: 'practice' | 'accuracy' | 'experience' | 'consistency';
  metric: QuestMetric;
  target: number;
  reward: { xp: number; coins: number };
  /** Requisitos del dispositivo. Ninguna misión exige micrófono (S35). */
  requires: readonly ('microphone' | 'speech')[];
}

export interface AchievementDef {
  id: string;
  category: 'learning' | 'consistency' | 'experience' | 'mastery' | 'personal_best';
  icon: 'book' | 'flame' | 'star' | 'check' | 'crown' | 'flag';
  metric: AchievementMetric;
  /** Niveles progresivos del logro; cada uno con su objetivo, rareza y recompensa. */
  tiers: readonly { target: number; rarity: ChestRarity; coins: number }[];
}

export interface GamificationConfig {
  xp: {
    lesson: number;
    perfectLesson: number;
    review: number;
    voice: number;
    unitChallenge: number;
    sectionEvaluation: number;
    simulation: number;
    legendaryLesson: number;
    dailyMission: number;
  };
  bonus: {
    /** XP extra por cada racha de N respuestas correctas seguidas, con tope por lección. */
    comboEvery: number;
    comboXp: number;
    comboMax: number;
    dailyGoalXp: number;
    dailyGoalCoins: number;
  };
  antiFarming: {
    /** Repeticiones de la misma lección en el mismo día local que aún dan XP completo. */
    fullRewardRepeatsPerDay: number;
    /** Repeticiones adicionales que dan XP reducido; después, 0 XP (la práctica sigue libre). */
    reducedRewardRepeatsPerDay: number;
    reducedFactor: number;
    /** Una lección con menos respuestas evaluables que esto no da XP (S29: ejercicios triviales). */
    minEvaluableAnswers: number;
  };
  coins: { lesson: number; perfectLesson: number; levelUp: number; streakMilestone: number };
  levels: { max: number; firstLevelXp: number; stepXp: number; ranks: number };
  /** Minutos del objetivo diario → lecciones que lo cumplen (la duración real varía; se mide por lecciones). */
  dailyGoalLessonsPerFiveMinutes: number;
  streak: {
    milestones: readonly number[];
    /** Actividad mínima de un día válido (S31). */
    minLessonsPerDay: number;
    maxProtectors: number;
    /** Hitos que regalan un protector. */
    protectorMilestones: readonly number[];
  };
  chests: Record<ChestRarity, { coins: readonly [number, number]; protectorChance: number }>;
  quests: { dailyCount: number; weeklyCount: number; catalog: readonly QuestDef[] };
  achievements: readonly AchievementDef[];
  energy: { max: number; regenMinutes: number };
}
