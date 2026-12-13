import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, playLesson } from './helpers.ts';

/**
 * Sustituto de Web Speech para el navegador sin cabeza: una voz en inglés que termina enseguida y un
 * reconocimiento que deniega el micrófono o «escucha» la frase que el test deje en window.__say.
 */
async function stubSpeech(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    const voice = { voiceURI: 'test-en', name: 'Test English', lang: 'en-US', localService: true, default: true };
    class Utterance {
      text: string;
      lang = '';
      rate = 1;
      volume = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    let current: Utterance | null = null;
    const synth = {
      speaking: false,
      getVoices: () => [voice],
      speak(u: Utterance) {
        current = u;
        w.__spoken = [...((w.__spoken as string[]) ?? []), u.text];
        setTimeout(() => {
          if (current === u) {
            current = null;
            u.onend?.();
          }
        }, 30);
      },
      cancel() {
        const u = current;
        current = null;
        u?.onerror?.();
      },
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    w.SpeechSynthesisUtterance = Utterance;
    class Recognition {
      lang = '';
      interimResults = false;
      continuous = false;
      maxAlternatives = 1;
      onstart: (() => void) | null = null;
      onresult: ((e: unknown) => void) | null = null;
      onspeechend: (() => void) | null = null;
      onerror: ((e: { error: string }) => void) | null = null;
      onend: (() => void) | null = null;
      private done = false;
      start() {
        setTimeout(() => {
          if (this.done) return;
          const say = w.__say as string | undefined;
          if (!say) {
            this.onerror?.({ error: 'not-allowed' });
          } else {
            this.onstart?.();
            const alt = { transcript: say, confidence: 0.92 };
            const result = Object.assign([alt], { isFinal: true });
            this.onresult?.({ resultIndex: 0, results: Object.assign([result], {}) });
            this.onspeechend?.();
          }
          this.done = true;
          this.onend?.();
        }, 50);
      }
      stop() {}
      abort() {
        if (this.done) return;
        this.done = true;
        this.onerror?.({ error: 'aborted' });
        this.onend?.();
      }
    }
    // Chromium trae su propio reconocimiento (con y sin prefijo): se sustituyen los dos.
    w.SpeechRecognition = Recognition;
    w.webkitSpeechRecognition = Recognition;
  });
}

const accuracy = (page: Page) => page.locator('.stat__value').first();

/** Juega la lección: en cada ejercicio oral el micrófono se deniega y se sigue sin voz; se falla a propósito lo escrito. */
async function playWithDeniedMic(page: Page): Promise<{ denied: number; typed: number }> {
  let denied = 0;
  let typed = 0;
  for (let i = 0; i < 40; i++) {
    if (/\/results\//.test(page.url())) break;
    const foot = page.locator('.lesson__foot');
    await expect(foot.locator('button')).toBeVisible();
    if (await foot.locator('[role="status"]').count()) {
      await foot.locator('button').click();
      await expect(foot.locator('[role="status"]')).toHaveCount(0);
      continue;
    }
    const body = page.locator('.lesson__body');
    if (await body.locator('.mic').count()) {
      await body.getByRole('button', { name: 'Hablar' }).click();
      await expect(body.getByTestId('mic-state')).toContainText('Permiso del micrófono denegado');
      await expect(body.getByText(/El micrófono está bloqueado/)).toBeVisible();
      denied++;
      const typeInstead = body.getByRole('button', { name: 'Responder escribiendo' });
      if (await typeInstead.count()) {
        await typeInstead.click();
        await body.locator('input.input').fill('I am not sure');
        typed++;
      } else {
        await body.getByRole('button', { name: 'Seguir sin voz' }).click();
        await expect(body.getByText(/no cuenta en tu contra/)).toBeVisible();
      }
    } else if (await body.locator('input[type="radio"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input[type="checkbox"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input.input').count()) await body.locator('input.input').fill('I am not sure');
    else if (await body.locator('.tiles:not(.tiles--answer) .tile').count()) {
      while (await body.locator('.tiles:not(.tiles--answer) .tile').count())
        await body.locator('.tiles:not(.tiles--answer) .tile').first().click();
    }
    await foot.locator('button').click();
    await expect(foot.locator('[role="status"]')).toBeVisible();
  }
  await expect(page).toHaveURL(/results\//);
  return { denied, typed };
}

test.describe('Voz (F3)', () => {
  test('V08 micrófono denegado: se pasa a texto, se repasa el error y la práctica no cambia nota ni historial', async ({
    page,
  }) => {
    await stubSpeech(page);
    await onboard(page);
    // Los ejercicios se eligen al azar por intento: se repite la lección hasta que salga uno oral.
    let seen = { denied: 0, typed: 0 };
    for (let n = 0; n < 6 && seen.denied === 0; n++) {
      await page.goto('./lesson/lesson.welcome.3');
      seen = await playWithDeniedMic(page);
    }
    expect(seen.denied).toBeGreaterThan(0);
    const resultsUrl = page.url();
    const grade = (await accuracy(page).textContent()) ?? '';
    await page.goto('./learn');
    const pathBefore = await page.locator('.node').evaluateAll((ns) => ns.map((n) => n.className));

    // Práctica sin penalización: el micrófono sigue denegado y se practica leyendo.
    await page.goto('./practice/pronunciation');
    await page.getByRole('button', { name: 'Hablar' }).click();
    await expect(page.getByTestId('mic-state')).toContainText('Permiso del micrófono denegado');
    await page.getByRole('button', { name: 'Practicar sin voz' }).click();
    await expect(page.getByText(/Aquí nada se califica/)).toBeVisible();

    await page.goto(resultsUrl);
    await expect(accuracy(page)).toHaveText(grade);
    await page.goto('./learn');
    await expect.poll(() => page.locator('.node').evaluateAll((ns) => ns.map((n) => n.className))).toEqual(pathBefore);
  });

  test('karaoke: lo oído se compara palabra a palabra, se guardan palabras y aparecen en el diccionario', async ({
    page,
  }) => {
    await stubSpeech(page);
    await onboard(page);
    await page.goto('./practice/words');
    await expect(page.locator('.karaoke__word').first()).toBeVisible();
    const words = (await page.locator('.karaoke__word > span:first-child').allTextContents()).map((w) => w.trim());
    expect(words.length).toBeGreaterThan(2);
    // Una palabra cambiada: el resto coincide y la cambiada queda para practicar.
    const changed = [...words.slice(0, -1), 'banana'].join(' ');
    await page.evaluate((s) => ((window as unknown as Record<string, unknown>).__say = s), changed);
    await page.getByRole('button', { name: 'Hablar' }).click();
    await expect(page.getByTestId('mic-state')).toContainText('Resultado listo');
    await expect(page.locator('.karaoke__word[data-state="match"]')).toHaveCount(words.length - 1);
    await expect(page.locator('.karaoke__word[data-state="different"]')).toHaveCount(1);
    await expect(page.getByTestId('transcription-score')).toContainText(`${words.length - 1} de ${words.length}`);
    const practice = page.getByRole('region', { name: 'Palabras para practicar' });
    await practice.getByRole('button', { name: 'Guardar' }).first().click();
    await expect(practice.getByRole('button', { name: 'Guardada' }).first()).toBeDisabled();

    await page.goto('./practice/dictionary');
    await expect(page.locator('.word').first()).toBeVisible();
    await page.locator('#dict-f').selectOption('difficult');
    await expect(page.getByRole('status')).toContainText(/Palabras mostradas: [1-9]/);
  });

  test('sin Web Speech la lección usa ejercicios escritos y el diagnóstico lo dice', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as Record<string, unknown>;
      delete w.SpeechRecognition;
      delete w.webkitSpeechRecognition;
    });
    await onboard(page);
    await page.goto('./lesson/lesson.welcome.3');
    await expect(page.locator('.lesson__foot button')).toBeVisible();
    await expect(page.locator('.mic')).toHaveCount(0);
    await playLesson(page);
    await expect(page).toHaveURL(/results\//);
    await page.goto('./settings/voice');
    await expect(page.getByTestId('voice-diag')).toContainText('Reconocimiento de voz');
    await expect(page.getByTestId('voice-diag').locator('dd').nth(3)).toHaveText('No');
  });

  for (const path of [
    '/practice',
    '/practice/pronunciation',
    '/practice/words',
    '/practice/listening',
    '/practice/dictionary',
    '/settings/voice',
    '/settings/audio',
  ]) {
    test(`${path} sin infracciones de axe`, async ({ page }) => {
      await stubSpeech(page);
      await onboard(page);
      await page.goto(`.${path}`);
      await expect(page.locator('h1')).toBeVisible();
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
});
