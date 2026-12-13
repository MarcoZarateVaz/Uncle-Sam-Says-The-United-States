import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, playLesson } from './helpers.ts';

// Día local fijo en Los Ángeles para que las fechas del calendario sean deterministas (V03, V04).
test.use({ timezoneId: 'America/Los_Angeles' });

async function startLesson(page: Page) {
  await page.goto('./learn');
  await page.locator('.node--current').click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await playLesson(page);
  await expect(page).toHaveURL(/results\//);
  await expect(page.getByTestId('rewards')).toBeVisible();
}

const coinsChip = (page: Page) => page.locator('.topbar a[href$="/store"], .aside a[href$="/store"]').first();

test.describe('Gamificación (F2)', () => {
  test('V02 premio único: recargar y abrir otra pestaña no duplica XP ni monedas', async ({ page, context }) => {
    await page.clock.install({ time: new Date('2026-12-13T10:00:00-08:00') });
    await onboard(page);
    await startLesson(page);
    const rewards = page.getByTestId('rewards');
    await expect(rewards).toContainText(/primeros pasos/i);
    const before = (await rewards.textContent()) ?? '';
    const resultsUrl = page.url();
    await page.goto('./learn');
    await expect(coinsChip(page)).toHaveAttribute('aria-label', /[1-9]/);
    const coins = (await coinsChip(page).getAttribute('aria-label')) ?? '';
    await page.goto(resultsUrl);
    await page.reload();
    await expect(page.getByTestId('rewards')).toHaveText(before);
    const other = await context.newPage();
    await other.goto(resultsUrl);
    await expect(other.getByTestId('rewards')).toHaveText(before);
    await other.goto('./learn');
    await expect(coinsChip(other)).toHaveAttribute('aria-label', coins);
    await other.close();
    await page.goto('./learn');
    await expect(coinsChip(page)).toHaveAttribute('aria-label', coins);
  });

  test('V03 día local: estudiar a las 23:50 cuenta para ese día y al día siguiente empieza otro', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-13T23:50:00-08:00') });
    await onboard(page);
    await startLesson(page);
    await page.goto('./streak');
    await expect(page.locator('td[data-date="2026-12-13"]')).toHaveAttribute('data-state', 'today');
    await expect(page.locator('td[data-date="2026-12-13"]')).toHaveAttribute('data-studied', 'true');
    await page.clock.setSystemTime(new Date('2026-12-14T09:00:00-08:00'));
    await page.reload();
    await expect(page.locator('td[data-date="2026-12-13"]')).toHaveAttribute('data-state', 'studied');
    await expect(page.locator('td[data-date="2026-12-14"]')).toHaveAttribute('data-state', 'today');
    await expect(page.locator('td[data-date="2026-12-15"]')).toHaveAttribute('data-state', 'future');
    // Estudiar el día nuevo suma un segundo día a la racha.
    await startLesson(page);
    await page.goto('./streak');
    await expect(page.locator('td[data-date="2026-12-14"]')).toHaveAttribute('data-studied', 'true');
    await expect(page.locator('.stat__value').first()).toHaveText(/2/);
  });

  test('V04 protección: un día sin actividad se cubre una vez y el calendario coincide con el stock', async ({
    page,
  }) => {
    await page.clock.install({ time: new Date('2026-12-13T10:00:00-08:00') });
    await onboard(page);
    await startLesson(page);
    await page.goto('./streak');
    await expect(page.getByTestId('protector-stock')).toHaveText('1/2');
    await page.clock.setSystemTime(new Date('2026-12-15T10:00:00-08:00'));
    await page.goto('./learn');
    // La racha sigue viva en el indicador antes de abrir el calendario.
    const chip = page.locator('a.chip[href$="/streak"]:visible').first();
    await expect(chip).toHaveAttribute('aria-label', /1/);
    // Desde la barra superior (columna derecha en escritorio).
    await chip.click();
    await expect(page.locator('td[data-date="2026-12-14"]')).toHaveAttribute('data-state', 'protected');
    await expect(page.getByTestId('protector-stock')).toHaveText('0/2');
    // Desde Perfil: el mismo calendario y el mismo stock, sin gastar otro protector.
    await page.goto('./profile');
    await page.locator('a[href$="/streak"].list-link').click();
    await expect(page.locator('td[data-date="2026-12-14"]')).toHaveAttribute('data-state', 'protected');
    await expect(page.getByTestId('protector-stock')).toHaveText('0/2');
    await expect(page.locator('td[data-state="protected"]')).toHaveCount(1);
  });

  test('V05 medalla: pendiente antes de la condición, obtenida después y coherente tras reiniciar', async ({
    page,
  }) => {
    await page.clock.install({ time: new Date('2026-12-13T10:00:00-08:00') });
    await onboard(page);
    await page.goto('./medals');
    await expect(page.getByTestId('medal-first-steps')).toHaveAttribute('data-state', 'pending');
    await startLesson(page);
    await expect(page.getByTestId('rewards')).toContainText(/primeros pasos/i);
    // Desde Misiones y desde Perfil se ve la misma colección.
    await page.goto('./missions');
    await page.locator('a[href$="/medals"]').first().click();
    await expect(page.getByTestId('medal-first-steps')).toHaveAttribute('data-state', 'progress');
    await expect(page.getByTestId('medal-first-steps')).toContainText(/obtenida el/i);
    const fromMissions = (await page.getByTestId('medal-first-steps').textContent()) ?? '';
    await page.goto('./profile');
    await page.locator('a[href$="/medals"].list-link').click();
    await expect(page.getByTestId('medal-first-steps')).toHaveText(fromMissions);
    await page.reload();
    await expect(page.getByTestId('medal-first-steps')).toHaveText(fromMissions);
  });

  test('cofre: vista previa, apertura con animación omitible y sin doble entrega', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-13T10:00:00-08:00') });
    await onboard(page);
    // La meta por defecto pide dos lecciones; al cumplirla llega un cofre común.
    await startLesson(page);
    await startLesson(page);
    await page.goto('./chest');
    await expect(page.getByText(/contiene de 5 a 10 estrellas/i)).toBeVisible();
    await page.getByRole('button', { name: /abrir/i }).first().click();
    await expect(page.getByRole('dialog').getByRole('status')).toContainText(/recibiste/i);
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /continuar/i })
      .click();
    await expect(page.getByText(/abierto/i).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /^abrir$/i })).toHaveCount(0);
  });

  for (const path of ['streak', 'missions', 'medals', 'chest', 'level-up']) {
    test(`/${path} sin infracciones de axe`, async ({ page }) => {
      await page.clock.install({ time: new Date('2026-12-13T10:00:00-08:00') });
      await onboard(page);
      await startLesson(page);
      let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
        [],
      );
      await page.goto(`./${path}`);
      await page.waitForLoadState('networkidle');
      results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
        [],
      );
    });
  }
});
