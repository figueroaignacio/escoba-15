import { describe, expect, it } from 'vitest';
import { cardId, fullDeck, shuffle, value } from '../src/deck.ts';
import { alea } from '../src/rng.ts';
import { c } from './fixtures.ts';

describe('deck · las 40 cartas (ENT-01)', () => {
  it('tiene 40 cartas distintas, sin ochos ni nueves', () => {
    const ids = fullDeck().map(cardId);
    expect(ids).toHaveLength(40);
    expect(new Set(ids).size).toBe(40);
    expect(ids.some((id) => /-(8|9)$/.test(id))).toBe(false);
  });

  it('RULE-01: cada carta vale su número, y sota, caballo y rey valen 8, 9 y 10', () => {
    expect([1, 7].map((r) => value(c('cup', r as 1 | 7)))).toEqual([1, 7]);
    expect([value(c('gold', 10)), value(c('gold', 11)), value(c('gold', 12))]).toEqual([8, 9, 10]);
    expect(cardId(c('club', 12))).toBe('club-12');
  });

  it('mezcla con el generador, sin perder cartas ni cambiar la original', () => {
    const deck = fullDeck();
    const a = shuffle(deck, alea('s').next);
    expect(a).not.toEqual(deck);
    expect(a.map(cardId).sort()).toEqual(deck.map(cardId).sort());
    expect(shuffle(deck, alea('s').next)).toEqual(a);
    expect(deck).toEqual(fullDeck());
  });
});
