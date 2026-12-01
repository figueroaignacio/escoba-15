// @spec FR-DLY-01 FR-DLY-02 FR-DLY-03 FR-DLY-05
// El desafío del día (ENT-13): la semilla y la regla salen de la fecha, iguales para todos. Se juega
// contra el rival de la máquina y se rehace desde las jugadas del jugador (DEC-02).
import { rivalMove } from './rival.ts';
import { playScored, scoreCapture, type Score, type ScoredPlay, type Twist } from './score.ts';
import { cardId } from './deck.ts';
import { RULES_VERSION, start, type GameState, type Move } from './state.ts';

/** Las reglas del día, en el orden en que rotan. */
export const TWISTS: readonly Twist[] = ['gold_double', 'escoba_x3', 'seven_chips', 'figure_chips', 'cup_mult', 'four_x2', 'none'];

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const dailySeed = (date: string) => `daily:${date}`;

/** Los días desde 1970-01-01 de una fecha YYYY-MM-DD. */
function dayNumber(date: string): number {
  const [, y, m, d] = DATE.exec(date)!;
  return Math.floor(Date.UTC(Number(y), Number(m) - 1, Number(d)) / 86_400_000);
}

export const dailyTwist = (date: string): Twist => TWISTS[dayNumber(date) % TWISTS.length]!;

export interface DailyState {
  rules_version: number;
  date: string;
  twist: Twist;
  game: GameState;
  score: number;
  escobas: number;
  bestCapture: number;
  status: 'playing' | 'finished';
  last: ScoredPlay | null;
  actions: Move[];
}

export type DailyResult = { ok: true; state: DailyState } | { ok: false; error: string };

/** get_daily y el reparto del desafío. */
export function dailyStart(date: string): DailyResult {
  if (!DATE.test(date)) return { ok: false, error: 'INVALID_DATE' };
  const r = start(dailySeed(date));
  if (!r.ok) return r;
  return { ok: true, state: { rules_version: RULES_VERSION, date, twist: dailyTwist(date), game: r.state, score: 0, escobas: 0, bestCapture: 0, status: 'playing', last: null, actions: [] } };
}

const ctx = (s: DailyState) => (side: 'player' | 'rival') => (side === 'player' ? { twist: s.twist } : null);

function settle(s: DailyState, play: ScoredPlay): DailyState {
  const mine = play.capture?.side === 'player';
  return {
    ...s,
    game: play.state,
    last: play,
    score: s.score + play.points.player,
    escobas: s.escobas + (mine && play.escoba ? 1 : 0),
    bestCapture: Math.max(s.bestCapture, mine ? play.capture!.points : 0),
    status: play.state.status === 'playing' ? 'playing' : 'finished',
  };
}

export function dailyApply(s: DailyState, move: Move): DailyResult {
  if (s.status !== 'playing') return { ok: false, error: 'GAME_OVER' };
  if (move.side !== 'player') return { ok: false, error: 'NOT_YOUR_TURN' };
  const r = playScored(s.game, move, ctx(s));
  if (!r.ok) return r;
  return { ok: true, state: { ...settle(s, r.play), actions: [...s.actions, move] } };
}

export function dailyRivalMove(s: DailyState): Move | null {
  return s.status === 'playing' && s.game.turn === 'rival' ? rivalMove(s.game, 'rival') : null;
}

export function dailyRivalStep(s: DailyState): DailyResult {
  const move = dailyRivalMove(s);
  if (!move) return { ok: false, error: 'NOT_YOUR_TURN' };
  const r = playScored(s.game, move, ctx(s));
  if (!r.ok) return r;
  return { ok: true, state: settle(s, r.play) };
}

export function dailyPreview(s: DailyState, hand: string, table: readonly string[]): Score | null {
  const h = s.game.hands.player.find((c) => cardId(c) === hand);
  const t = s.game.table.filter((c) => table.includes(cardId(c)));
  if (!h || t.length !== table.length) return null;
  return scoreCapture({ cards: [h, ...t], escoba: t.length === s.game.table.length, twist: s.twist });
}

/** Rehace el desafío de una fecha desde las jugadas del jugador (DEC-02). */
export function dailyReplay(date: string, moves: readonly Move[]): DailyResult {
  const first = dailyStart(date);
  if (!first.ok) return first;
  let s = first.state;
  for (const move of moves) {
    while (dailyRivalMove(s)) {
      const r = dailyRivalStep(s);
      if (!r.ok) return r;
      s = r.state;
    }
    const r = dailyApply(s, move);
    if (!r.ok) return r;
    s = r.state;
  }
  while (dailyRivalMove(s)) {
    const r = dailyRivalStep(s);
    if (!r.ok) return r;
    s = r.state;
  }
  return { ok: true, state: s };
}
