// @spec FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-08 NFR-GAM-01
// El estado de un juego (ENT-10) y sus jugadas: start_game, capture y drop del PRD de game.
// Contrato vacío: lo llena `build`.
import type { AleaState } from './rng.ts';
import type { Card, CardId } from './deck.ts';

/** La versión de las reglas: un guardado de otra versión no se retoma (ARCH-02, NFR-SYS-05). */
export const RULES_VERSION = 1;

export type Side = 'player' | 'rival';
export type GameStatus = 'playing' | 'finished' | 'abandoned';

export type Move =
  | { type: 'capture'; side: Side; hand_card: CardId; table_cards: CardId[] }
  | { type: 'drop'; side: Side; hand_card: CardId };

export type GameError = 'INVALID_SEED' | 'NOT_YOUR_TURN' | 'CARD_NOT_IN_HAND' | 'CARD_NOT_ON_TABLE' | 'SUM_NOT_15' | 'GAME_OVER';

/** El juego, serializable a JSON (ENT-10). */
export interface GameState {
  rules_version: number;
  seed: string;
  /** Quién abre y quién reparte (RULE-06). */
  sides: { opener: Side; dealer: Side };
  /** El generador después de mezclar. */
  rng: AleaState;
  stock: Card[];
  table: Card[];
  hands: Record<Side, Card[]>;
  captured: Record<Side, Card[]>;
  escobas: Record<Side, number>;
  turn: Side;
  last_capturer: Side | null;
  status: GameStatus;
  moves: Move[];
}

/** Lo que se guarda: con esto se rehace el juego entero (ARCH-02). */
export interface SavedGame {
  rules_version: number;
  seed: string;
  sides: { opener: Side; dealer: Side };
  moves: Move[];
}

export type Started = { ok: true; state: GameState } | { ok: false; error: 'INVALID_SEED' };
export type Applied = { ok: true; state: GameState; escoba: boolean } | { ok: false; error: GameError };
export type Resumed = { ok: true; state: GameState } | { ok: false; error: 'RULES_VERSION' | GameError };

export interface Tally {
  cards: number;
  golds: number;
  sevens: number;
  sweeps: number;
}

/** start_game: mezcla con la semilla y reparte (RULE-05, RULE-06). Contra la máquina reparte el rival. */
export function start(seed: string, sides: { opener: Side; dealer: Side } = { opener: 'player', dealer: 'rival' }): Started {
  void seed;
  void sides;
  throw new Error('not implemented');
}

/** capture y drop: la jugada, el reparto que siga y el final (RULE-02 a RULE-04, RULE-06). */
export function apply(state: GameState, move: Move): Applied {
  void state;
  void move;
  throw new Error('not implemented');
}

/** Lo que se guarda de un juego. */
export function save(state: GameState): SavedGame {
  void state;
  throw new Error('not implemented');
}

/** Rehace un juego guardado, si es de esta versión de las reglas. */
export function resume(saved: SavedGame): Resumed {
  void saved;
  throw new Error('not implemented');
}

/** Lo levantado por un lado, para el cierre (FR-GAM-10) y para que el modo puntúe (FR-GAM-08). */
export function tally(state: GameState, side: Side): Tally {
  void state;
  void side;
  throw new Error('not implemented');
}
