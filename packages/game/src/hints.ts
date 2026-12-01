// @spec FR-GAM-01 FR-GAM-02 FR-GAM-06
// Las ayudas: qué cartas de la mesa completan 15 y qué cartas de la mano levantan algo.
// Contrato vacío: lo llena `build`.
import type { Card, CardId } from './deck.ts';

/** Las cartas de la mesa que, con la de la mano y lo ya elegido, entran en alguna combinación de 15. */
export function hints(table: readonly Card[], handCard: Card, chosen: readonly CardId[]): CardId[] {
  void table;
  void handCard;
  void chosen;
  throw new Error('not implemented');
}

/** Las cartas de la mano que pueden levantar algo (FR-GAM-06). */
export function canCapture(hand: readonly Card[], table: readonly Card[]): CardId[] {
  void hand;
  void table;
  throw new Error('not implemented');
}

/** La suma de la carta de la mano y lo elegido de la mesa (FR-GAM-02). */
export function sum(handCard: Card, chosen: readonly Card[]): number {
  void handCard;
  void chosen;
  throw new Error('not implemented');
}
