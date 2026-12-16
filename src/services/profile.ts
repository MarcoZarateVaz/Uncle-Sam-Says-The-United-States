import { db, LOCAL_PROFILE_ID, type LocationProfile, type Preferences, type Profile } from '../database/db.ts';
import type { Locale } from '../content/schema.ts';
import { systemClock } from './clock.ts';
import type { Clock } from '../engines/clock.ts';

export const DAILY_GOALS = [
  { id: 'casual', minutes: 5 },
  { id: 'regular', minutes: 10 },
  { id: 'committed', minutes: 15 },
  { id: 'intense', minutes: 20 },
  { id: 'advanced', minutes: 30 },
] as const;

export const AVATAR_IDS = ['avatar.1', 'avatar.2', 'avatar.3', 'avatar.4', 'avatar.5', 'avatar.6'] as const;

export function defaultProfile(clock: Clock = systemClock): Profile {
  const now = clock.now();
  return {
    id: LOCAL_PROFILE_ID,
    createdAt: now,
    updatedAt: now,
    onboardingCompleted: false,
    dailyGoalMinutes: 10,
    examFiledDate: null,
    examChoice: 'unknown',
    examVersionId: null,
    englishLevel: null,
    speakingComfort: null,
    interviewDate: null,
    avatarId: AVATAR_IDS[0],
    timeZone: clock.timeZone(),
    placementIndex: 0,
  };
}

export function defaultPreferences(locale: Locale): Preferences {
  return {
    profileId: LOCAL_PROFILE_ID,
    locale,
    theme: 'system',
    textSize: 'normal',
    motion: 'system',
    showTranslations: true,
  };
}

export async function getProfile(): Promise<Profile | undefined> {
  return db.profiles.get(LOCAL_PROFILE_ID);
}

export async function saveProfile(patch: Partial<Omit<Profile, 'id'>>, clock: Clock = systemClock): Promise<Profile> {
  return db.transaction('rw', db.profiles, async () => {
    const current = (await db.profiles.get(LOCAL_PROFILE_ID)) ?? defaultProfile(clock);
    const next: Profile = { ...current, ...patch, id: LOCAL_PROFILE_ID, updatedAt: clock.now() };
    await db.profiles.put(next);
    return next;
  });
}

export async function savePreferences(
  patch: Partial<Omit<Preferences, 'profileId'>>,
  locale: Locale,
): Promise<Preferences> {
  return db.transaction('rw', db.preferences, async () => {
    const current = (await db.preferences.get(LOCAL_PROFILE_ID)) ?? defaultPreferences(locale);
    const next = { ...current, ...patch, profileId: LOCAL_PROFILE_ID };
    await db.preferences.put(next);
    return next;
  });
}

export async function saveLocation(
  patch: Partial<Omit<LocationProfile, 'profileId' | 'updatedAt'>>,
  clock: Clock = systemClock,
): Promise<LocationProfile> {
  return db.transaction('rw', db.locationProfiles, async () => {
    const current = (await db.locationProfiles.get(LOCAL_PROFILE_ID)) ?? {
      profileId: LOCAL_PROFILE_ID,
      stateId: null,
      representative: null,
      updatedAt: 0,
    };
    const next: LocationProfile = { ...current, ...patch, profileId: LOCAL_PROFILE_ID, updatedAt: clock.now() };
    await db.locationProfiles.put(next);
    return next;
  });
}

/** Pide al navegador que no borre los datos (S51). Devuelve si quedó persistente. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (await navigator.storage?.persisted?.()) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
