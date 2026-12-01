// NFR-SYS-03 en las pantallas de CHG-002: axe sin violaciones y sin scroll horizontal, en 1280 y 360 px.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openWith, progress, runAtFair, runLost } from './helpers.ts';

const fair = runAtFair();
const lost = runLost();
const runWith = (r: { seed: string; actions: unknown[] }) => progress({ run: { seed: r.seed, deck: 'classic', actions: r.actions, ranked: false } });
const SCREENS: [string, string, object | null][] = [
  ['inicio, primera vez', '/', progress({ tutorialOffered: false, tutorialDone: false })],
  ['inicio con corrida', '/', runWith(fair)],
  ['elegir baraja', '/new-run', progress()],
  ['recorrido', '/run', progress({ run: { seed: 'r1', deck: 'classic', actions: [], ranked: false } })],
  ['mesa de la corrida', '/run', progress({ run: { seed: 'r1', deck: 'classic', actions: [{ type: 'play' }], ranked: false } })],
  ['feria', '/run', runWith(fair)],
  ['resultado', '/run', runWith(lost)],
  ['tutorial', '/tutorial', progress()],
  ['desafío', '/daily', progress()],
  ['barajas', '/decks', progress({ decks: ['classic', 'fileteado'] })],
  ['cábalas', '/charms', progress({ charmsSeen: ['mate', 'fernet'] })],
  ['ajustes', '/settings', progress()],
  ['entrar', '/sign-in', progress()],
  ['ranking', '/ranking', progress()],
  ['dos personas', '/versus', progress()],
  ['en este dispositivo', '/versus/local', progress()],
];

for (const [w, h] of [[1280, 800], [360, 740]] as const) {
  test.describe(`${w} × ${h}`, () => {
    test.use({ viewport: { width: w, height: h } });
    for (const [name, path, p] of SCREENS) {
      test(`NFR-SYS-03 · ${name}: axe sin violaciones y sin scroll horizontal`, async ({ page }) => {
        await openWith(page, path, p);
        await expect(page.locator('main')).toBeVisible();
        await page.waitForTimeout(500);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
        const axe = await new AxeBuilder({ page }).exclude('details').analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      });
    }
  });
}
