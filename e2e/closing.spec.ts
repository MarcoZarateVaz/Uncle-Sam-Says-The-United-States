import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { onboard, stubSpeech } from './helpers.ts';

test.describe('Cierre de la Fase 5: pistas, escritura y repetir con voz', () => {
  test('una pista en la lección da el número de palabras y la inicial, sin regalar la respuesta', async ({ page }) => {
    await onboard(page);
    await page.locator('.node--current').click();
    await page.getByRole('dialog').getByRole('button').last().click();
    let seen = false;
    for (let i = 0; i < 12 && !seen; i++) {
      await expect(page.locator('.lesson__foot button')).toBeVisible();
      if (await page.getByTestId('lesson-hint').count()) {
        await page.getByTestId('lesson-hint').click();
        const text = (await page.getByTestId('lesson-hint-text').innerText()).trim();
        expect(text).toMatch(/^\d+ · [A-Z0-9]_*$/);
        seen = true;
      } else {
        // Avanza con una respuesta cualquiera para llegar a un formato con pista.
        const body = page.locator('.lesson__body');
        if (await body.locator('input[type="radio"]').count()) await body.locator('label.choice').first().click();
        else if (await body.locator('input.input').count()) await body.locator('input.input').fill('I am not sure');
        else break;
        await page.locator('.lesson__foot button').click();
        await page.locator('.lesson__foot button').click();
      }
    }
    expect(seen).toBe(true);
  });

  test('práctica de escritura: dictado, error con la frase correcta y resumen', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice/writing?n=2');
    await page.getByTestId('writing-start').click();
    await page.locator('#writing-answer').fill('zzz');
    await page.getByRole('button', { name: /comprobar/i }).click();
    await expect(page.getByTestId('writing-feedback')).toContainText(/aceptada/i);
    await page.getByTestId('writing-next').click();
    await page.locator('#writing-answer').fill('qqq');
    await page.getByRole('button', { name: /comprobar/i }).click();
    await page.getByTestId('writing-next').click();
    await expect(page.getByTestId('writing-done')).toContainText(/0 correctas, 2/);
  });

  test('conversación: repetir en voz alta compara palabra por palabra', async ({ page }) => {
    await stubSpeech(page);
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.getByTestId('scenario-greetings').click();
    await page.evaluate(
      () => ((window as unknown as Record<string, unknown>).__say = 'Good morning. How are you today?'),
    );
    await page.getByTestId('repeat-open').click();
    await page.getByRole('button', { name: 'Hablar' }).click();
    await expect(page.getByTestId('repeat-score')).toBeVisible();
  });

  for (const path of ['practice/writing']) {
    test(`accesibilidad WCAG 2.2 AA en /${path}`, async ({ page }) => {
      await onboard(page);
      await page.goto(`./${path}`);
      await page.getByTestId('writing-start').click();
      await page.waitForTimeout(300);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});
