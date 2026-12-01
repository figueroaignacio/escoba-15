// Lo que faltaba probar de CHG-002: los desbloqueos al ganar corridas y compartir el resultado.
import { expect, test } from '@playwright/test';
import type { RunState } from '@escoba15/game/run';
import { countRun } from '../src/lib/run-store.ts';
import { openWith, progress, runLost } from './helpers.ts';

const finished = (status: 'won' | 'lost', totalScore = 1000): RunState => ({ status, phase: 'over', seed: 's', deck: 'classic', totalScore, escobas: 4, seen: ['mate'], actions: [] }) as unknown as RunState;
const withRun = (stats: Record<string, number>) =>
  progress({ run: { seed: 's', deck: 'classic', actions: [], ranked: false }, stats: { runsWon: 0, runsFinished: 0, bestRun: 0, escobas: 0, streak: 0, level: 1, ...stats } }) as unknown as Parameters<typeof countRun>[0];

test('FR-DCK-03.AC1 · FR-RUN-08.AC1 · ganar la primera corrida desbloquea Fileteado y sube el nivel 1', () => {
  const p = countRun(withRun({}), finished('won'));
  expect(p.decks).toEqual(['classic', 'fileteado']);
  expect(p.stats).toMatchObject({ runsWon: 1, runsFinished: 1, level: 2, streak: 1, bestRun: 1000, escobas: 4 });
  expect(p.charmsSeen).toEqual(['mate']);
  // Se cuenta una sola vez.
  expect(countRun(p, finished('won'))).toBe(p);
});

test('FR-DCK-03.AC2 · con dos ganadas, la tercera desbloquea Bodegón', () => {
  const p = countRun({ ...withRun({ runsWon: 2, runsFinished: 2, streak: 2 }), decks: ['classic', 'fileteado'] }, finished('won'));
  expect(p.decks).toEqual(['classic', 'fileteado', 'bodegon']);
  expect(p.stats.streak).toBe(3);
});

test('hoja 7 · perder también sube el nivel, y corta la racha', () => {
  const p = countRun(withRun({ runsWon: 2, streak: 2 }), finished('lost'));
  expect(p.stats).toMatchObject({ runsWon: 2, runsFinished: 1, level: 2, streak: 0 });
  expect(p.decks).toEqual(['classic']);
});

test('FR-RUN-12.AC1 · compartir el resultado lo comparte como texto', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shared: string[] }).shared = [];
    Object.defineProperty(navigator, 'share', { value: async (d: { text: string }) => void (window as unknown as { shared: string[] }).shared.push(d.text) });
  });
  const l = runLost();
  await openWith(page, '/#/corrida', progress({ run: { seed: l.seed, deck: 'classic', actions: l.actions, ranked: false } }));
  await page.getByRole('button', { name: 'Compartir corrida' }).click();
  await expect(page.getByRole('button', { name: '¡Listo!' })).toBeVisible();
  const shared = await page.evaluate(() => (window as unknown as { shared: string[] }).shared);
  expect(shared).toEqual([`Llegué hasta Boedo con ${l.state.totalScore} puntos y ${l.state.escobas} escobas · Escoba 15`]);
});

test('NFR-SET-02.AC1 · no hay archivos de audio: la música y los efectos se sintetizan', async () => {
  const { readdirSync, readFileSync, statSync, existsSync } = await import('node:fs');
  const { join } = await import('node:path');
  const AUDIO = /\.(mp3|ogg|wav|m4a|aac|flac|opus|mid|midi)$/i;
  const root = join(import.meta.dirname, '..');
  const found: string[] = [];
  const walk = (d: string) => {
    if (!existsSync(d)) return;
    for (const n of readdirSync(d)) {
      if (n === 'node_modules') continue;
      const f = join(d, n);
      if (statSync(f).isDirectory()) walk(f);
      else if (AUDIO.test(n) || (/\.(ts|tsx|css|html)$/.test(n) && AUDIO.test(readFileSync(f, 'utf8').match(/['"`][^'"`\s]+\.(mp3|ogg|wav|m4a|aac|flac|opus)['"`]/)?.[0]?.slice(1, -1) ?? ''))) found.push(f);
    }
  };
  for (const d of ['src', 'public', 'dist', '../../packages/ui/src']) walk(join(root, d));
  expect(found).toEqual([]);
});
