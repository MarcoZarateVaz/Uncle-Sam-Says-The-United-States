import { expect, test } from '@playwright/test';
import { onboard } from './helpers.ts';

for (const width of [320, 360, 412]) {
  test(`la ruta cabe completa en ${width} px de ancho (sin nodos ni textos fuera de la pantalla)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await onboard(page);
    await expect(page.locator('.path__item').first()).toBeVisible();
    const outside = await page.evaluate(() =>
      [...document.querySelectorAll('.path__item, .path__item *')]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && (r.left < -0.5 || r.right > window.innerWidth + 0.5);
        })
        .map(
          (e) =>
            `${e.className} ${Math.round(e.getBoundingClientRect().left)}..${Math.round(e.getBoundingClientRect().right)}`,
        ),
    );
    expect(outside).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
