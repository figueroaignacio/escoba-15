// @spec FR-VRS-06 FR-VRS-07
// La partida entre dos (ENT-11): juegos seguidos con el que reparte alternado; clásica a 15 por
// RULE-07, o con cábalas: dos cada uno de seis, tres juegos con la regla de un barrio, gana el total.
import { shuffle } from './deck.ts';
import { alea, type AleaState } from './rng.ts';
import { CHARMS, playScored, type CharmSlug, type NeighborhoodRule, type ScoredPlay } from './score.ts';
import { RULES_VERSION, start, tally, type GameState, type Move, type Side } from './state.ts';

export type MatchMode = 'classic' | 'charms';
/** Los barrios de los tres juegos con cábalas. */
export const MATCH_RULES: readonly NeighborhoodRule[] = ['boedo', 'mataderos', 'la_boca'];
const CHARMS_GAMES = 3;
const CLASSIC_TARGET = 15;

export interface MatchState {
  rules_version: number;
  seed: string;
  mode: MatchMode;
  rng: AleaState;
  status: 'drafting' | 'playing' | 'finished';
  /** El número del juego en curso, desde 1. */
  number: number;
  dealer: Side;
  game: GameState | null;
  points: Record<Side, number>;
  games: Record<Side, number>[];
  winner: Side | 'draw' | null;
  pool: CharmSlug[];
  picks: Record<Side, CharmSlug[]>;
  last: ScoredPlay | null;
}

export type MatchResult = { ok: true; state: MatchState } | { ok: false; error: string };
const other = (s: Side): Side => (s === 'player' ? 'rival' : 'player');

function deal(s: MatchState): MatchState {
  const r = start(`${s.seed}#${s.number}`, { opener: other(s.dealer), dealer: s.dealer });
  if (!r.ok) throw new Error(r.error);
  return { ...s, status: 'playing', game: r.state };
}

export function matchStart(seed: string, mode: MatchMode): MatchResult {
  if (!seed.trim()) return { ok: false, error: 'INVALID_SEED' };
  const rng = alea(seed);
  const dealer: Side = rng.next() < 0.5 ? 'player' : 'rival';
  const pool = mode === 'charms' ? shuffle(CHARMS.map((c) => c.slug).filter((c) => c !== 'alfajor'), rng.next).slice(0, 6) : [];
  const s: MatchState = {
    rules_version: RULES_VERSION, seed, mode, rng: rng.state(), status: 'drafting', number: 1, dealer, game: null,
    points: { player: 0, rival: 0 }, games: [], winner: null, pool, picks: { player: [], rival: [] }, last: null,
  };
  return { ok: true, state: mode === 'charms' ? s : deal(s) };
}

/** Elegir una cábala de las seis (FR-VRS-07). */
export function matchPick(s: MatchState, side: Side, charm: CharmSlug): MatchResult {
  if (s.status !== 'drafting') return { ok: false, error: 'WRONG_PHASE' };
  if (!s.pool.includes(charm)) return { ok: false, error: 'NOT_OFFERED' };
  if (s.picks[side].length >= 2) return { ok: false, error: 'CHARMS_FULL' };
  const next = { ...s, pool: s.pool.filter((c) => c !== charm), picks: { ...s.picks, [side]: [...s.picks[side], charm] } };
  return { ok: true, state: next.picks.player.length === 2 && next.picks.rival.length === 2 ? deal(next) : next };
}

/** Los puntos de un juego clásico (RULE-07). */
export function classicGamePoints(game: GameState): Record<Side, number> {
  const t = { player: tally(game, 'player'), rival: tally(game, 'rival') };
  const p = { player: t.player.sweeps, rival: t.rival.sweeps };
  const more = (k: 'cards' | 'golds' | 'sevens') => {
    if (t.player[k] > t.rival[k]) p.player += 1;
    else if (t.rival[k] > t.player[k]) p.rival += 1;
  };
  more('cards');
  more('golds');
  more('sevens');
  for (const side of ['player', 'rival'] as const) if (game.captured[side].some((c) => c.suit === 'gold' && c.rank === 7)) p[side] += 1;
  return p;
}

/** Suma los puntos de un juego terminado y decide: otro juego o el ganador. */
export function matchAfterGame(s: MatchState, gained: Record<Side, number>): MatchState {
  const points = { player: s.points.player + gained.player, rival: s.points.rival + gained.rival };
  const next = { ...s, points, games: [...s.games, gained] };
  const done =
    s.mode === 'classic' ? Math.max(points.player, points.rival) >= CLASSIC_TARGET && points.player !== points.rival : s.number >= CHARMS_GAMES;
  if (done) {
    const winner = points.player === points.rival ? 'draw' : points.player > points.rival ? 'player' : 'rival';
    return { ...next, status: 'finished', winner };
  }
  return deal({ ...next, number: s.number + 1, dealer: other(s.dealer) });
}

export function matchApply(s: MatchState, move: Move): MatchResult {
  if (s.status !== 'playing' || !s.game) return { ok: false, error: 'GAME_OVER' };
  const ctx = (side: Side) => (s.mode === 'charms' ? { rule: MATCH_RULES[s.number - 1]!, charms: s.picks[side] } : null);
  const r = playScored(s.game, move, ctx);
  if (!r.ok) return r;
  const play = r.play;
  let next: MatchState = { ...s, game: play.state, last: play };
  let gained = { player: 0, rival: 0 };
  if (s.mode === 'charms') {
    next = { ...next, points: { player: s.points.player + play.points.player, rival: s.points.rival + play.points.rival } };
  }
  if (play.state.status === 'finished') {
    if (s.mode === 'classic') gained = classicGamePoints(play.state);
    return { ok: true, state: matchAfterGame(next, gained) };
  }
  return { ok: true, state: next };
}
