// FF-01 (ARCH-02): 1 000 semillas, el rival en los dos lados, dos veces: iguales carta por carta, y
// las 40 cartas aparecen una vez.
import { describe, expect, it } from 'vitest';
import { cardId } from '../src/deck.ts';
import { rivalMove } from '../src/rival.ts';
import { apply, start, type GameState } from '../src/state.ts';

function playOut(seed: string): GameState {
  const r = start(seed);
  if (!r.ok) throw new Error(r.error);
  let s = r.state;
  for (let guard = 0; s.status === 'playing'; guard++) {
    if (guard > 100) throw new Error(`${seed}: no termina`);
    const next = apply(s, rivalMove(s, s.turn));
    if (!next.ok) throw new Error(`${seed}: ${next.error}`);
    s = next.state;
  }
  return s;
}

describe('FF-01 · determinismo', () => {
  it('NFR-GAM-01 · 1 000 semillas jugadas dos veces dan el mismo juego, con las 40 cartas una vez', () => {
    for (let i = 0; i < 1000; i++) {
      const seed = `ff-01-${i}-${(i * 2654435761) % 4294967296}`;
      const a = playOut(seed);
      expect(JSON.stringify(playOut(seed))).toBe(JSON.stringify(a));
      const all = [...a.captured.player, ...a.captured.rival, ...a.table, ...a.hands.player, ...a.hands.rival, ...a.stock].map(cardId);
      expect(all).toHaveLength(40);
      expect(new Set(all).size).toBe(40);
      expect(a.status).toBe('finished');
    }
  });
});
