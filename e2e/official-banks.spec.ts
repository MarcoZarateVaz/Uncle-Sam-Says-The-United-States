import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { attemptQuestionIds, onboard } from './helpers.ts';

const bank = (k: '2008' | '2025') =>
  JSON.parse(readFileSync(new URL(`../src/content/banks/uscis-${k}.json`, import.meta.url), 'utf8')) as {
    questions: { text: string }[];
  };

const byDate = (date: string) => async (page: Page) => {
  await page.locator('input[name="exam"]').first().check();
  await page.locator('#filed').fill(date);
};
const byChoice = (id: string) => async (page: Page) => {
  await page.locator('#exam-version').selectOption(id);
};

async function startFirstLesson(page: Page) {
  await page.locator('.node--current').click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await expect(page.locator('.lesson__body')).toBeVisible();
}

test.describe('bancos oficiales de USCIS', () => {
  test('N-400 del 20/10/2025 → banco 2025: la lección usa sus preguntas y no hay aviso de demostración', async ({
    page,
  }) => {
    await onboard(page, { exam: byDate('2025-10-20') });
    await expect(page.locator('.notice').filter({ hasText: /demostración/i })).toHaveCount(0);
    await startFirstLesson(page);
    const ids = await attemptQuestionIds(page);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => /^q\.2025\.\d{3}$/.test(id))).toBe(true);
    expect(ids.every((id) => Number(id.slice(-3)) <= 4)).toBe(true);
  });

  test('N-400 del 19/10/2025 → banco 2008', async ({ page }) => {
    await onboard(page, { exam: byDate('2025-10-19') });
    await startFirstLesson(page);
    const ids = await attemptQuestionIds(page);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => /^q\.2008\.\d{3}$/.test(id))).toBe(true);
  });

  test('sin fecha ni elección no se asume versión: contenido DEMO y aviso para elegir', async ({ page }) => {
    await onboard(page);
    const notice = page.locator('.notice').filter({ hasText: /demostración/i });
    await expect(notice).toBeVisible();
    await notice.getByRole('link').click();
    await expect(page).toHaveURL(/profile$/);
    await page.locator('#exam-version').selectOption('civics-2025');
    await page.goto('./learn');
    await expect(page.locator('.notice').filter({ hasText: /demostración/i })).toHaveCount(0);
    await startFirstLesson(page);
    const ids = await attemptQuestionIds(page);
    expect(ids.every((id) => id.startsWith('q.2025.'))).toBe(true);
  });

  test('sin conexión: tras recargar, la lección y el simulacro siguen usando el banco elegido', async ({
    page,
    context,
  }) => {
    // El service worker precarga toda la app: en CI puede tardar más de 30 s.
    test.setTimeout(90_000);
    await onboard(page, { exam: byChoice('civics-2008') });
    await page.waitForFunction(async () => !!(await navigator.serviceWorker?.getRegistration())?.active);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.node').first()).toBeVisible();
    await startFirstLesson(page);
    const ids = await attemptQuestionIds(page);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((id) => id.startsWith('q.2008.'))).toBe(true);

    await page.goto('./practice/mock');
    await expect(page.getByText(/10 preguntas; necesitas 6/)).toBeVisible();
    await page.getByRole('button', { name: 'Empezar el simulacro' }).click();
    await expect(page.locator('#mock-answer')).toBeVisible();
    const officialTexts = new Set(bank('2008').questions.map((q) => q.text));
    const shown = (await page.locator('form p[lang="en"]').first().innerText()).trim();
    expect(officialTexts.has(shown)).toBe(true);
    await context.setOffline(false);
  });

  test('el simulacro 2008 aplica 10 preguntas y 6 aciertos: 5 fallos suspenden', async ({ page }) => {
    await onboard(page, { exam: byChoice('civics-2008') });
    await page.goto('./practice/mock');
    await expect(page.getByText(/10 preguntas; necesitas 6 correctas/)).toBeVisible();
    await page.getByRole('button', { name: 'Empezar el simulacro' }).click();
    for (let i = 0; i < 5; i++) {
      await page.locator('#mock-answer').fill('purple elephant');
      await page.getByRole('button', { name: 'Comprobar respuesta' }).click();
      await page.getByRole('button', { name: /Siguiente pregunta|Responder de nuevo/ }).click();
    }
    await expect(page.getByText('Aún no apruebas. Sigue practicando.')).toBeVisible();
  });

  test('el simulacro 2025 pide 20 preguntas y 12 aciertos', async ({ page }) => {
    await onboard(page, { exam: byChoice('civics-2025') });
    await page.goto('./practice/mock');
    await expect(page.getByText(/20 preguntas; necesitas 12 correctas/)).toBeVisible();
  });
});

test('/practice/mock sin infracciones de axe con un banco oficial', async ({ page }) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  await onboard(page, { exam: byChoice('civics-2025') });
  await page.goto('./practice/mock');
  await expect(page.getByText(/20 preguntas; necesitas 12/)).toBeVisible();
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(res.violations).toEqual([]);
});

test('al elegir su estado salen capital, gobernador y senadores verificados', async ({ page }) => {
  await onboard(page, { exam: byChoice('civics-2025'), state: 'TX' });
  await page.goto('./my-state');
  const card = page.locator('dl.card');
  await expect(card).toContainText('Austin');
  await expect(card).toContainText('Greg Abbott');
  await expect(card).toContainText('Ted Cruz');
  await expect(card).toContainText('John Cornyn');
});
