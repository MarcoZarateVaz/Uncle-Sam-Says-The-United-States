import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { onboard } from './helpers.ts';

test.describe('Reportes, historial y CSV (F6, S45)', () => {
  test('un reporte general se revisa, se guarda como pendiente y nunca como confirmado', async ({ page }) => {
    await onboard(page);
    await page.goto('./report');
    await page.getByLabel(/Problema de audio/).check();
    await page.locator('#report-comment').fill('No se oye la voz');
    await page.getByTestId('report-review').click();
    await expect(page.getByTestId('report-preview')).toContainText('No se oye la voz');
    await expect(page.getByTestId('report-preview')).toContainText('Problema de audio');
    await page.getByTestId('report-confirm').click();
    await expect(page.getByTestId('report-saved')).toContainText(/no se ha enviado/i);
    await page.goto('./reports');
    await expect(page.getByTestId('report-row')).toHaveCount(1);
    await expect(page.getByTestId('report-status')).toHaveText(/pendiente/i);
  });

  test('desde la retroalimentación de una lección se reporta el ejercicio con su contexto', async ({ page }) => {
    await onboard(page);
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button').last().click();
    const body = page.locator('.lesson__body');
    await expect(page.locator('.lesson__foot button')).toBeVisible();
    if (await body.locator('input[type="radio"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input.input').count()) await body.locator('input.input').fill('I am not sure');
    await page.locator('.lesson__foot button').click();
    await page.getByTestId('lesson-report').click();
    await expect(page).toHaveURL(/report\/exercise/);
    await page.getByLabel(/La respuesta oficial es incorrecta/).check();
    await page.getByTestId('report-review').click();
    await expect(page.getByTestId('report-preview')).toContainText(/Respuesta aceptada/);
    await page.getByTestId('report-confirm').click();
    await expect(page.getByTestId('report-saved')).toBeVisible();
  });

  test('el CSV se descarga con BOM, escapa las fórmulas y respeta los filtros', async ({ page }) => {
    await onboard(page);
    await page.goto('./report');
    await page.getByLabel(/Otro/).check();
    await page.locator('#report-comment').fill('=HYPERLINK("http://x")');
    await page.getByTestId('report-review').click();
    await page.getByTestId('report-confirm').click();
    await expect(page.getByTestId('report-saved')).toBeVisible();
    await page.goto('./reports');
    // Sin endpoint configurado al compilar no se ofrece enviar: se explica y queda el CSV.
    await expect(page.getByTestId('reports-no-endpoint')).toBeVisible();
    await expect(page.getByTestId('reports-sync')).toHaveCount(0);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('reports-csv').click()]);
    expect(dl.suggestedFilename()).toMatch(/^uncle-sam-says-reportes-\d{4}-\d{2}-\d{2}\.csv$/);
    const path = await dl.path();
    const { readFileSync } = await import('node:fs');
    const bytes = readFileSync(path);
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = bytes.toString('utf8');
    expect(text).toContain("'=HYPERLINK");
    // Un filtro sin coincidencias deja el botón desactivado.
    await page.locator('#rf-status').selectOption('confirmed');
    await expect(page.getByTestId('reports-csv')).toBeDisabled();
  });

  test('se puede eliminar un reporte y el historial vacío lo dice', async ({ page }) => {
    await onboard(page);
    await page.goto('./reports');
    await expect(page.getByTestId('reports-empty')).toBeVisible();
    await page.goto('./report');
    await page.getByTestId('report-review').click();
    await page.getByTestId('report-confirm').click();
    await expect(page.getByTestId('report-saved')).toBeVisible();
    await page.goto('./reports');
    await page.getByRole('button', { name: /eliminar/i }).click();
    await expect(page.getByTestId('reports-empty')).toBeVisible();
  });

  test('las pantallas de reportes y ayuda cumplen axe y se llega a ellas desde ajustes', async ({ page }) => {
    await onboard(page);
    await page.goto('./settings');
    await page.getByTestId('settings-report').click();
    await expect(page).toHaveURL(/\/report$/);
    for (const path of ['./report', './reports', './help']) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      await page.waitForTimeout(400);
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
      expect(res.violations.map((v) => v.id)).toEqual([]);
    }
  });
});
