// Recorrido de pantallas para revisarlas a ojo: no es un criterio, saca capturas (solo con TOUR=1).
import { test } from '@playwright/test';
import { openWith, progress, runAtFair, runLost } from './helpers.ts';

// eslint-disable-next-line turbo/no-undeclared-env-vars -- solo para el recorrido
test.skip(!process.env.TOUR, 'solo con TOUR=1');
// eslint-disable-next-line turbo/no-undeclared-env-vars -- solo para el recorrido
const OUT = process.env.TOUR_OUT ?? 'test-results/tour';
const fair = runAtFair();
const lost = runLost();
const runWith = (r: { seed: string; actions: unknown[] }) => progress({ run: { seed: r.seed, deck: 'classic', actions: r.actions, ranked: false } });
const shots: [string, string, object | null][] = [
  ['home-fresh', '/#/', progress({ tutorialOffered: false, tutorialDone: false })],
  ['home-run', '/#/', runWith(fair)],
  ['new-run', '/#/nueva-corrida', progress()],
  ['route', '/#/corrida', progress({ run: { seed: 'r1', deck: 'classic', actions: [], ranked: false } })],
  ['run-table', '/#/corrida', progress({ run: { seed: 'r1', deck: 'classic', actions: [{ type: 'play' }], ranked: false } })],
  ['fair', '/#/corrida', runWith(fair)],
  ['lost', '/#/corrida', runWith(lost)],
  ['tutorial', '/#/tutorial', progress()],
  ['daily', '/#/desafio', progress()],
  ['decks', '/#/barajas', progress()],
  ['charms', '/#/cabalas', progress({ charmsSeen: ['mate', 'fernet', 'obelisco'] })],
  ['settings', '/#/ajustes', progress()],
  ['login', '/#/entrar', progress()],
  ['ranking', '/#/ranking', progress()],
  ['versus', '/#/dos', progress()],
  ['versus-local', '/#/dos-aca', progress()],
];
for (const [w, h] of [[1280, 800], [360, 740]] as const) {
  test.describe(`${w}`, () => {
    test.use({ viewport: { width: w, height: h } });
    for (const [name, path, p] of shots) {
      test(name, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await openWith(page, path, p);
        await page.waitForTimeout(900);
        await page.locator('details').evaluate((d) => d.remove()).catch(() => undefined);
        await page.screenshot({ path: `${OUT}/${w}-${name}.png`, fullPage: true });
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        if (errors.length || sw > w) console.log(`${w} ${name}: ${errors.join(' | ')} scroll ${sw}`);
      });
    }
  });
}
