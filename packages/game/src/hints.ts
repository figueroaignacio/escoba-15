// @spec FR-GAM-01 FR-GAM-02 FR-GAM-06
// Las ayudas: qué cartas de la mesa completan 15 y qué cartas de la mano levantan algo. Búsqueda
// con poda por suma (ARCH-02, decisión 1): se llevan las sumas alcanzables y se corta todo lo que
// pasa de 15, así que el costo crece con las cartas, no con los subconjuntos.
import { cardId, value, type Card, type CardId } from './deck.ts';

const FIFTEEN = 0xffff; // las sumas 0 a 15, un bit cada una

/** Si algún subconjunto de `cards` suma exactamente `need`. */
function reaches(cards: readonly Card[], need: number): boolean {
  if (need < 0 || need > 15) return false;
  let sums = 1; // la suma 0, con ninguna carta
  for (const c of cards) {
    sums |= (sums << value(c)) & FIFTEEN;
    if (sums & (1 << need)) return true;
  }
  return (sums & (1 << need)) !== 0;
}

/** Las cartas de la mesa que, con la de la mano y lo ya elegido, entran en alguna combinación de 15. */
export function hints(table: readonly Card[], handCard: Card, chosen: readonly CardId[]): CardId[] {
  const picked = table.filter((c) => chosen.includes(cardId(c)));
  const need = 15 - sum(handCard, picked);
  const free = table.filter((c) => !chosen.includes(cardId(c)));
  return free.filter((t) => reaches(free.filter((o) => o !== t), need - value(t))).map(cardId);
}

/** Las cartas de la mano que pueden levantar algo (FR-GAM-06). */
export function canCapture(hand: readonly Card[], table: readonly Card[]): CardId[] {
  return hand.filter((h) => reaches(table, 15 - value(h))).map(cardId);
}

/** La suma de la carta de la mano y lo elegido de la mesa (FR-GAM-02). */
export function sum(handCard: Card, chosen: readonly Card[]): number {
  return chosen.reduce((a, c) => a + value(c), value(handCard));
}
