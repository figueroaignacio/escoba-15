// @spec FR-RUN-01 FR-RUN-02 FR-RUN-03 FR-RUN-05 FR-RUN-06 FR-RUN-07 FR-RUN-08 FR-RUN-11 NFR-RUN-01
// La corrida (ENT-05): cuatro rondas con meta, el cobro y la feria. Es un estado y sus acciones; las
// jugadas del rival no se guardan, se recalculan, así el servidor rehace la corrida desde
// { seed, deck, actions[] } sin creerle al cliente (DEC-02).
import { cardId, shuffle } from './deck.ts';
import { canCapture } from './hints.ts';
import { alea, type AleaState } from './rng.ts';
import { rivalMove } from './rival.ts';
import { CHARMS, charmPrice, playScored, scoreCapture, type CharmSlug, type NeighborhoodRule, type Score, type ScoredPlay } from './score.ts';
import { RULES_VERSION, start, type GameState, type Move } from './state.ts';

export interface Rival {
  order: number;
  name: string;
  neighborhood: string;
  target: number;
  rule: NeighborhoodRule;
}

/** El catálogo de ENT-07. */
export const RIVALS: readonly Rival[] = [
  { order: 1, name: 'Tano Ricci', neighborhood: 'Boedo', target: 250, rule: 'boedo' },
  { order: 2, name: 'La Negra Funes', neighborhood: 'Mataderos', target: 450, rule: 'mataderos' },
  { order: 3, name: 'Don Cacho', neighborhood: 'La Boca', target: 700, rule: 'la_boca' },
  { order: 4, name: 'El Mago Ferreyra', neighborhood: 'San Telmo', target: 1000, rule: 'san_telmo' },
];

export type RunStatus = 'in_progress' | 'won' | 'lost' | 'abandoned';
/** Dónde está la corrida: el recorrido, la mesa, la feria o el resultado. */
export type RunPhase = 'route' | 'playing' | 'fair' | 'over';

export type RunAction =
  | { type: 'play' }
  | { type: 'move'; move: Move }
  | { type: 'buy'; charm: CharmSlug }
  | { type: 'sell'; charm: CharmSlug }
  | { type: 'renew' }
  | { type: 'next' }
  | { type: 'abandon' };

export type RunError = 'RUN_OVER' | 'WRONG_PHASE' | 'NOT_OFFERED' | 'NOT_ENOUGH_MONEY' | 'CHARMS_FULL' | 'NOT_OWNED' | 'NOT_YOUR_TURN' | string;

export interface RoundRecord {
  order: number;
  target: number;
  score: number;
  escobas: number;
  status: 'playing' | 'target_reached' | 'deck_exhausted';
}

export interface Payout {
  base: number;
  escobas: number;
  stock: number;
  charms: number;
  total: number;
  /** Las cartas que quedaban en el mazo. */
  stockCards: number;
}

export interface RunState {
  rules_version: number;
  seed: string;
  deck: string;
  rng: AleaState;
  money: number;
  round: number;
  status: RunStatus;
  phase: RunPhase;
  charms: { slug: CharmSlug; paid: number }[];
  offers: CharmSlug[];
  /** Las cábalas que pasaron por la feria: la colección de decks. */
  seen: CharmSlug[];
  game: GameState | null;
  rounds: RoundRecord[];
  payout: Payout | null;
  /** La última jugada puntuada, para mostrar fichas × multi. */
  last: ScoredPlay | null;
  totalScore: number;
  bestCapture: number;
  escobas: number;
  /** Las veces que tiró una carta y le dejó 15 servido al rival: el consejo de FR-RUN-09. */
  servedDrops: number;
  purchases: number;
  actions: RunAction[];
}

export type RunResult = { ok: true; state: RunState } | { ok: false; error: RunError };

const SERVER_STEP_LIMIT = 200;
const fail = (error: RunError): RunResult => ({ ok: false, error });
const rivalOf = (s: RunState) => RIVALS[s.round - 1]!;
const roundSeed = (s: RunState) => `${s.seed}#${s.round}`;
const owned = (s: RunState) => s.charms.map((c) => c.slug);

function record(order: number): RoundRecord {
  const r = RIVALS[order - 1]!;
  return { order, target: r.target, score: 0, escobas: 0, status: 'playing' };
}

/** start_run: una corrida nueva con su semilla, $ 4 y la ronda 1 (FR-RUN-01). */
export function runStart(seed: string, deck: string): RunState {
  return {
    rules_version: RULES_VERSION,
    seed,
    deck,
    rng: alea(seed).state(),
    money: 4,
    round: 1,
    status: 'in_progress',
    phase: 'route',
    charms: [],
    offers: [],
    seen: [],
    game: null,
    rounds: [record(1)],
    payout: null,
    last: null,
    totalScore: 0,
    bestCapture: 0,
    escobas: 0,
    servedDrops: 0,
    purchases: 0,
    actions: [],
  };
}

/** Tres cábalas que el jugador no tiene ni están ya en la feria, sacadas con la semilla. */
function drawOffers(s: RunState, exclude: readonly CharmSlug[]): RunState {
  const rng = alea('', s.rng);
  const pool = CHARMS.map((c) => c.slug).filter((slug) => !owned(s).includes(slug) && !exclude.includes(slug));
  const offers = shuffle(pool, rng.next).slice(0, 3);
  return { ...s, rng: rng.state(), offers, seen: [...s.seen, ...offers.filter((o) => !s.seen.includes(o))] };
}

/** Suma lo que dio una jugada y decide si la ronda se ganó o se perdió (FR-RUN-05). */
function settle(s: RunState, play: ScoredPlay): RunState {
  const i = s.round - 1;
  const gained = play.points.player;
  const playerEscoba = play.escoba && play.capture?.side === 'player';
  const rounds = s.rounds.map((r, k) => (k === i ? { ...r, score: r.score + gained, escobas: r.escobas + (playerEscoba ? 1 : 0) } : r));
  let next: RunState = {
    ...s,
    game: play.state,
    rounds,
    last: play,
    totalScore: s.totalScore + gained,
    escobas: s.escobas + (playerEscoba ? 1 : 0),
    bestCapture: Math.max(s.bestCapture, play.capture?.side === 'player' ? play.capture.points : 0),
  };
  const round = rounds[i]!;
  if (round.score >= round.target) {
    const stockCards = play.state.stock.length;
    const payout: Payout = { base: 5, escobas: round.escobas, stock: Math.floor(stockCards / 6), charms: owned(s).includes('alfajor') ? 3 : 0, total: 0, stockCards };
    payout.total = payout.base + payout.escobas + payout.stock + payout.charms;
    next = { ...next, money: next.money + payout.total, payout, rounds: rounds.map((r, k) => (k === i ? { ...r, status: 'target_reached' } : r)) };
    if (s.round === RIVALS.length) return { ...next, status: 'won', phase: 'over' };
    return drawOffers({ ...next, phase: 'fair' }, []);
  }
  if (play.state.status === 'finished') {
    return { ...next, status: 'lost', phase: 'over', rounds: rounds.map((r, k) => (k === i ? { ...r, status: 'deck_exhausted' } : r)) };
  }
  return next;
}

const scoreCtx = (s: RunState) => (side: 'player' | 'rival') => (side === 'player' ? { rule: rivalOf(s).rule, charms: owned(s) } : null);

/** Una acción del jugador. Las jugadas del rival van por runRivalStep. */
export function runApply(s: RunState, action: RunAction): RunResult {
  if (s.status !== 'in_progress') return fail('RUN_OVER');
  const logged = (next: RunState): RunResult => ({ ok: true, state: { ...next, actions: [...s.actions, action] } });
  switch (action.type) {
    case 'play': {
      if (s.phase !== 'route') return fail('WRONG_PHASE');
      const started = start(roundSeed(s));
      if (!started.ok) return fail(started.error);
      return logged({ ...s, phase: 'playing', game: started.state, last: null, payout: null });
    }
    case 'move': {
      if (s.phase !== 'playing' || !s.game) return fail('WRONG_PHASE');
      if (action.move.side !== 'player') return fail('NOT_YOUR_TURN');
      const r = playScored(s.game, action.move, scoreCtx(s));
      if (!r.ok) return fail(r.error);
      let next = settle(s, r.play);
      if (action.move.type === 'drop' && next.phase === 'playing' && canCapture(r.play.state.hands.rival, r.play.state.table).length) {
        next = { ...next, servedDrops: next.servedDrops + 1 };
      }
      return logged(next);
    }
    case 'buy': {
      if (s.phase !== 'fair') return fail('WRONG_PHASE');
      if (!s.offers.includes(action.charm)) return fail('NOT_OFFERED');
      const price = charmPrice(action.charm);
      if (s.money < price) return fail('NOT_ENOUGH_MONEY');
      if (s.charms.length >= 4) return fail('CHARMS_FULL');
      return logged({ ...s, money: s.money - price, charms: [...s.charms, { slug: action.charm, paid: price }], offers: s.offers.filter((o) => o !== action.charm), purchases: s.purchases + 1 });
    }
    case 'sell': {
      if (s.phase !== 'fair') return fail('WRONG_PHASE');
      const mine = s.charms.find((c) => c.slug === action.charm);
      if (!mine) return fail('NOT_OWNED');
      return logged({ ...s, money: s.money + Math.floor(mine.paid / 2), charms: s.charms.filter((c) => c !== mine) });
    }
    case 'renew': {
      if (s.phase !== 'fair') return fail('WRONG_PHASE');
      if (s.money < 2) return fail('NOT_ENOUGH_MONEY');
      return logged(drawOffers({ ...s, money: s.money - 2 }, s.offers));
    }
    case 'next': {
      if (s.phase !== 'fair') return fail('WRONG_PHASE');
      const round = s.round + 1;
      return logged({ ...s, round, phase: 'route', offers: [], game: null, last: null, rounds: [...s.rounds, record(round)] });
    }
    case 'abandon':
      return logged({ ...s, status: 'abandoned', phase: 'over' });
  }
}

/** La jugada que el rival va a hacer ahora, para mostrarla antes de aplicarla; null si no le toca. */
export function runRivalMove(s: RunState): Move | null {
  if (s.status !== 'in_progress' || s.phase !== 'playing' || !s.game || s.game.status !== 'playing' || s.game.turn !== 'rival') return null;
  return rivalMove(s.game, 'rival');
}

/** Aplica la jugada del rival (FR-GAM-07). */
export function runRivalStep(s: RunState): RunResult {
  const move = runRivalMove(s);
  if (!move) return fail('NOT_YOUR_TURN');
  const r = playScored(s.game!, move, scoreCtx(s));
  if (!r.ok) return fail(r.error);
  return { ok: true, state: settle(s, r.play) };
}

/** Lo que sumaría levantar esto ahora, para la vista previa (FR-RUN-04). */
export function runPreview(s: RunState, hand: string, table: readonly string[]): Score | null {
  if (!s.game) return null;
  const h = s.game.hands.player.find((c) => cardId(c) === hand);
  const t = s.game.table.filter((c) => table.includes(cardId(c)));
  if (!h || t.length !== table.length) return null;
  return scoreCapture({ cards: [h, ...t], escoba: t.length === s.game.table.length, rule: rivalOf(s).rule, charms: owned(s) });
}

/** Rehace una corrida desde su semilla, su baraja y las acciones del jugador (DEC-02). */
export function runReplay(seed: string, deck: string, actions: readonly RunAction[]): RunResult {
  let s = runStart(seed, deck);
  let steps = 0;
  for (const action of actions) {
    const r = runApply(s, action);
    if (!r.ok) return r;
    s = r.state;
    while (runRivalMove(s)) {
      if (++steps > SERVER_STEP_LIMIT * actions.length) return fail('INVALID_GAME');
      const step = runRivalStep(s);
      if (!step.ok) return step;
      s = step.state;
    }
  }
  return { ok: true, state: s };
}
