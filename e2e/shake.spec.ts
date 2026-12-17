import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers.ts';

/** Envía golpes alternados como los de una sacudida real (el navegador de pruebas no tiene acelerómetro). */
async function shake(page: Page) {
  for (let i = 0; i < 5; i++) {
    await page.evaluate(
      (dir) => {
        window.dispatchEvent(
          new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x: 24 * dir, y: 4, z: 9.8 } }),
        );
      },
      i % 2 === 0 ? 1 : -1,
    );
    await page.waitForTimeout(160);
  }
}

/** Como en iOS y en Chrome reciente, el permiso de movimiento se pide con `requestPermission`; aquí se simula la respuesta. */
const permission = (page: Page, answer: 'granted' | 'denied') =>
  page.addInitScript((a) => {
    (DeviceMotionEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission = () =>
      Promise.resolve(a);
  }, answer);

test.describe('Reporte al agitar (S45-R03)', () => {
  test('está desactivado por defecto: agitar no hace nada', async ({ page }) => {
    await onboard(page);
    await shake(page);
    await expect(page.getByTestId('shake-report')).toHaveCount(0);
  });

  test('si no se concede el permiso de movimiento, queda desactivado y lo explica', async ({ page }) => {
    await permission(page, 'denied');
    await onboard(page);
    await page.goto('./settings');
    await page
      .getByTestId('settings-shake')
      .check({ force: true })
      .catch(() => undefined);
    await expect(page.getByRole('alert').filter({ hasText: /acceso al movimiento/ })).toBeVisible();
    await expect(page.getByTestId('settings-shake')).not.toBeChecked();
  });

  test('activado en Ajustes, agitar pregunta y lleva al reporte sin enviar nada', async ({ page }) => {
    await permission(page, 'granted');
    await onboard(page);
    await page.goto('./settings');
    const toggle = page.getByTestId('settings-shake');
    await expect(toggle).toBeEnabled();
    await toggle.check();
    await expect(toggle).toBeChecked();
    // El guardado es asíncrono: esperar a que esté en IndexedDB antes de navegar (si no, se pierde la carrera).
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise<boolean>((resolve) => {
              const open = indexedDB.open('uss-user');
              open.onsuccess = () => {
                const get = open.result.transaction('settings').objectStore('settings').get('shakeReport');
                get.onsuccess = () =>
                  resolve((get.result?.value as { enabled?: boolean } | undefined)?.enabled === true);
                get.onerror = () => resolve(false);
              };
              open.onerror = () => resolve(false);
            }),
        ),
      )
      .toBe(true);
    await page
      .getByRole('link', { name: /Aprender/ })
      .first()
      .click();
    await expect(page).toHaveURL(/learn$/);
    await shake(page);
    await expect(page.getByRole('dialog')).toContainText(/Reportar un problema/);
    await page.getByTestId('shake-report').click();
    await expect(page).toHaveURL(/\/report$/);
    await page.goto('./reports');
    await expect(page.getByTestId('report-row')).toHaveCount(0);
  });
});
