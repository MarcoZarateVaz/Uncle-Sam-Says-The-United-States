import { useLiveQuery } from 'dexie-react-hooks';
import { useTranslation } from 'react-i18next';
import {
  db,
  LOCAL_PROFILE_ID,
  type LocationProfile,
  type Preferences,
  type Profile,
  type UserProgress,
} from '../database/db.ts';
import { computeStreak, type StreakSummary } from '../engines/progress/streak.ts';
import { computePath, type LessonProgress, type PathNode } from '../engines/learning/path.ts';
import { contentEpoch, flatLessons } from '../content/index.ts';
import { learningConfig } from '../config/learning.ts';
import { todayLocal } from '../services/clock.ts';
import type { Locale } from '../content/schema.ts';
import { isLocale } from '../i18n/index.ts';
import { streakInputs, totalXp, coinBalance } from '../services/wallet.ts';
import { levelFromXp, type LevelInfo } from '../engines/gamification/levels.ts';
import { gamificationConfig } from '../config/gamification.ts';
import type { Snapshot } from '../services/adaptive.ts';
import type { PlayerState } from '../engines/store/catalog.ts';
import type { AvatarLook } from '../components/AvatarLayers.tsx';

/** undefined = cargando; null = no existe todavía. */
export function useProfile(): Profile | null | undefined {
  return useLiveQuery(async () => (await db.profiles.get(LOCAL_PROFILE_ID)) ?? null, []);
}

export function usePreferences(): Preferences | null | undefined {
  return useLiveQuery(async () => (await db.preferences.get(LOCAL_PROFILE_ID)) ?? null, []);
}

export function useLocationProfile(): LocationProfile | null | undefined {
  return useLiveQuery(async () => (await db.locationProfiles.get(LOCAL_PROFILE_ID)) ?? null, []);
}

export function useStreak(): StreakSummary | undefined {
  return useLiveQuery(async () => {
    const { days, shielded } = await streakInputs();
    return computeStreak(days, todayLocal(), shielded);
  }, []);
}

export function useProgress(): Record<string, UserProgress> | undefined {
  return useLiveQuery(async () => {
    const rows = await db.userProgress
      .where('[profileId+lessonId]')
      .between([LOCAL_PROFILE_ID, ''], [LOCAL_PROFILE_ID, '￿'])
      .toArray();
    return Object.fromEntries(rows.map((r) => [r.lessonId, r]));
  }, []);
}

export function useStudyDayCount(): number | undefined {
  return useLiveQuery(() => db.studyDays.count(), []);
}

export function usePath(): { nodes: PathNode[]; currentIndex: number } | undefined {
  const progress = useProgress();
  const profile = useProfile();
  if (!progress || profile === undefined) return undefined;
  const map: Record<string, LessonProgress> = {};
  for (const [id, p] of Object.entries(progress)) {
    map[id] = {
      completedCount: p.completedCount,
      bestAccuracy: p.bestAccuracy,
      lastAccuracy: p.lastAccuracy,
      inProgress: p.status === 'in_progress',
    };
  }
  return computePath(
    flatLessons.map((l) => ({ id: l.lesson.id, kind: l.lesson.kind })),
    map,
    learningConfig,
    profile?.placementIndex ?? 0,
  );
}

export function useLocale(): Locale {
  const { i18n } = useTranslation();
  return isLocale(i18n.language) ? i18n.language : 'en';
}

/** Texto de contenido en el idioma de la interfaz (S10). */
export function loc(text: Record<Locale, string>, locale: Locale): string {
  return text[locale] || text.en;
}

export interface Wallet {
  level: LevelInfo;
  coins: number;
}

/** Nivel y monedas para la barra superior: proyecciones del ledger. */
export function useWallet(): Wallet | undefined {
  return useLiveQuery(
    async () => ({ level: levelFromXp(await totalXp(), gamificationConfig.levels), coins: await coinBalance() }),
    [],
  );
}

/** Avatar guardado, o el prediseñado del perfil. Se repinta al comprar, equipar o guardar. */
export function useAvatarLook(): AvatarLook | undefined {
  return useLiveQuery(async () => {
    await Promise.all([db.settings.toArray(), db.inventoryLedger.toArray()]);
    // La tienda se carga bajo demanda: no pesa en el arranque (presupuesto de JS inicial, S50).
    return (await import('../services/store.ts')).loadAvatar();
  }, []);
}

/** Estado de la persona para la tienda: saldo, nivel, medallas, racha, propiedad y protectores. */
export function usePlayerState(): PlayerState | undefined {
  return useLiveQuery(async () => {
    await Promise.all([db.coinLedger.count(), db.inventoryLedger.count(), db.xpLedger.count()]);
    return (await import('../services/store.ts')).loadPlayerState();
  }, []);
}

/** Instantánea adaptativa (preparación, colas y recomendaciones). Se recalcula al responder cualquier pregunta. */
export function useAdaptive(stateId: string | null | undefined): Snapshot | undefined {
  return useLiveQuery(async () => {
    if (stateId === undefined) return undefined;
    await Promise.all([db.questionStats.count(), db.simulations.count()]);
    const { gradableRefs, snapshot } = await import('../services/adaptive.ts');
    return snapshot(gradableRefs({ stateId }));
  }, [stateId, contentEpoch]);
}
