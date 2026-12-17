import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers.ts';

/** Auditoría automática de accesibilidad (S50-R02). No sustituye a una prueba con lector de pantalla real. */
const ROUTES = [
  'learn',
  'sections',
  'practice',
  'practice/words',
  'practice/writing',
  'practice/mock',
  'practice/conversation',
  'interview',
  'missions',
  'medals',
  'streak',
  'stats',
  'store',
  'inventory',
  'avatar',
  'chest',
  'level-up',
  'profile',
  'my-state',
  'sources',
  'install',
  'help',
  'report',
  'reports',
  'settings',
  'settings/accessibility',
  'settings/audio',
  'settings/voice',
  'settings/data',
  'settings/notifications',
  'updates',
];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map(
    (v) =>
      `${v.id}: ${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join(' | ')}`,
  );

test.describe('Auditoría de accesibilidad', () => {
  test('ninguna pantalla tiene infracciones de axe WCAG 2.2 AA', async ({ page }) => {
    test.setTimeout(180_000);
    await onboard(page);
    const found: string[] = [];
    for (const r of ROUTES) {
      await page.goto(`./${r}`);
      await expect(page.locator('main h1, #main h1').first()).toBeVisible();
      for (const v of await violations(page)) found.push(`/${r} → ${v}`);
    }
    expect(found).toEqual([]);
  });

  test('con texto grande y movimiento reducido no se pierde contenido ni aparece scroll horizontal', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await onboard(page);
    await page.goto('./settings/accessibility');
    await page
      .getByLabel(/muy grande|Muy grande|Extra/i)
      .first()
      .check()
      .catch(() => undefined);
    const wide: string[] = [];
    for (const r of ['learn', 'practice', 'missions', 'store', 'profile', 'settings', 'help', 'report']) {
      await page.goto(`./${r}`);
      await expect(page.locator('#main h1, main h1').first()).toBeVisible();
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 1) wide.push(`/${r}: +${over}px`);
    }
    expect(wide).toEqual([]);
  });

  test('todo se alcanza con el teclado y el foco siempre se ve', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice');
    await expect(page.locator('#main h1, main h1').first()).toBeVisible();
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const outlined = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
        const shadow = cs.boxShadow !== 'none';
        const r = el.getBoundingClientRect();
        return {
          id: `${el.tagName}.${el.className}|${el.textContent?.trim().slice(0, 20)}`,
          visible: outlined || shadow,
          w: r.width,
          h: r.height,
        };
      });
      if (!info) continue;
      seen.add(info.id);
      expect(info.visible, `sin indicador de foco: ${info.id}`).toBe(true);
    }
    expect(seen.size).toBeGreaterThan(8);
  });
});
