// Ayudas de los tests de la app: el progreso inicial y corridas armadas con el motor.
import type { Page } from '@playwright/test';
import { rivalMove } from '@escoba15/game/rival';
import { runApply, runRivalMove, runRivalStep, runStart, type RunAction, type RunState } from '@escoba15/game/run';

export const KEY = 'escoba15:progress';

/** Un progreso de invitado con el tutorial ya ofrecido, más lo que cambie cada test. */
export function progress(patch: Record<string, unknown> = {}) {
  return {
    version: 1, owner: null, updatedAt: 1, tutorialDone: true, tutorialOffered: true, decks: ['classic'], deck: 'classic', charmsSeen: [],
    stats: { runsWon: 0, runsFinished: 0, bestRun: 0, escobas: 0, streak: 0, level: 1 },
    settings: { dot: true, bar: true, preview: true, speed: 'fast', music: 0, sfx: 0, muted: true, lessMotion: true, crt: false, locale: 'es' },
    run: null, daily: null, pending: [],
    ...patch,
  };
}

let seeded = 0;
/** Abre la app con este progreso guardado de antes; cada llamada lo carga una vez, en la navegación siguiente. */
export async function openWith(page: Page, path: string, p: object | null = progress()) {
  const flag = `seeded-${++seeded}`;
  if (p) await page.addInitScript(([k, v, f]) => { if (!sessionStorage.getItem(f)) { localStorage.setItem(k, v); sessionStorage.setItem(f, '1'); } }, [KEY, JSON.stringify(p), flag] as const);
  await page.goto(path);
}

/** Juega la ronda actual con la regla del rival para el jugador, hasta que la ronda termine. */
export function playRound(s: RunState, actions: RunAction[]): RunState {
  const push = (a: RunAction) => {
    const r = runApply(s, a);
    if (!r.ok) throw new Error(r.error);
    actions.push(a);
    s = r.state;
  };
  push({ type: 'play' });
  for (let i = 0; i < 80 && s.phase === 'playing'; i++) {
    if (runRivalMove(s)) {
      const r = runRivalStep(s);
      if (!r.ok) throw new Error(r.error);
      s = r.state;
      continue;
    }
    push({ type: 'move', move: rivalMove(s.game!, 'player') });
  }
  return s;
}

/** Una corrida que gana la primera ronda jugando como el rival: busca una semilla que sirva. */
export function runAtFair(): { seed: string; actions: RunAction[]; state: RunState } {
  for (let i = 0; i < 400; i++) {
    const seed = `feria-${i}`;
    const actions: RunAction[] = [];
    const state = playRound(runStart(seed, 'classic'), actions);
    if (state.phase === 'fair') return { seed, actions, state };
  }
  throw new Error('ninguna semilla ganó la ronda 1');
}

/** Una corrida perdida en la ronda 1, jugando siempre la primera carta. */
export function runLost(): { seed: string; actions: RunAction[]; state: RunState } {
  for (let i = 0; i < 400; i++) {
    const seed = `perdida-${i}`;
    let s = runStart(seed, 'classic');
    const actions: RunAction[] = [{ type: 'play' }];
    s = (runApply(s, actions[0]!) as { state: RunState }).state;
    for (let k = 0; k < 80 && s.phase === 'playing'; k++) {
      if (runRivalMove(s)) { s = (runRivalStep(s) as { state: RunState }).state; continue; }
      const h = s.game!.hands.player[0]!;
      const a: RunAction = { type: 'move', move: { type: 'drop', side: 'player', hand_card: `${h.suit}-${h.rank}` } };
      const r = runApply(s, a);
      if (!r.ok) break;
      actions.push(a);
      s = r.state;
    }
    if (s.status === 'lost') return { seed, actions, state: s };
  }
  throw new Error('ninguna semilla perdió');
}

const RANK: Record<number, string> = { 10: 'Sota', 11: 'Caballo', 12: 'Rey' };
const SUIT: Record<string, string> = { gold: 'oros', cup: 'copas', sword: 'espadas', club: 'bastos' };
const val = (r: number) => (r <= 7 ? r : r - 2);
/** El nombre que lee un lector de pantalla: "Rey de bastos, vale 10". */
export const labelOf = (c: { suit: string; rank: number }) => `${RANK[c.rank] ?? c.rank} de ${SUIT[c.suit]}, vale ${val(c.rank)}`;

/** Una corrida recién repartida en la que el jugador puede levantar algo, con la levantada. */
export function runWithCapture(): { seed: string; hand: { suit: string; rank: number }; table: { suit: string; rank: number }[] } {
  for (let i = 0; i < 400; i++) {
    const seed = `levanta-${i}`;
    const r = runApply(runStart(seed, 'classic'), { type: 'play' });
    if (!r.ok) continue;
    const g = r.state.game!;
    const m = rivalMove(g, 'player');
    if (m.type !== 'capture' || g.table.length === m.table_cards.length) continue;
    const hand = g.hands.player.find((c) => `${c.suit}-${c.rank}` === m.hand_card)!;
    return { seed, hand, table: g.table.filter((c) => m.table_cards.includes(`${c.suit}-${c.rank}` as never)) };
  }
  throw new Error('ninguna semilla');
}
