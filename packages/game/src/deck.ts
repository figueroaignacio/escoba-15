// @spec NFR-GAM-01
// Las 40 cartas (ENT-01) y el mezclado Fisher-Yates con el generador (ARCH-02).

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
  return `${card.suit}-${card.rank}`;
}

/** Lo que vale para sumar 15 (RULE-01): el número hasta 7; sota 8, caballo 9, rey 10. */
export function value(card: Card): number {
  return card.rank <= 7 ? card.rank : card.rank - 2;
}

/** Las 40 cartas, en orden: palo por palo, de 1 a rey. */
export function fullDeck(): Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank })));
}

/** Fisher-Yates con el generador dado; no cambia `items`. */
export function shuffle<T>(items: readonly T[], next: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
