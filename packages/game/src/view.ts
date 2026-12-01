// Lo que ve cada lado: el juego sin la mano del otro ni el mazo (ARCH-02).
// Contrato vacío: lo llena `build`.
import type { Card } from './deck.ts';
import type { GameState, GameStatus, Side } from './state.ts';

export interface SideView {
  side: Side;
  table: Card[];
  hand: Card[];
  /** Cuántas cartas tiene el otro lado, sin cuáles. */
  otherHand: number;
  /** Cuántas cartas quedan en el mazo, sin cuáles. */
  stock: number;
  escobas: Record<Side, number>;
  captured: Record<Side, number>;
  turn: Side;
  status: GameStatus;
  last_capturer: Side | null;
}

export function view(state: GameState, side: Side): SideView {
  void state;
  void side;
  throw new Error('not implemented');
}
