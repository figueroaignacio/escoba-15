// La costura: todo dato de la mesa entra por este archivo. Sale del motor, `@escoba15/game` (ARCH-02);
// las pantallas leen la misma `TableView` que en el diseño. La pausa del rival la pone la app
// (ARCH-02, decisión 3): esta costura solo dice qué jugada se muestra y la aplica con `advance`.
// @spec FR-GAM-01 FR-GAM-02 FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-06 FR-GAM-07 FR-GAM-08 FR-GAM-10

import { cardId, fullDeck, value, type Card, type CardId, type Rank, type Suit } from '@escoba15/game/deck';
import { canCapture, hints, sum as handSum } from '@escoba15/game/hints';
import { rivalMove } from '@escoba15/game/rival';
import { apply, RULES_VERSION, start, tally, type Applied, type GameState, type Move, type Started, type Tally } from '@escoba15/game/state';
import { view } from '@escoba15/game/view';

export type { Tally };

export interface CardView {
  id: CardId;
  suit: Suit;
  rank: Rank;
}

export type Status = 'loading' | 'error' | 'pick' | 'adding' | 'fifteen' | 'over' | 'nothing' | 'rival' | 'sweep' | 'end';

export interface TableView {
  status: Status;
  rival: { name: string; neighborhood: string };
  stock: number;
  rivalHand: number;
  table: CardView[];
  hand: CardView[];
  /** La carta elegida de la mano. */
  picked: CardId | null;
  /** Las cartas elegidas de la mesa. */
  chosen: CardId[];
  /** Las cartas de la mesa que pueden completar 15 con lo elegido. */
  hints: CardId[];
  /** Las cartas de la mano que pueden levantar algo. */
  canCapture: CardId[];
  /** Lo que juega el rival, mientras se muestra. */
  rivalPlay: { card: CardView; takes: CardId[] } | null;
  sweeps: { you: number; rival: number };
  end: { you: Tally; rival: Tally } | null;
  /** El juego del motor; `null` mientras carga o si falló. */
  game: GameState | null;
  /** La jugada del rival que se está mostrando, antes de aplicarla. */
  pending: Move | null;
}

/** El primer rival, el de la partida libre (ENT-07). */
export const freeRival = { name: 'Tano Ricci', neighborhood: 'Boedo' };

const toView = (card: Card): CardView => ({ id: cardId(card), suit: card.suit, rank: card.rank });
export const cardValue = (card: CardView) => value(card);

function empty(status: Status): TableView {
  return {
    status, rival: freeRival, stock: 0, rivalHand: 0, table: [], hand: [], picked: null, chosen: [], hints: [], canCapture: [],
    rivalPlay: null, sweeps: { you: 0, rival: 0 }, end: null, game: null, pending: null,
  };
}

/** La vista del jugador: lo que el motor le deja ver, con lo elegido y las ayudas. */
function derive(game: GameState, picked: CardId | null = null, chosen: CardId[] = [], pending: Move | null = null): TableView {
  const me = view(game, 'player');
  const base: TableView = {
    ...empty('pick'),
    game,
    stock: me.stock,
    rivalHand: me.otherHand,
    table: me.table.map(toView),
    hand: me.hand.map(toView),
    sweeps: { you: me.escobas.player, rival: me.escobas.rival },
  };
  if (game.status !== 'playing') return { ...base, status: 'end', end: { you: tally(game, 'player'), rival: tally(game, 'rival') } };
  if (pending) {
    const card = game.hands.rival.find((h) => cardId(h) === pending.hand_card)!;
    return { ...base, status: 'rival', pending, rivalPlay: { card: toView(card), takes: pending.type === 'capture' ? pending.table_cards : [] } };
  }
  const can = canCapture(me.hand, me.table);
  const card = me.hand.find((h) => cardId(h) === picked);
  if (!card) return { ...base, canCapture: can };
  const total = handSum(card, me.table.filter((t) => chosen.includes(cardId(t))));
  const fits = hints(me.table, card, chosen);
  const status: Status = total === 15 ? 'fifteen' : total > 15 ? 'over' : !fits.length && !chosen.length ? 'nothing' : 'adding';
  return { ...base, canCapture: can, picked, chosen, hints: fits, status };
}

/** Después de cada jugada: el rival elige la suya, que se muestra hasta `advance`, o termina el juego. */
function settle(game: GameState): TableView {
  if (game.status === 'playing' && game.turn === 'rival') return derive(game, null, [], rivalMove(game, 'rival'));
  return derive(game);
}

const playable = (v: TableView) => v.game && v.status !== 'rival' && v.status !== 'sweep' && v.status !== 'end';

/** Los sumandos de lo elegido, para la barra de 15. */
export function parts(v: TableView): number[] {
  const picked = v.hand.find((h) => h.id === v.picked);
  if (!picked) return [];
  return [value(picked), ...v.table.filter((t) => v.chosen.includes(t.id)).map(value)];
}
export const sum = (v: TableView) => parts(v).reduce((a, b) => a + b, 0);

export function pickHand(v: TableView, id: CardId): TableView {
  return playable(v) ? derive(v.game!, v.picked === id ? null : id) : v;
}
export function pickTable(v: TableView, id: CardId): TableView {
  if (!playable(v) || !v.picked) return v;
  return derive(v.game!, v.picked, v.chosen.includes(id) ? v.chosen.filter((x) => x !== id) : [...v.chosen, id]);
}
export function release(v: TableView): TableView {
  return playable(v) ? derive(v.game!) : v;
}

/** Levantar lo elegido (FR-GAM-04): si la mesa queda vacía, es escoba y se muestra el cartel. */
export function capture(v: TableView): TableView {
  if (v.status !== 'fifteen' || !v.game || !v.picked) return v;
  const r = apply(v.game, { type: 'capture', side: 'player', hand_card: v.picked, table_cards: v.chosen });
  if (!r.ok) return v;
  return r.escoba ? { ...derive(r.state), status: 'sweep' } : settle(r.state);
}

/** Tirar la carta elegida a la mesa (FR-GAM-05). */
export function drop(v: TableView): TableView {
  if (!playable(v) || !v.picked) return v;
  const r = apply(v.game!, { type: 'drop', side: 'player', hand_card: v.picked });
  return r.ok ? settle(r.state) : v;
}

/** Sigue después de una pausa: del cartel de escoba al turno del rival, o aplica la jugada del rival (FR-GAM-07). */
export function advance(v: TableView): TableView {
  if (!v.game) return v;
  if (v.status === 'sweep') return settle(v.game);
  if (v.status !== 'rival' || !v.pending) return v;
  const r = apply(v.game, v.pending);
  return r.ok ? settle(r.state) : v;
}

/** Una semilla nueva para cada partida libre: el azar de la app, no del motor (ADR-03). */
function newSeed(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** La partida libre (FR-GAM-10): un juego nuevo contra el primer rival, sin puntaje ni meta. */
export function startFreeGame(seed: string = newSeed()): TableView {
  const r = start(seed);
  return r.ok ? settle(r.state) : empty('error');
}

// ---- Las posiciones del PRD, para el menú de diseño y los tests de la mesa ----------------------

const card = (id: CardId): Card => fullDeck().find((c) => cardId(c) === id)!;

/** Una posición con estas cartas; el mazo es el resto de la baraja, hasta 30 (ENT-10). */
function position(table: CardId[], hand: CardId[], rival: CardId[], turn: 'player' | 'rival' = 'player'): GameState {
  const used = new Set([...table, ...hand, ...rival]);
  return {
    rules_version: RULES_VERSION,
    seed: 'posicion',
    sides: { opener: 'player', dealer: 'rival' },
    rng: { c: 1, s0: 0, s1: 0, s2: 0 },
    stock: fullDeck().filter((c) => !used.has(cardId(c))).slice(0, 40 - 10),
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

/** Cada estado del inventario, alcanzable con un clic desde el menú de desarrollo o `?scenario=`. */
export const scenarios = {
  loading: () => empty('loading'),
  error: () => empty('error'),
  pick: () => derive(testGame()),
  adding: () => pickTable(pickHand(derive(testGame()), 'club-12'), 'gold-3'),
  fifteen: () => pickTable(pickTable(pickHand(derive(testGame()), 'club-12'), 'gold-3'), 'sword-2'),
  over: () => pickTable(pickHand(derive(testGame()), 'club-12'), 'gold-10'),
  nothing: () => pickHand(derive(testGame()), 'cup-10'),
  rival: () => settle(position(['cup-6', 'gold-10'], ['gold-7', 'cup-10'], ['cup-11', 'sword-12', 'club-2'], 'rival')),
  sweepable: () => derive(sweepGame()),
  sweep: () => capture(pickTable(pickTable(pickHand(derive(sweepGame()), 'gold-7'), 'cup-5'), 'club-3')),
  end: () => derive(playedOut('prueba-01')),
} satisfies Record<string, () => TableView>;

export type ScenarioName = keyof typeof scenarios;
