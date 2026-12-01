// FF-03 y NFR-GAM-02 en el navegador, y axe (NFR-SYS-03) en cada estado.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const SCENARIOS = ['pick', 'adding', 'fifteen', 'over', 'nothing', 'rival', 'sweepable', 'sweep', 'end', 'loading', 'error'];

test.describe('360 × 740', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });

  test('NFR-GAM-03.AC1 · FF-03 · sin scroll horizontal, y cada carta y botón mide al menos 44 px', async ({ page }) => {
    await page.goto('/?scenario=pick');
    await expect(page.getByRole('group', { name: 'La mesa' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('main button')].map((b) => b.getBoundingClientRect()).filter((r) => r.width < 44 || r.height < 44).length,
    );
    expect(small).toBe(0);
  });

  for (const s of SCENARIOS) {
    test(`FF-03 · ${s}: sin scroll horizontal, y axe sin violaciones`, async ({ page }) => {
      await page.goto(`/?scenario=${s}`);
      await expect(page.getByRole('group', { name: 'La mesa' })).toBeVisible();
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      const axe = await new AxeBuilder({ page }).exclude('details').analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });
  }
});

test.describe('1280 × 800', () => {
  for (const s of SCENARIOS) {
    test(`NFR-SYS-03 · ${s}: axe sin violaciones`, async ({ page }) => {
      await page.goto(`/?scenario=${s}`);
      await expect(page.getByRole('group', { name: 'La mesa' })).toBeVisible();
      await page.waitForTimeout(600);
      const axe = await new AxeBuilder({ page }).exclude('details').analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });
  }
});

test('NFR-GAM-02.AC1 · con la CPU limitada seis veces, el rival decide en menos de 100 ms sobre una mesa de diez', async ({ page }) => {
  await page.goto('/');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const src = fileURLToPath(new URL('../../../packages/game/src/', import.meta.url));
  const ms = await page.evaluate(async (src) => {
    const { fullDeck, value } = await import(/* @vite-ignore */ `/@fs${src}deck.ts`);
    const { rivalMove } = await import(/* @vite-ignore */ `/@fs${src}rival.ts`);
    const { RULES_VERSION } = await import(/* @vite-ignore */ `/@fs${src}state.ts`);
    type C = { suit: string; rank: number };
    const low: C[] = fullDeck().sort((a: C, b: C) => value(a) - value(b));
    const state = {
      rules_version: RULES_VERSION, seed: 'x', sides: { opener: 'player', dealer: 'rival' }, rng: { c: 1, s0: 0, s1: 0, s2: 0 },
      stock: [], table: low.slice(0, 10), hands: { player: [], rival: low.slice(-3) }, captured: { player: [], rival: [] },
      escobas: { player: 0, rival: 0 }, turn: 'rival', last_capturer: null, status: 'playing', moves: [],
    };
    rivalMove(state, 'rival');
    const times: number[] = [];
    for (let i = 0; i < 7; i++) {
      const t = performance.now();
      rivalMove(state, 'rival');
      times.push(performance.now() - t);
    }
    return times.sort((a, b) => a - b)[3]!;
  }, src);
  expect(ms).toBeLessThan(100);
});
