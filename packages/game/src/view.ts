// Lo que ve cada lado: el juego sin la mano del otro ni el mazo (ARCH-02).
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
  const other: Side = side === 'player' ? 'rival' : 'player';
  return {
    side,
    table: state.table.map((c) => ({ ...c })),
    hand: state.hands[side].map((c) => ({ ...c })),
    otherHand: state.hands[other].length,
    stock: state.stock.length,
    escobas: { ...state.escobas },
    captured: { player: state.captured.player.length, rival: state.captured.rival.length },
    turn: state.turn,
    status: state.status,
    last_capturer: state.last_capturer,
  };
}
