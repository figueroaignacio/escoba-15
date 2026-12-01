// La corrida en curso: se guarda como { seed, deck, actions } y se rehace con el motor (FR-RUN-10).
// Al terminar, suma las estadísticas, el nivel y los desbloqueos una sola vez (FR-RUN-08, FR-DCK-03).
import { runApply, runReplay, type RunState } from '@escoba15/game/run';
import type { DeckStyle } from '@escoba15/ui/card';
import { useMemo } from 'react';
import { useProgress, type Progress } from './progress';

export function replay(run: Progress['run']): RunState | null {
  if (!run) return null;
  const r = runReplay(run.seed, run.deck, run.actions);
  return r.ok ? r.state : null;
}

export function useCurrentRun(): RunState | null {
  const { progress } = useProgress();
  return useMemo(() => replay(progress.run), [progress.run]);
}

/** Lo que una corrida terminada suma al jugador. Se aplica una vez: run.counted. */
export function countRun(p: Progress, s: RunState): Progress {
  if (!p.run || p.run.counted || s.phase !== 'over') return p;
  const won = s.status === 'won';
  const finished = s.status === 'won' || s.status === 'lost';
  const runsWon = p.stats.runsWon + (won ? 1 : 0);
  const decks: DeckStyle[] = [...p.decks];
  // Se desbloquea al ganar (FR-DCK-03): la primera ganada da Fileteado, la tercera Bodegón.
  if (won && runsWon >= 1 && !decks.includes('fileteado')) decks.push('fileteado');
  if (won && runsWon >= 3 && !decks.includes('bodegon')) decks.push('bodegon');
  const pending = s.status !== 'abandoned' && p.run.ranked ? [...p.pending, { kind: 'run' as const, seed: s.seed, deck: s.deck, actions: s.actions }] : p.pending;
  return {
    ...p,
    decks,
    pending,
    charmsSeen: [...new Set([...p.charmsSeen, ...s.seen])],
    run: { ...p.run, counted: true },
    stats: finished
      ? {
          runsWon,
          runsFinished: p.stats.runsFinished + 1,
          bestRun: Math.max(p.stats.bestRun, s.totalScore),
          escobas: p.stats.escobas + s.escobas,
          streak: won ? p.stats.streak + 1 : 0,
          level: p.stats.level + 1,
        }
      : p.stats,
  };
}

/** Abandona la corrida en curso desde el inicio (FR-RUN-11). */
export function abandonRun(p: Progress): Progress {
  const s = replay(p.run);
  if (!s || !p.run) return p;
  const r = runApply(s, { type: 'abandon' });
  if (!r.ok) return p;
  return { ...countRun({ ...p, run: { ...p.run, actions: r.state.actions } }, r.state), run: null };
}
