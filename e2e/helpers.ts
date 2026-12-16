import { expect, type Page } from '@playwright/test';

/** Onboarding mínimo: idioma, meta, examen, estado, perfil, avatar y empezar desde el principio. */
export async function onboard(
  page: Page,
  opts: { language?: string; state?: string; exam?: (page: Page) => Promise<void> } = {},
) {
  await page.goto('./');
  await expect(page).toHaveURL(/welcome$/);
  if (opts.language) await page.getByRole('button', { name: opts.language, exact: true }).click();
  await page.locator('.onboarding .btn--primary').click(); // Empezar
  await page.locator('.onboarding .btn--primary').click(); // meta
  await opts.exam?.(page);
  await page.locator('.onboarding .btn--primary').click(); // examen
  if (opts.state) await page.locator('#state').selectOption(opts.state);
  await page.locator('.onboarding .btn--primary').click(); // estado
  await page.locator('.onboarding .btn--primary').click(); // sobre ti
  await page.locator('.onboarding .btn--primary').click(); // avatar
  await page.locator('.onboarding .btn--primary').click(); // desde el principio
  await expect(page).toHaveURL(/learn$/);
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
