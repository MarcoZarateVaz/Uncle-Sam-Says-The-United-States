import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, playLesson } from './helpers.ts';

test.use({ timezoneId: 'America/Los_Angeles' });

async function firstLesson(page: Page) {
  await page.goto('./learn');
  await page.locator('.node--current').click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await playLesson(page);
  await expect(page).toHaveURL(/results\//);
}

test.describe('Aprendizaje adaptativo (F5)', () => {
  test('V09 preparación: sin evidencia no hay cifra ni habilidades inventadas; estudiar llena las colas', async ({
    page,
  }) => {
    await onboard(page);
    await page.goto('./stats');
    await expect(page.getByTestId('insufficient')).toBeVisible();
    await expect(page.getByTestId('readiness-score')).toHaveCount(0);
    for (const c of ['civic', 'listening', 'reading', 'writing', 'speaking', 'simulations', 'consistency']) {
      await expect(page.getByTestId(`score-${c}`)).toContainText(/sin evidencia/i);
    }
    await expect(page.getByText(/no la probabilidad/i)).toBeVisible();
    await expect(page.getByTestId('q-due')).toHaveText('0');
    const newBefore = Number(await page.getByTestId('q-new').textContent());
    expect(newBefore).toBeGreaterThan(0);

    await firstLesson(page);
    await page.goto('./stats');
    expect(Number(await page.getByTestId('q-new').textContent())).toBeLessThan(newBefore);
  });

  test('un error en la práctica individual pasa a «Mis errores» y no resta nada', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice/errors');
    await expect(page.getByTestId('available')).toContainText(/no tienes errores/i);
    await expect(page.getByTestId('practice-start')).toBeDisabled();

    await page.goto('./practice/question');
    await page.locator('#pick-q').selectOption({ index: 1 });
    await page.getByTestId('practice-start').click();
    await page.locator('#practice-answer').fill('zzz qqq');
    await page
      .getByRole('button', { name: /comprobar|responder|enviar/i })
      .first()
      .click();
    await expect(page.getByTestId('practice-feedback')).toBeVisible();
    await page.getByRole('button', { name: /siguiente/i }).click();
    await expect(page.getByTestId('practice-done')).toContainText(/1 para volver a repasar/i);

    await page.goto('./practice/errors');
    await expect(page.getByTestId('available')).toContainText('1');
    await page.getByTestId('practice-start').click();
    await expect(page.locator('#practice-answer')).toBeVisible();
  });

  test('repaso: lo estudiado vence con el tiempo y funciona sin conexión', async ({ page, context }) => {
    // El service worker precarga toda la app: en CI puede tardar más de 30 s.
    test.setTimeout(90_000);
    await page.clock.install({ time: new Date('2026-12-16T10:00:00-08:00') });
    await onboard(page);
    await page.goto('./practice/review');
    await expect(page.getByTestId('practice-start')).toBeDisabled();
    await firstLesson(page);
    await page.goto('./practice/review');
    await expect(page.getByTestId('practice-start')).toBeEnabled();
    await page.clock.setSystemTime(new Date('2026-12-30T10:00:00-08:00'));
    await page.waitForFunction(async () => !!(await navigator.serviceWorker?.getRegistration())?.active);
    await page.reload();
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByTestId('practice-start')).toBeEnabled();
    await page.getByTestId('practice-start').click();
    await expect(page.locator('#practice-answer')).toBeVisible();
    await context.setOffline(false);
  });

  for (const path of ['stats', 'practice/review', 'practice/errors', 'practice/question']) {
    test(`accesibilidad WCAG 2.2 AA en /${path}`, async ({ page }) => {
      await onboard(page);
      await page.goto(`./${path}`);
      await page.waitForLoadState('networkidle');
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

test.describe('Centro de práctica (F5)', () => {
  test('S42: duración, modos y práctica por tema', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice');
    await expect(page.getByTestId('daily')).toBeVisible();
    await page.getByTestId('duration-2').click();
    await expect(page.getByTestId('duration-note')).toContainText('3');
    await page.getByTestId('duration-10').click();
    await expect(page.getByTestId('duration-note')).toContainText('15');
    await page.getByRole('link', { name: /preguntas aleatorias/i }).click();
    await expect(page).toHaveURL(/practice\/random\?n=15/);
    await page.getByTestId('practice-start').click();
    await expect(page.locator('#practice-answer')).toBeVisible();
    await expect(page.getByText(/Pregunta 1 de \d+/).first()).toBeVisible();

    await page.goto('./practice/topic');
    await expect(page.getByTestId('practice-start')).toBeDisabled();
    await page.locator('#pick-cat').selectOption({ index: 1 });
    await expect(page.getByTestId('practice-start')).toBeEnabled();
  });

  for (const path of ['practice', 'practice/topic', 'practice/random', 'practice/new', 'practice/due']) {
    test(`accesibilidad WCAG 2.2 AA en /${path}`, async ({ page }) => {
      await onboard(page);
      await page.goto(`./${path}`);
      await page.waitForLoadState('networkidle');
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});
