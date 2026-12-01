// FF-02 (ARCH-02): rival y ayudas sobre mesas de 4 a 20 cartas, en Node: el peor caso, menos de 10 ms.
import { describe, expect, it } from 'vitest';
import { fullDeck, value, type Card } from '../src/deck.ts';
import { canCapture, hints } from '../src/hints.ts';
import { rivalMove } from '../src/rival.ts';
import { position } from './fixtures.ts';

/** La peor mesa: las cartas de menor valor primero, que es donde hay más combinaciones de 15. */
const low = fullDeck().sort((a, b) => value(a) - value(b));
const worst = (n: number): { table: Card[]; hand: Card[] } => ({ table: low.slice(0, n), hand: low.slice(-3) });

function median(run: () => void): number {
  const times: number[] = [];
  for (let i = 0; i < 15; i++) {
    const t = performance.now();
    run();
    times.push(performance.now() - t);
  }
  return times.sort((a, b) => a - b)[7]!;
}

describe('FF-02 · velocidad del rival y de las ayudas', () => {
  it('NFR-GAM-02 · el peor caso de 4 a 20 cartas tarda menos de 10 ms en Node', () => {
    let slowest = 0;
    for (let n = 4; n <= 20; n++) {
      const { table, hand } = worst(n);
      const s = position({ table, hands: { rival: hand, player: [] }, turn: 'rival' });
      slowest = Math.max(
        slowest,
        median(() => rivalMove(s, 'rival')),
        median(() => {
          canCapture(hand, table);
          hints(table, hand[0]!, []);
        }),
      );
    }
    expect(slowest).toBeLessThan(10);
  });
});
