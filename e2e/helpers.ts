import { expect, type Page } from '@playwright/test';

/** Onboarding mínimo: idioma, meta, examen, estado, perfil, avatar y empezar desde el principio. */
export async function onboard(
  page: Page,
  opts: { language?: string; state?: string; exam?: (page: Page) => Promise<void> } = {},
) {
  await page.goto('./');
  await expect(page).toHaveURL(/welcome$/);
  if (opts.language) await page.getByRole('button', { name: opts.language, exact: true }).click();
  // Cada paso espera a que la barra de progreso avance: un clic durante la transición (carga diferida en CI) se perdería.
  const primary = page.locator('.onboarding .btn--primary');
  const reached = (n: number) =>
    expect(page.locator('.onboarding [role="progressbar"]')).toHaveAttribute('aria-valuenow', String(n));
  await primary.click(); // Empezar
  await reached(1);
  await primary.click(); // meta
  await reached(2);
  await opts.exam?.(page);
  await primary.click(); // examen
  await reached(3);
  if (opts.state) await page.locator('#state').selectOption(opts.state);
  await primary.click(); // estado
  await reached(4);
  await primary.click(); // sobre ti
  await reached(5);
  await primary.click(); // avatar
  await reached(6);
  await primary.click(); // desde el principio
  // Guardar el perfil y entrar en la ruta puede tardar más de 5 s en CI con la suite completa en paralelo.
  await expect(page).toHaveURL(/learn$/, { timeout: 20_000 });
}

/** Responde lo que haya en pantalla hasta terminar; los errores vuelven una vez y la lección acaba. */
export async function playLesson(page: Page) {
  for (let i = 0; i < 40; i++) {
    if (/\/results\//.test(page.url())) return;
    const foot = page.locator('.lesson__foot');
    await expect(foot.locator('button')).toBeVisible();
    if (await foot.locator('[role="status"]').count()) {
      await foot.locator('button').click();
      await expect(foot.locator('[role="status"]')).toHaveCount(0);
      continue;
    }
    const body = page.locator('.lesson__body');
    if (await body.locator('input[type="radio"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input[type="checkbox"]').count()) await body.locator('label.choice').first().click();
    else if (await body.locator('input.input').count()) await body.locator('input.input').fill('I am not sure');
    else if (await body.locator('.tiles:not(.tiles--answer) .tile').count()) {
      while (await body.locator('.tiles:not(.tiles--answer) .tile').count())
        await body.locator('.tiles:not(.tiles--answer) .tile').first().click();
    }
    await foot.locator('button').click();
    await expect(foot.locator('[role="status"]')).toBeVisible();
  }
  throw new Error('La lección no terminó');
}

/** Preguntas (ids) de los intentos de lección guardados en IndexedDB. */
export async function attemptQuestionIds(page: Page): Promise<string[]> {
  return page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const open = indexedDB.databases().then((dbs) => {
          const name = dbs.find((d) => d.name)?.name;
          if (!name) return resolve([]);
          const req = indexedDB.open(name);
          req.onerror = () => reject(req.error);
          req.onsuccess = () => {
            const tx = req.result.transaction('lessonAttempts', 'readonly');
            const all = tx.objectStore('lessonAttempts').getAll();
            all.onsuccess = () =>
              resolve(
                (all.result as { exercises: { questionId: string }[] }[]).flatMap((a) =>
                  a.exercises.map((e) => e.questionId),
                ),
              );
            all.onerror = () => reject(all.error);
          };
        });
        void open;
      }),
  );
}

/**
 * Sustituto de Web Speech para el navegador sin cabeza: una voz en inglés que termina enseguida y un
 * reconocimiento que deniega el micrófono o «escucha» la frase que el test deje en window.__say.
 */
export async function stubSpeech(page: Page) {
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
