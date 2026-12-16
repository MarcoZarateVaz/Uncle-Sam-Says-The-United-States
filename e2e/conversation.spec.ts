import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { onboard, stubSpeech } from './helpers.ts';

test.describe('Conversaciones (F5, S39)', () => {
  test('una conversación completa: opción tocada, fallo, recuperación e historial', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.getByTestId('scenario-greetings').click();
    await expect(page.getByTestId('say')).toContainText('How are you today');

    // Respuesta válida escrita: avanza a la siguiente pregunta.
    await page.locator('#conv-answer').fill("I'm doing well, thank you.");
    await page.getByRole('button', { name: /enviar/i }).click();
    await expect(page.getByTestId('say')).toContainText('ready to begin');
    await expect(page.getByTestId('note-ok')).toBeVisible();

    // Dos fallos: primero reintento, luego la respuesta modelo y la conversación termina.
    await page.locator('#conv-answer').fill('banana');
    await page.getByRole('button', { name: /enviar/i }).click();
    await expect(page.getByTestId('note-retry')).toBeVisible();
    await page.locator('#conv-answer').fill('apple');
    await page.getByRole('button', { name: /enviar/i }).click();
    await expect(page.getByTestId('conversation-done')).toBeVisible();
    await expect(page.getByTestId('history').locator('li')).toHaveCount(2);
    await expect(page.getByTestId('conversation-done')).toContainText(/1 de 2/);
  });

  test('traducción y explicación se muestran a petición; tocar una opción responde', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.getByTestId('scenario-introductions').click();
    await page.getByRole('button', { name: /traducir/i }).click();
    await expect(page.getByText(/Me llamo oficial Dana Lee/)).toBeVisible();
    await page.getByRole('button', { name: /explicar/i }).click();
    await expect(page.getByText(/nombre inventado/)).toBeVisible();
    await page.getByRole('button', { name: 'My name is Alex Rivera.' }).click();
    await expect(page.getByTestId('say')).toContainText('Where are you from');
  });

  test('accesibilidad WCAG 2.2 AA en la lista y en una conversación', async ({ page }) => {
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.waitForLoadState('networkidle');
    const scan = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect((await scan()).violations.map((v) => v.id)).toEqual([]);
    await page.getByTestId('scenario-daily').click();
    await page.waitForTimeout(400);
    expect(
      (await scan()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    ).toEqual([]);
  });
});

test.describe('Voz e historial (F5, parte 5)', () => {
  test('conversación: responder hablando pasa lo oído al cuadro, queda marcada y entra en el historial', async ({
    page,
  }) => {
    await stubSpeech(page);
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.getByTestId('scenario-greetings').click();
    await page.evaluate(() => ((window as unknown as Record<string, unknown>).__say = "I'm doing well, thank you."));
    await page.getByTestId('voice-open').click();
    await page.getByRole('button', { name: 'Hablar' }).click();
    await expect(page.locator('#conv-answer')).toHaveValue("I'm doing well, thank you.");
    await page.getByRole('button', { name: /enviar/i }).click();
    await expect(page.getByTestId('say')).toContainText('ready to begin');
    // Segunda respuesta tocando: no cuenta como hablada.
    await page.getByRole('button', { name: 'Yes, I am ready.' }).click();
    await expect(page.getByTestId('conversation-done')).toContainText('hablada');
    await expect(page.getByTestId('history').locator('li')).toHaveCount(2);
    await page.getByRole('button', { name: /otras conversaciones/i }).click();
    await expect(page.getByTestId('conv-history')).toContainText('1 por voz');
  });

  test('sin permiso de micrófono se explica y se puede escribir', async ({ page }) => {
    await stubSpeech(page);
    await onboard(page);
    await page.goto('./practice/conversation');
    await page.getByTestId('scenario-greetings').click();
    await page.getByTestId('voice-open').click();
    await page.getByRole('button', { name: 'Hablar' }).click();
    await expect(page.getByTestId('mic-state')).toContainText('denegado');
    await page.getByRole('button', { name: /escribir en su lugar/i }).click();
    await page.locator('#conv-answer').fill('fine');
    await page.getByRole('button', { name: /enviar/i }).click();
    await expect(page.getByTestId('say')).toContainText('ready to begin');
  });
});
