// @spec FR-GAM-07 NFR-GAM-02
// La jugada del rival de la máquina (F2): una regla de prioridades, no una búsqueda (ARCH-02,
// decisión 2). Recorre las levantadas con poda por suma y las puntúa en un solo número, sin armar
// listas intermedias; los empates se quedan con la primera (DLT-0006).
import { cardId, value, type Card } from './deck.ts';
import type { GameState, Move, Side } from './state.ts';

/** Escoba, 7 de oros, sietes, oros y cartas, en ese orden de peso. */
function score(escoba: boolean, goldSeven: boolean, sevens: number, golds: number, cards: number): number {
  return (((Number(escoba) * 2 + Number(goldSeven)) * 8 + sevens) * 16 + golds) * 64 + cards;
}

const isGoldSeven = (c: Card) => c.suit === 'gold' && c.rank === 7;

/** La jugada de `side`: escoba, 7 de oros, sietes, oros y más cartas; si no levanta, tira la de menor valor. */
export function rivalMove(state: GameState, side: Side): Move {
  const { table } = state;
  const hand = state.hands[side];
  const values = table.map(value);
  let best = -1;
  let bestHand: Card | null = null;
  let bestTake: number[] = [];
  const taken: number[] = [];

  for (const h of hand) {
    const h7g = isGoldSeven(h);
    const h7 = h.rank === 7 ? 1 : 0;
    const hg = h.suit === 'gold' ? 1 : 0;
    const walk = (from: number, left: number, goldSeven: boolean, sevens: number, golds: number) => {
      if (left === 0) {
        const s = score(taken.length === table.length, goldSeven, sevens, golds, taken.length + 1);
        if (s > best) {
          best = s;
          bestHand = h;
          bestTake = [...taken];
        }
        return; // cualquier carta más pasaría de 15
      }
      for (let i = from; i < table.length; i++) {
        if (values[i]! > left) continue;
        const c = table[i]!;
        taken.push(i);
        walk(i + 1, left - values[i]!, goldSeven || isGoldSeven(c), sevens + (c.rank === 7 ? 1 : 0), golds + (c.suit === 'gold' ? 1 : 0));
        taken.pop();
      }
    };
    walk(0, 15 - value(h), h7g, h7, hg);
  }

  if (bestHand) return { type: 'capture', side, hand_card: cardId(bestHand), table_cards: bestTake.map((i) => cardId(table[i]!)) };
  const lowest = hand.reduce((low, c) => (value(c) < value(low) ? c : low));
  return { type: 'drop', side, hand_card: cardId(lowest) };
}
