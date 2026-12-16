import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers.ts';

/** Concede estrellas de prueba escribiendo en el ledger real, como haría una lección. */
async function grant(page: Page, amount: number, key: string) {
  await page.evaluate(
    async ({ amount, key }) => {
      const db: IDBDatabase = await new Promise((res, rej) => {
        const r = indexedDB.open('uss-user');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      const rows = await new Promise<{ balanceAfter: number }[]>((res) => {
        const q = db.transaction('coinLedger').objectStore('coinLedger').getAll();
        q.onsuccess = () => res(q.result);
      });
      const balance = rows.reduce((a, r) => a + ((r as unknown as { amount: number }).amount ?? 0), 0);
      await new Promise<void>((res) => {
        const tx = db.transaction('coinLedger', 'readwrite');
        tx.objectStore('coinLedger').add({
          id: key,
          idempotencyKey: key,
          profileId: 'local',
          source: 'bonus',
          amount,
          reason: 'test',
          occurredAt: Date.now(),
          localDate: '2026-12-14',
          sourceRef: 'e2e',
          balanceAfter: balance + amount,
        });
        tx.oncomplete = () => res();
      });
      db.close();
    },
    { amount, key },
  );
}

const balance = (page: Page) => page.getByTestId('store-balance');

test.describe('Personajes y tienda (F4)', () => {
  test('V06 compra: cancelar, sin saldo y doble confirmación cobran una sola vez', async ({ page }) => {
    await onboard(page);
    await grant(page, 30, 'e2e:1');
    await page.goto('./store');
    await expect(balance(page)).toContainText('30');

    // Sin saldo suficiente: se explica cuánto falta, no se puede confirmar y no cambia nada.
    await page.getByTestId('item-hat.cap').click();
    await expect(page.getByTestId('missing-coins')).toContainText('10');
    await expect(page.getByTestId('confirm-buy')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(balance(page)).toContainText('30');

    // Con saldo: cancelar una vista previa no cobra.
    await grant(page, 70, 'e2e:2');
    await page.reload();
    await expect(balance(page)).toContainText('100');
    await page.getByTestId('item-hat.cap').click();
    await expect(page.getByTestId('balance-after')).toHaveText('60');
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /cancelar/i })
      .click();
    await expect(balance(page)).toContainText('100');

    // Doble pulsación sobre confirmar: una sola compra.
    await page.getByTestId('item-hat.cap').click();
    await page.getByTestId('confirm-buy').dblclick();
    await expect(page.getByTestId('bought')).toBeVisible();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /continuar/i })
      .click();
    await expect(balance(page)).toContainText('60');
    await expect(page.getByTestId('item-hat.cap')).toHaveAttribute('data-owned', 'true');

    // Persiste tras recargar y no se puede volver a comprar.
    await page.reload();
    await expect(balance(page)).toContainText('60');
    await page.getByTestId('item-hat.cap').click();
    await expect(page.getByTestId('confirm-buy')).toBeDisabled();
    await page.keyboard.press('Escape');

    // Inventario: aparece en adquisiciones.
    await page.goto('./inventory');
    await expect(page.getByTestId('inv-hat.cap')).toBeVisible();
  });

  test('V07 avatar: equipar, guardar, verlo en Perfil sin conexión y desequipar conservando la propiedad', async ({
    page,
    context,
  }) => {
    // El service worker precarga toda la app: en CI puede tardar más de 30 s.
    test.setTimeout(90_000);
    await onboard(page);
    await grant(page, 100, 'e2e:3');
    await page.goto('./store');
    await page.getByTestId('item-hat.cap').click();
    await page.getByTestId('confirm-buy').click();
    await expect(page.getByTestId('bought')).toBeVisible();

    // Editor: vista previa, guardar y cancelar.
    await page.goto('./avatar');
    await page
      .getByRole('button', { name: /^sombreros$/i, exact: false })
      .first()
      .click();
    await page.getByTestId('opt-hat.cap').click();
    await expect(page.getByTestId('unsaved')).toBeVisible();
    await page.getByRole('button', { name: /^cancelar$/i }).click();
    await expect(page.getByTestId('unsaved')).toHaveCount(0);
    await page.getByTestId('opt-hat.cap').click();
    await page.getByRole('button', { name: /guardar avatar/i }).click();
    await expect(page.getByRole('status').filter({ hasText: /guardado/i })).toBeVisible();

    // Lo bloqueado se puede mirar pero no guardar.
    await page.getByTestId('opt-hat.civic').click();
    await expect(page.getByRole('button', { name: /guardar avatar/i })).toBeDisabled();
    await page.getByRole('button', { name: /^cancelar$/i }).click();

    // El avatar guardado se ve en Perfil, también sin conexión.
    await page.waitForFunction(async () => !!(await navigator.serviceWorker?.getRegistration())?.active);
    await page.goto('./profile');
    await page.waitForFunction(() => !!navigator.serviceWorker?.controller);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('svg[data-hat="cap"]').first()).toBeVisible();
    await context.setOffline(false);

    // Desequipar en el inventario: el avatar cambia, la propiedad continúa.
    await page.goto('./inventory');
    await page
      .getByTestId('inv-hat.cap')
      .getByRole('button', { name: /quitar/i })
      .click();
    await expect(page.getByTestId('inv-hat.cap')).toHaveAttribute('data-worn', 'false');
    await expect(page.getByTestId('inv-hat.cap').getByRole('button', { name: /equipar/i })).toBeVisible();
    await page.goto('./profile');
    await expect(page.locator('svg[data-hat="cap"]')).toHaveCount(0);
    await page.goto('./inventory');
    await expect(page.getByTestId('inv-hat.cap')).toBeVisible();
  });

  test('el águila acompaña la lección con la emoción de introducción', async ({ page }) => {
    await onboard(page);
    await page.goto('./learn');
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button').last().click();
    await expect(page.locator('.lesson__top svg.eagle')).toBeVisible();
    await expect(page.locator('.lesson__top svg.eagle')).toHaveAttribute('data-emotion', /teaching|focused/);
  });

  for (const path of ['store', 'inventory', 'avatar']) {
    test(`accesibilidad WCAG 2.2 AA en /${path}`, async ({ page }) => {
      await onboard(page);
      await grant(page, 100, `e2e:ax:${path}`);
      await page.goto(`./${path}`);
      await page.waitForLoadState('networkidle');
      const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      let r = await scan();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      if (path === 'store') {
        await page.getByTestId('item-hat.cap').click();
        // Espera a que acaben las transiciones: axe medía el contraste a mitad de una.
        await page.waitForTimeout(600);
        r = await scan();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      }
    });
  }
});
