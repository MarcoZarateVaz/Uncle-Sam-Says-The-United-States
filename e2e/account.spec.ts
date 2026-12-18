import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { onboard } from './helpers.ts';

/** Sin claves de Supabase (compilación normal) la cuenta se explica y no ofrece entrar; la app sigue igual. */
test.describe('Cuenta opcional (ADR-031)', () => {
  test('sin claves: explica que no está activada, no pide datos y cumple accesibilidad', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings/account');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(res.violations).toEqual([]);
  });

  test('no hay ninguna petición a Supabase sin cuenta', async ({ page }) => {
    const hosts: string[] = [];
    page.on('request', (r) => hosts.push(new URL(r.url()).hostname));
    await onboard(page);
    await page.goto('./settings/account');
    expect(hosts.filter((h) => h.endsWith('supabase.co'))).toEqual([]);
  });
});
