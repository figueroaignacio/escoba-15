// @spec FR-GAM-07 NFR-GAM-02
// La jugada del rival de la máquina (F2): una regla de prioridades (ARCH-02, decisión 2).
// Contrato vacío: lo llena `build`.
import type { GameState, Move, Side } from './state.ts';

/** La jugada de `side`: escoba, 7 de oros, sietes, oros y más cartas; si no levanta, tira la de menor valor. */
export function rivalMove(state: GameState, side: Side): Move {
  void state;
  void side;
  throw new Error('not implemented');
}
