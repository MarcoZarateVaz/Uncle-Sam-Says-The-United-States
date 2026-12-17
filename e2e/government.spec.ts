import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { onboard } from './helpers.ts';

test.describe('Vigencia de datos gubernamentales (F6, S14-R03/R04)', () => {
  test('Mi estado muestra la fecha de verificación de los datos', async ({ page }) => {
    await onboard(page);
    await page.goto('./my-state');
    await expect(page.getByTestId('gov-verified-on')).toContainText(/\d{4}-\d{2}-\d{2}/);
  });

  test('con la fecha del dispositivo muy posterior a la verificación avisa de reverificar', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-02-20T15:00:00Z') });
    await onboard(page);
    await page.goto('./my-state');
    await expect(page.getByTestId('gov-reverify')).toContainText(/pueden haber cambiado/i);
    await page.waitForTimeout(400);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
    expect(res.violations.map((v) => v.id)).toEqual([]);
  });
});
