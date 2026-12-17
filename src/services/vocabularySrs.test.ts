import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../database/db.ts';
import { scheduleWord } from '../engines/learning/vocabulary.ts';
import { deleteAllData } from './backup.ts';
import { recordWords } from './vocabulary.ts';

const NOW = Date.UTC(2026, 11, 17, 12);
const DAY = 86_400_000;

beforeEach(async () => {
  await deleteAllData();
});

describe('repaso de vocabulario con el programador FSRS (S27-R01)', () => {
  it('un fallo vuelve hoy y los aciertos alargan el intervalo', () => {
    const miss = scheduleWord(undefined, false, NOW, '2026-12-17');
    expect(miss.nextReviewOn).toBe('2026-12-17');
    let s = scheduleWord(undefined, true, NOW, '2026-12-17');
    let t = NOW;
    const days: number[] = [];
    for (let i = 0; i < 4; i++) {
      t = (s.card.due ?? t) + 1000;
      s = scheduleWord(s.card, true, t, '2026-12-17');
      days.push(Math.round(((s.card.due ?? t) - t) / DAY));
    }
    expect(days[3]).toBeGreaterThan(days[0] ?? 0);
    expect(s.card.reps).toBe(5);
  });

  it('recordWords guarda la tarjeta y deriva el día del repaso; una palabra antigua sin tarjeta la crea', async () => {
    const ctx = { questionId: null, now: NOW, today: '2026-12-17' };
    await db.vocabulary.put({
      id: 'vote',
      word: 'vote',
      language: 'en',
      translation: null,
      meaning: null,
      category: 'general',
      conceptIds: [],
      examples: [],
      audio: 'tts',
      seen: 1,
      correct: 1,
      errors: 0,
      lastPracticedAt: NOW,
      avgResponseMs: null,
      skills: {
        meaning: { correct: 1, errors: 0, streak: 1 },
        listening: { correct: 0, errors: 0, streak: 0 },
        writing: { correct: 0, errors: 0, streak: 0 },
        speaking: { correct: 0, errors: 0, streak: 0 },
      },
      state: 'learning',
      nextReviewOn: '2026-12-18',
      favorite: false,
      difficult: false,
      savedAt: NOW,
    });
    await db.transaction('rw', db.vocabulary, () =>
      recordWords([{ word: 'vote', skill: 'meaning', correct: false }], ctx),
    );
    const w = await db.vocabulary.get('vote');
    expect(w?.card?.reps).toBe(1);
    expect(w?.nextReviewOn).toBe('2026-12-17');
    expect(w?.errors).toBe(1);
  });
});
