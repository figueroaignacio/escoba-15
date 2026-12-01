// @spec NFR-GAM-01
// Las 40 cartas (ENT-01) y el mezclado. Contrato vacío: lo llena `build`.

export type Suit = 'gold' | 'cup' | 'sword' | 'club';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12;
export type CardId = `${Suit}-${Rank}`;

/** Un naipe: su palo y el número impreso (ENT-01). */
export interface Card {
  suit: Suit;
  rank: Rank;
}

export const SUITS: readonly Suit[] = ['gold', 'cup', 'sword', 'club'];
export const RANKS: readonly Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

export function cardId(card: Card): CardId {
  void card;
  throw new Error('not implemented');
}

/** Lo que vale para sumar 15 (RULE-01). */
export function value(card: Card): number {
  void card;
  throw new Error('not implemented');
}

/** Las 40 cartas, en orden: palo por palo, de 1 a rey. */
export function fullDeck(): Card[] {
  throw new Error('not implemented');
}

/** Fisher-Yates con el generador dado; no cambia `items`. */
export function shuffle<T>(items: readonly T[], next: () => number): T[] {
  void items;
  void next;
  throw new Error('not implemented');
}
