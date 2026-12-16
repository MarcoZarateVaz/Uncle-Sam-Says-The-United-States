import { expect, test } from '@playwright/test';
import { onboard, playLesson } from './helpers.ts';

test('V01 sin conexión: tras la primera visita, la app abre y completa una lección offline', async ({
  page,
  context,
}) => {
  // El service worker precarga toda la app (crece con cada fase): en CI, con dos procesos a la vez, puede pasar de 30 s.
  test.setTimeout(90_000);
  await onboard(page);
  await page.waitForFunction(async () => {
    const reg = await navigator.serviceWorker?.getRegistration();
    return !!reg?.active;
  });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.node').first()).toBeVisible();
  await expect(page.getByText(/sin conexión/i).first()).toBeVisible();
  await page.locator('.node--current').click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await playLesson(page);
  await expect(page).toHaveURL(/results\//);
  // Ruta profunda sin conexión: la navegación recibe la app, no un error.
  await page.goto('./settings');
  await expect(page.locator('h1')).toBeVisible();
  await context.setOffline(false);
});
