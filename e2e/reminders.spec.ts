import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers.ts';

/** Los ajustes se guardan de forma asíncrona: espera a que estén en IndexedDB antes de navegar. */
async function saved(page: Page, predicate: (v: Record<string, unknown>) => boolean) {
  await expect
    .poll(async () => {
      const v = await page.evaluate(
        () =>
          new Promise<Record<string, unknown> | null>((resolve) => {
            const open = indexedDB.open('uss-user');
            open.onsuccess = () => {
              const get = open.result.transaction('settings').objectStore('settings').get('reminders');
              get.onsuccess = () => resolve((get.result?.value as Record<string, unknown>) ?? null);
              get.onerror = () => resolve(null);
            };
            open.onerror = () => resolve(null);
          }),
      );
      return v !== null && predicate(v);
    })
    .toBe(true);
}

test.describe('Recordatorios y notificaciones (F6, S46)', () => {
  test('están apagados por defecto y no aparece ningún aviso', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings/notifications');
    await expect(page.getByTestId('reminders-enabled')).not.toBeChecked();
    await expect(page.getByTestId('reminders-time')).toHaveCount(0);
    await page.goto('./learn');
    await expect(page.getByTestId('reminder-banner')).toHaveCount(0);
  });

  test('al activarlos con la hora ya pasada aparece el aviso, se descarta y no vuelve a salir', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings');
    await page.getByTestId('settings-notifications').click();
    await page.getByTestId('reminders-enabled').check();
    await page.getByTestId('reminders-time').fill('00:00');
    await saved(page, (v) => v.enabled === true && v.time === '00:00');
    await page.goto('./learn');
    const banner = page.getByTestId('reminder-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toContainText(/estudia hoy|todavía no has estudiado/i);
    await page.getByTestId('reminder-dismiss').click();
    await page.reload();
    // Quedan otros recordatorios del día (misiones); el de estudiar no se repite.
    await expect(page.getByText(/Estudia hoy/)).toHaveCount(0);
  });

  test('una categoría apagada no avisa y la pausa silencia todo', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings/notifications');
    await page.getByTestId('reminders-enabled').check();
    await page.getByTestId('reminders-time').fill('00:00');
    for (const k of ['daily_study', 'streak', 'reviews', 'missions', 'weekly_goal', 'recommendation', 'rewards'])
      await page.getByTestId(`reminder-type-${k}`).uncheck();
    await saved(page, (v) => (v.types as Record<string, boolean>).rewards === false && v.time === '00:00');
    await page.goto('./learn');
    await expect(page.getByTestId('reminder-banner')).toHaveCount(0);
    await page.goto('./settings/notifications');
    await page.getByTestId('reminder-type-daily_study').check();
    await page.getByTestId('reminders-pause-1').click();
    await expect(page.getByTestId('reminders-paused')).toBeVisible();
    await saved(page, (v) => typeof v.pausedUntil === 'string');
    await page.goto('./learn');
    await expect(page.getByTestId('reminder-banner')).toHaveCount(0);
  });

  test('el permiso del sistema solo se pide tras explicar la finalidad y la página cumple axe', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings/notifications');
    await expect(page.getByText(/no los uses como alarma/i)).toBeVisible();
    if (await page.getByTestId('reminders-system').count()) {
      await expect(page.getByTestId('reminders-explain')).toHaveCount(0);
      await page.getByTestId('reminders-system').click();
      await expect(page.getByTestId('reminders-explain')).toContainText(/nunca anuncios/i);
      await expect(page.getByTestId('reminders-allow')).toBeVisible();
    }
    await page.waitForTimeout(400);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(res.violations.map((v) => v.id)).toEqual([]);
    await page.getByTestId('reminders-enabled').check();
    await page.waitForTimeout(400);
    const res2 = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(res2.violations.map((v) => v.id)).toEqual([]);
  });
});
