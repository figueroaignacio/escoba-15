// Los datos de prueba del PRD de game, y un armador de posiciones: el estado es JSON (ARCH-02).
import type { Card, Rank, Suit } from '../src/deck.ts';
import { RULES_VERSION, type GameState, type Side } from '../src/state.ts';

export const c = (suit: Suit, rank: Rank): Card => ({ suit, rank });

/** Mesa de prueba: 3 de oros, 2 de espadas, 6 de copas, sota de oros. */
export const TEST_TABLE = [c('gold', 3), c('sword', 2), c('cup', 6), c('gold', 10)];
/** Mano de prueba: rey de bastos, 7 de oros, sota de copas (esta no levanta nada). */
export const TEST_HAND = [c('club', 12), c('gold', 7), c('cup', 10)];

export function position(p: Partial<Omit<GameState, 'hands'>> & { hands?: Partial<Record<Side, Card[]>> }): GameState {
  return {
    rules_version: RULES_VERSION,
    seed: 'posicion',
    sides: { opener: 'player', dealer: 'rival' },
    rng: { c: 1, s0: 0.1, s1: 0.2, s2: 0.3 },
    stock: [],
    table: [],
    captured: { player: [], rival: [] },
    escobas: { player: 0, rival: 0 },
    turn: 'player',
    last_capturer: null,
    status: 'playing',
    moves: [],
    ...p,
    hands: { player: [], rival: [], ...p.hands },
  };
}
