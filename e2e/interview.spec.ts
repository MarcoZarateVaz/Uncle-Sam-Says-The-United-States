import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, stubSpeech } from './helpers.ts';

const exam = async (page: Page) => {
  await page.locator('#exam-version').selectOption('civics-2008');
};

/** Espera a que haya un campo de respuesta o los resultados (en CI el cambio de pantalla tarda) y cuenta los resultados. */
async function settled(page: Page): Promise<number> {
  await expect(page.locator('#int-answer, [data-testid="interview-results"]').first()).toBeVisible();
  return page.getByTestId('interview-results').count();
}

async function answerWrong(page: Page) {
  await page.locator('#int-answer').fill('purple elephant');
  await page.getByTestId('int-submit').click();
}

test.describe('Simulador de entrevista (F5, S40)', () => {
  test('el modo realista sigue las reglas de la versión y no ofrece ayudas ni respuestas', async ({ page }) => {
    // Recorre toda la entrevista respondiendo mal: con la carga de la suite completa supera los 30 s por defecto.
    test.setTimeout(90_000);
    await onboard(page, { exam });
    await page.goto('./interview');
    await page.getByTestId('mode-realistic').check();
    await page.getByTestId('interview-start').click();
    await expect(page.getByTestId('hint')).toHaveCount(0);
    await expect(page.getByTestId('prompt')).toBeVisible();
    // Saludo y, después, fallar en todo: no hay retroalimentación hasta el final ni respuestas visibles.
    for (let i = 0; i < 40 && (await settled(page)) === 0; i++) {
      await answerWrong(page);
      await expect(page.getByTestId('int-feedback')).toHaveCount(0);
    }
    await expect(page.getByTestId('interview-results')).toBeVisible();
    await expect(page.getByTestId('practice-result')).toContainText(/no llegaste/i);
    await expect(page.getByText(/no predice/i)).toBeVisible();
    await expect(page.getByTestId('dim-speech')).toContainText(/sin datos/i);
    // El examinador se detuvo al no poder llegar a 6 aciertos: quedan preguntas de civismo sin hacer.
    expect(Number(await page.getByTestId('dim-omitted').textContent())).toBeGreaterThan(0);
  });

  test('un modo con pistas: pide una pista, ve la respuesta tras fallar y se etiqueta como entrenamiento', async ({
    page,
  }) => {
    await onboard(page, { exam });
    await page.goto('./interview');
    await page.getByTestId('mode-hints').check();
    await expect(page.getByText(/Entrenamiento/).first()).toBeVisible();
    await page.getByTestId('interview-start').click();
    await page.getByTestId('hint').click();
    await expect(page.getByTestId('hint-text')).toBeVisible();
    await answerWrong(page);
    await expect(page.getByTestId('int-feedback')).toBeVisible();
    await page.getByTestId('int-next').click();
    await expect(page.getByText(/Elemento 2 de/)).toBeVisible();
  });

  test('sin versión elegida avisa en lugar de inventar reglas', async ({ page }) => {
    await onboard(page);
    await page.goto('./interview');
    await page.getByTestId('mode-realistic').check();
    await page.getByTestId('interview-start').click();
    await expect(page.getByTestId('interview-problem')).toBeVisible();
  });

  for (const view of ['pick', 'run', 'results'] as const) {
    test(`accesibilidad WCAG 2.2 AA en ${view}`, async ({ page }) => {
      await onboard(page, { exam });
      await page.goto('./interview');
      await page.getByTestId('mode-beginner').check();
      if (view !== 'pick') {
        await page.getByTestId('interview-start').click();
        await expect(page.locator('#int-answer')).toBeVisible();
      }
      if (view === 'results') {
        for (let i = 0; i < 6 && (await settled(page)) === 0; i++) {
          await answerWrong(page);
          if (await page.getByTestId('int-next').count()) await page.getByTestId('int-next').click();
        }
        await expect(page.getByTestId('interview-results')).toBeVisible();
      }
      await page.waitForTimeout(400);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

test('entrevista: una respuesta hablada se registra en el reconocimiento de voz y en el historial', async ({
  page,
}) => {
  await stubSpeech(page);
  await onboard(page, { exam });
  await page.goto('./interview');
  await page.getByTestId('mode-beginner').check();
  await page.getByTestId('interview-start').click();
  await page.evaluate(() => ((window as unknown as Record<string, unknown>).__say = 'fine'));
  await page.getByTestId('voice-open').click();
  await page.getByRole('button', { name: 'Hablar' }).click();
  await expect(page.locator('#int-answer')).toHaveValue('fine');
  await page.getByTestId('int-submit').click();
  await page.getByTestId('int-next').click();
  for (let i = 0; i < 6 && (await settled(page)) === 0; i++) {
    await page.locator('#int-answer').fill('purple elephant');
    await page.getByTestId('int-submit').click();
    if (await page.getByTestId('int-next').count()) await page.getByTestId('int-next').click();
  }
  await expect(page.getByTestId('interview-results')).toBeVisible();
  await expect(page.getByTestId('dim-speech')).toContainText('1 respuestas habladas');
  await expect(page.getByTestId('dim-speech')).toContainText('92');
  await page.getByRole('button', { name: /otra entrevista/i }).click();
  await expect(page.getByTestId('int-history').locator('li')).toHaveCount(1);
});

test.describe('Circunstancias especiales (F5, S40-R03)', () => {
  test('con 50/20 no hay lectura ni escritura y se explica la excepción por discapacidad', async ({ page }) => {
    await onboard(page, { exam });
    await page.goto('./interview');
    await page.getByTestId('mode-realistic').check();
    await expect(page.getByTestId('interview-exemption-note')).toHaveCount(0);
    await page.getByTestId('interview-exemption').selectOption('age5020');
    await expect(page.getByTestId('interview-exemption-note')).toContainText(/intérprete/i);
    await page.getByText(/N-648/).first().click();
    await expect(page.getByTestId('interview-disability')).toContainText(/USCIS decide/i);
    await page.getByTestId('interview-start').click();
    // Ninguna frase de lectura o escritura: se llega a los resultados solo con saludo y civismo.
    for (let i = 0; i < 40 && (await settled(page)) === 0; i++) {
      await expect(page.getByText(/Escucha y escribe la oración/)).toHaveCount(0);
      await answerWrong(page);
    }
    await expect(page.getByTestId('interview-results')).toBeVisible();
  });
});
