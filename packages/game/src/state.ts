// @spec FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-08 NFR-GAM-01
// El estado de un juego (ENT-10) y sus jugadas: start_game, capture y drop del PRD de game.
import { cardId, fullDeck, shuffle, value, type Card, type CardId } from './deck.ts';
import { alea, type AleaState } from './rng.ts';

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

const other = (side: Side): Side => (side === 'player' ? 'rival' : 'player');
const total = (cards: readonly Card[]) => cards.reduce((a, c) => a + value(c), 0);
const copyMove = (m: Move): Move => (m.type === 'capture' ? { ...m, table_cards: [...m.table_cards] } : { ...m });

/** Una copia del juego: las cartas no se mutan nunca, así que alcanza con copiar las listas. */
function copy(s: GameState): GameState {
  return {
    ...s,
    sides: { ...s.sides },
    rng: { ...s.rng },
    stock: [...s.stock],
    table: [...s.table],
    hands: { player: [...s.hands.player], rival: [...s.hands.rival] },
    captured: { player: [...s.captured.player], rival: [...s.captured.rival] },
    escobas: { ...s.escobas },
    moves: s.moves.map(copyMove),
  };
}

/** start_game: mezcla con la semilla y reparte (RULE-05, RULE-06). Contra la máquina reparte el rival. */
export function start(seed: string, sides: { opener: Side; dealer: Side } = { opener: 'player', dealer: 'rival' }): Started {
  if (typeof seed !== 'string' || !seed.trim()) return { ok: false, error: 'INVALID_SEED' };
  const rng = alea(seed);
  const deck = shuffle(fullDeck(), rng.next);
  const state: GameState = {
    rules_version: RULES_VERSION,
    seed,
    sides: { ...sides },
    rng: rng.state(),
    stock: deck.slice(10),
    table: deck.slice(0, 4),
    hands: { [sides.opener]: deck.slice(4, 7), [sides.dealer]: deck.slice(7, 10) } as Record<Side, Card[]>,
    captured: { player: [], rival: [] },
    escobas: { player: 0, rival: 0 },
    turn: sides.opener,
    last_capturer: null,
    status: 'playing',
    moves: [],
  };
  // RULE-05: si la mesa inicial suma 15 o 30, el que reparte se la lleva, con una o dos escobas (DLT-0005).
  const opening = total(state.table);
  if (opening === 15 || opening === 30) {
    state.captured[sides.dealer] = state.table;
    state.table = [];
    state.escobas[sides.dealer] = opening / 15;
    state.last_capturer = sides.dealer;
  }
  return { ok: true, state };
}

/** capture y drop: la jugada, el reparto que siga y el final (RULE-02 a RULE-04, RULE-06). */
export function apply(state: GameState, move: Move): Applied {
  if (state.status !== 'playing') return { ok: false, error: 'GAME_OVER' };
  if (move.side !== state.turn) return { ok: false, error: 'NOT_YOUR_TURN' };
  const at = state.hands[move.side].findIndex((c) => cardId(c) === move.hand_card);
  if (at < 0) return { ok: false, error: 'CARD_NOT_IN_HAND' };

  const s = copy(state);
  const [card] = s.hands[move.side].splice(at, 1) as [Card];
  let escoba = false;
  if (move.type === 'capture') {
    const ids = move.table_cards;
    const taken = ids.map((id) => s.table.find((c) => cardId(c) === id));
    if (new Set(ids).size !== ids.length || taken.some((c) => !c)) return { ok: false, error: 'CARD_NOT_ON_TABLE' };
    if (value(card) + total(taken as Card[]) !== 15) return { ok: false, error: 'SUM_NOT_15' };
    s.table = s.table.filter((c) => !ids.includes(cardId(c)));
    s.captured[move.side].push(card, ...(taken as Card[]));
    s.last_capturer = move.side;
    // RULE-03: dejar la mesa vacía al levantar es escoba.
    if (!s.table.length) {
      escoba = true;
      s.escobas[move.side] += 1;
    }
  } else {
    s.table.push(card);
  }
  s.moves.push(copyMove(move));
  s.turn = other(move.side);

  if (!s.hands.player.length && !s.hands.rival.length) {
    if (s.stock.length) {
      // RULE-06: tres más a cada lado; abre de nuevo el que no reparte.
      s.hands[s.sides.opener] = s.stock.splice(0, 3);
      s.hands[s.sides.dealer] = s.stock.splice(0, 3);
      s.turn = s.sides.opener;
    } else {
      // RULE-04: lo que queda va a quien levantó último, sin escoba; si nadie levantó, queda sin dueño.
      if (s.last_capturer) s.captured[s.last_capturer].push(...s.table.splice(0));
      s.status = 'finished';
    }
  }
  return { ok: true, state: s, escoba };
}

/** Lo que se guarda de un juego. */
export function save(state: GameState): SavedGame {
  return { rules_version: state.rules_version, seed: state.seed, sides: { ...state.sides }, moves: state.moves.map(copyMove) };
}

/** Rehace un juego guardado, si es de esta versión de las reglas. */
export function resume(saved: SavedGame): Resumed {
  if (saved.rules_version !== RULES_VERSION) return { ok: false, error: 'RULES_VERSION' };
  const started = start(saved.seed, saved.sides);
  if (!started.ok) return started;
  let state = started.state;
  for (const move of saved.moves) {
    const r = apply(state, move);
    if (!r.ok) return r;
    state = r.state;
  }
  return { ok: true, state };
}

/** Lo levantado por un lado, para el cierre (FR-GAM-10) y para que el modo puntúe (FR-GAM-08). */
export function tally(state: GameState, side: Side): Tally {
  const cards = state.captured[side];
  return {
    cards: cards.length,
    golds: cards.filter((c) => c.suit === 'gold').length,
    sevens: cards.filter((c) => c.rank === 7).length,
    sweeps: state.escobas[side],
  };
}
