import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers.ts';

async function openFirstLesson(page: Page) {
  await onboard(page);
  await page.locator('.node--current').click();
  await page.getByRole('dialog').getByRole('button').last().click();
  await expect(page.locator('.lesson__foot button')).toBeVisible();
}

test.describe('Retroalimentación y reporte durante la lección', () => {
  test('al responder aparecen todas las respuestas aceptadas, sea correcta o no', async ({ page }) => {
    await openFirstLesson(page);
    const body = page.locator('.lesson__body');
    if (await body.locator('input[type="radio"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input[type="checkbox"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input.input').count()) await body.locator('input.input').fill('purple elephant');
    else test.skip(true, 'El primer ejercicio no es de texto ni de opciones');
    await page.locator('.lesson__foot button').click();
    const box = page.getByTestId('accepted-answers');
    await expect(box).toBeVisible();
    await expect(box).toContainText(/Respuestas aceptadas|Una respuesta válida/);
    await expect(box.locator('li, strong').first()).not.toBeEmpty();
  });

  test('se puede reportar un problema antes de contestar, con la pregunta y sin respuesta', async ({ page }) => {
    await openFirstLesson(page);
    await page.getByTestId('lesson-report-top').click();
    await expect(page).toHaveURL(/report\/exercise/);
    await page.getByLabel(/La respuesta oficial es incorrecta/).check();
    await page.getByTestId('report-review').click();
    await expect(page.getByTestId('report-preview')).toContainText(/Pregunta/);
    await page.getByTestId('report-confirm').click();
    await expect(page.getByTestId('report-saved')).toBeVisible();
  });
});
