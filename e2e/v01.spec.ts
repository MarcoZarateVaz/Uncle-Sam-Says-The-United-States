import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { onboard, playLesson } from './helpers.ts';

test.describe('V01: una persona completa el onboarding y una lección', () => {
  test('en español, con progreso guardado y reflejado en la ruta', async ({ page }) => {
    await onboard(page, { language: 'Español', state: 'CA' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByText('Contenido de demostración', { exact: false }).first()).toBeVisible();
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Empezar' }).click();
    await expect(page).toHaveURL(/lesson\//);
    await playLesson(page);
    await expect(page.getByRole('heading', { name: 'Lección completada' })).toBeVisible();
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page).toHaveURL(/learn$/);
    await expect(page.locator('.node').first()).not.toHaveClass(/node--locked/);
    // La racha cuenta el día de hoy y persiste tras recargar.
    await page.reload();
    await expect(page.locator('a.chip[href$="/streak"]').first()).toHaveAttribute('data-active', 'true');
  });

  test('una lección a medias se reanuda donde se dejó', async ({ page }) => {
    await onboard(page);
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button').last().click();
    const body = page.locator('.lesson__body');
    await body.locator('label.choice').first().click();
    await page.locator('.lesson__foot button').click();
    await page.locator('.lesson__foot [role="status"] button').click();
    await page.reload();
    await expect(page.locator('.notice').first()).toBeVisible();
    await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');
  });

  test('cambiar a chino actualiza la interfaz y el idioma del documento', async ({ page }) => {
    await onboard(page, { language: '简体中文' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
    await expect(page.getByRole('navigation').first()).toContainText('学习');
  });

  for (const lang of ['English', 'Tagalog', 'Tiếng Việt']) {
    test(`onboarding y lección en ${lang}`, async ({ page }) => {
      await onboard(page, { language: lang });
      await page.locator('.node--current').click();
      await page.getByRole('dialog').getByRole('button').last().click();
      await playLesson(page);
      await expect(page).toHaveURL(/results\//);
    });
  }
});

test.describe('Accesibilidad (S44)', () => {
  for (const path of ['learn', 'profile', 'settings', 'my-state', 'missions']) {
    test(`/${path} sin infracciones de axe`, async ({ page }) => {
      await onboard(page);
      await page.goto(`./${path}`);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
  test('la bienvenida y una lección sin infracciones de axe', async ({ page }) => {
    await page.goto('./');
    let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    await onboard(page);
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button').last().click();
    await expect(page.locator('.lesson__body h1')).toBeVisible();
    results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});
