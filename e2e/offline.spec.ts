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
  // Una página cargada antes de que el service worker se activara no queda controlada hasta la siguiente navegación:
  // se recarga hasta que lo esté (la causa del fallo intermitente en CI).
  await expect
    .poll(
      async () => {
        await page.reload();
        return page.evaluate(() => !!navigator.serviceWorker?.controller);
      },
      { timeout: 60_000, intervals: [500, 1000, 2000] },
    )
    .toBe(true);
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
