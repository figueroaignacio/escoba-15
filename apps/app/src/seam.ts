// La costura de la partida libre: el juego del motor, la jugada del rival que se muestra y el cartel.
// La pausa la pone la pantalla (ARCH-02, decisión 3). Los escenarios son las posiciones del PRD de game.
// @spec FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-07 FR-GAM-08 FR-GAM-10

import { cardId, fullDeck, type Card, type CardId } from '@escoba15/game/deck';
import { rivalMove } from '@escoba15/game/rival';
import { apply, RULES_VERSION, start, type Applied, type GameState, type Move, type Started } from '@escoba15/game/state';
import type { Pick } from './components/board';

export interface FreeView {
  phase: 'loading' | 'error' | 'play' | 'end';
  game: GameState | null;
  /** La jugada del rival que se muestra antes de aplicarla. */
  pending: Move | null;
  /** El cartel de escoba. */
  banner: boolean;
  /** Lo elegido al abrir, solo para las posiciones del PRD. */
  pick?: Pick;
}

/** El primer rival, el de la partida libre (ENT-07). */
export const freeRival = { name: 'Tano Ricci', neighborhood: 'Boedo' };

/** Después de cada jugada: el rival elige la suya, que se muestra hasta `advance`, o termina el juego. */
function settle(game: GameState): FreeView {
  if (game.status !== 'playing') return { phase: 'end', game, pending: null, banner: false };
  return { phase: 'play', game, pending: game.turn === 'rival' ? rivalMove(game, 'rival') : null, banner: false };
}

/** La jugada del jugador: con escoba, primero el cartel (FR-GAM-04). */
export function playerMove(v: FreeView, move: Move): FreeView {
  if (!v.game) return v;
  const r = apply(v.game, move);
  if (!r.ok) return v;
  return r.escoba ? { phase: 'play', game: r.state, pending: null, banner: true } : settle(r.state);
}

/** Sigue después de una pausa: del cartel al turno del rival, o aplica la jugada del rival (FR-GAM-07). */
export function advance(v: FreeView): FreeView {
  if (!v.game) return v;
  if (v.banner) return settle(v.game);
  if (!v.pending) return v;
  const r = apply(v.game, v.pending);
  return r.ok ? settle(r.state) : v;
}

/** Una semilla nueva para cada partida libre: el azar de la app, no del motor (ADR-03). */
export function newSeed(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** La partida libre (FR-GAM-10): un juego nuevo contra el primer rival, sin puntaje ni meta. */
export function startFreeGame(seed: string = newSeed()): FreeView {
  const r = start(seed);
  return r.ok ? settle(r.state) : { phase: 'error', game: null, pending: null, banner: false };
}

// ---- Las posiciones del PRD, para el menú de diseño y los tests de la mesa ----------------------

const card = (id: CardId): Card => fullDeck().find((c) => cardId(c) === id)!;

/** Una posición con estas cartas; el mazo es el resto de la baraja, hasta 30 (ENT-10). */
export function position(table: CardId[], hand: CardId[], rival: CardId[], turn: 'player' | 'rival' = 'player'): GameState {
  const used = new Set([...table, ...hand, ...rival]);
  return {
    rules_version: RULES_VERSION,
    seed: 'posicion',
    sides: { opener: 'player', dealer: 'rival' },
    rng: { c: 1, s0: 0, s1: 0, s2: 0 },
    stock: fullDeck().filter((c) => !used.has(cardId(c))).slice(0, 30),
    table: table.map(card),
    hands: { player: hand.map(card), rival: rival.map(card) },
    captured: { player: [], rival: [] },
    escobas: { player: 0, rival: 0 },
    turn,
    last_capturer: null,
    status: 'playing',
    moves: [],
  };
}

/** La mesa y la mano de prueba del PRD de game. */
const testGame = () => position(['gold-3', 'sword-2', 'cup-6', 'gold-10'], ['club-12', 'gold-7', 'cup-10'], ['cup-1', 'sword-12', 'club-2']);
/** Mesa con 5 de copas y 3 de bastos; en la mano, 7 de oros (FR-GAM-04.AC2). */
const sweepGame = () => position(['cup-5', 'club-3'], ['gold-7', 'cup-10', 'sword-11'], ['cup-1', 'sword-12', 'club-2']);

/** Un juego entero, con el rival jugando los dos lados. */
function playedOut(seed: string): GameState {
  let r: Started | Applied = start(seed);
  while (r.ok && r.state.status === 'playing') r = apply(r.state, rivalMove(r.state, r.state.turn));
  if (!r.ok) throw new Error(r.error);
  return r.state;
}

const at = (game: GameState, pick?: Pick): FreeView => ({ phase: 'play', game, pending: null, banner: false, pick });

/** Cada estado del inventario, alcanzable con un clic desde el menú de desarrollo o `?scenario=`. */
export const scenarios = {
  loading: (): FreeView => ({ phase: 'loading', game: null, pending: null, banner: false }),
  error: (): FreeView => ({ phase: 'error', game: null, pending: null, banner: false }),
  pick: () => at(testGame()),
  adding: () => at(testGame(), { picked: 'club-12', chosen: ['gold-3'] }),
  fifteen: () => at(testGame(), { picked: 'club-12', chosen: ['gold-3', 'sword-2'] }),
  over: () => at(testGame(), { picked: 'club-12', chosen: ['gold-10'] }),
  nothing: () => at(testGame(), { picked: 'cup-10', chosen: [] }),
  rival: () => settle(position(['cup-6', 'gold-10'], ['gold-7', 'cup-10'], ['cup-11', 'sword-12', 'club-2'], 'rival')),
  sweepable: () => at(sweepGame()),
  sweep: () => playerMove(at(sweepGame()), { type: 'capture', side: 'player', hand_card: 'gold-7', table_cards: ['cup-5', 'club-3'] }),
  end: () => settle(playedOut('prueba-01')),
} satisfies Record<string, () => FreeView>;

export type ScenarioName = keyof typeof scenarios;
