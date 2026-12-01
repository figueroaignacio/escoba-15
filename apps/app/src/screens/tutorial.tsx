// El tutorial: una mano guiada en ocho pasos, con posiciones fijas iguales para todos.
// @spec FR-TUT-02 FR-TUT-03 FR-TUT-04 FR-TUT-05 NFR-TUT-01
import type { CardId } from '@escoba15/game/deck';
import { rivalMove } from '@escoba15/game/rival';
import { apply, type GameState, type Move } from '@escoba15/game/state';
import { Island } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useEffect, useState } from 'react';
import { Board, type Gate } from '../components/board';
import { Scoreboard, PillLink } from '../components/parts';
import { useNavigate } from 'react-router';
import type { Translate } from '../i18n';
import { audio } from '../lib/audio';
import { useProgress } from '../lib/progress';
import { position } from '../seam';
import { SWEEP_PAUSE_MS } from './free-game';

interface Step {
  /** La posición con que arranca el paso; si falta, sigue la del paso anterior. */
  game?: () => GameState;
  gate: Gate;
  /** Si el paso termina con esta elección, antes de jugar. */
  donePick?: (picked: CardId | null, chosen: CardId[]) => boolean;
  /** El paso lo resuelve un botón: Seguir. */
  next?: boolean;
  /** El paso lo juega el rival. */
  rival?: boolean;
}

const testTable: CardId[] = ['gold-3', 'sword-2', 'cup-6', 'gold-10'];
const testHand: CardId[] = ['club-12', 'gold-7', 'cup-10'];
const none: Gate = () => false;

/** Los ocho pasos de FR-TUT-02, sobre la mesa y la mano de prueba del PRD de game. */
const STEPS: Step[] = [
  { game: () => position(testTable, testHand, ['cup-11', 'sword-12', 'club-2']), gate: none, next: true },
  { gate: (a) => a.kind === 'hand' && a.id === 'club-12' && !a.pick.picked, donePick: (p) => p === 'club-12' },
  { gate: (a) => a.kind === 'table' && (a.id === 'gold-3' || a.id === 'sword-2'), donePick: (p, c) => p === 'club-12' && c.includes('gold-3') && c.includes('sword-2') },
  { gate: (a) => a.kind === 'capture' },
  { game: () => position(['cup-6', 'gold-10'], ['cup-10'], ['cup-11', 'sword-12', 'club-2']), gate: (a) => (a.kind === 'hand' && a.id === 'cup-10') || a.kind === 'drop' },
  { gate: none, rival: true },
  { game: () => position(['cup-5', 'club-3'], ['gold-7', 'sword-1'], ['cup-1']), gate: (a) => (a.kind === 'hand' && a.id === 'gold-7') || (a.kind === 'table' && (a.id === 'cup-5' || a.id === 'club-3')) || a.kind === 'capture' },
  { game: () => ({ ...position(['cup-12', 'gold-5'], ['sword-1'], []), stock: [], last_capturer: 'player' }), gate: (a) => (a.kind === 'hand' && a.id === 'sword-1') || a.kind === 'drop' },
];

export function Tutorial({ t }: { t: Translate }) {
  const go = useNavigate();
  const { progress, update } = useProgress();
  const [step, setStep] = useState(0);
  const [game, setGame] = useState<GameState>(() => STEPS[0]!.game!());
  const [pending, setPending] = useState<Move | null>(null);
  const [banner, setBanner] = useState(false);
  const [retry, setRetry] = useState(false);
  const [done, setDone] = useState(false);

  const goTo = (n: number, from: GameState) => {
    setRetry(false);
    if (n >= STEPS.length) {
      setDone(true);
      update((p) => ({ ...p, tutorialDone: true, tutorialOffered: true }));
      audio.play('win');
      return;
    }
    const s = STEPS[n]!;
    const g = s.game ? s.game() : from;
    setStep(n);
    setGame(g);
    if (s.rival) setPending(rivalMove(g, 'rival'));
  };

  // El paso del rival: se ve su jugada y después sigue (paso 6).
  useEffect(() => {
    if (!pending) return;
    audio.play('rival');
    const timer = setTimeout(() => {
      const r = apply(game, pending);
      setPending(null);
      if (r.ok) goTo(step + 1, r.state);
    }, 1400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- avanza una vez por jugada
  }, [pending]);

  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => {
      setBanner(false);
      goTo(step + 1, game);
    }, SWEEP_PAUSE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- avanza una vez por cartel
  }, [banner]);

  const S = STEPS[step]!;
  const gate: Gate = (a) => {
    const ok = S.gate(a);
    setRetry(!ok);
    return ok;
  };
  const onMove = (m: Move) => {
    const r = apply(game, m);
    if (!r.ok) return;
    audio.play(r.escoba ? 'escoba' : m.type === 'capture' ? 'capture' : 'drop');
    setGame(r.state);
    if (r.escoba) setBanner(true);
    else goTo(step + 1, r.state);
  };

  if (done) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-5 text-center">
        <h1 className="pixel-title m-0 text-[clamp(40px,9vw,64px)] font-bold">{t('tutorial.done')}</h1>
        <div className="flex flex-wrap justify-center gap-3">
          <PillLink to="/nueva-corrida" tone="gold">{t('tutorial.playRun')}</PillLink>
          <PillLink to="/libre" tone="quiet">{t('tutorial.playFree')}</PillLink>
        </div>
      </main>
    );
  }

  const message = t(`tutorial.step${step + 1}`);
  return (
    <Board
      key={`${step}`}
      t={t}
      deck={progress.deck}
      game={game}
      me="player"
      other="Tano Ricci"
      pending={pending}
      locked={banner || !!pending}
      banner={banner ? t('banner.sweep') : null}
      status={banner ? '' : retry ? `${t('tutorial.notThat')} ${message}` : null}
      helps={{ dot: true, bar: true, preview: false }}
      onMove={onMove}
      gate={gate}
      onPick={(p) => S.donePick?.(p.picked, p.chosen) && goTo(step + 1, game)}
      initialPick={step === 2 ? { picked: 'club-12', chosen: [] } : step === 3 ? { picked: 'club-12', chosen: ['gold-3', 'sword-2'] } : undefined}
      above={
        <Island className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between" aria-live="polite">
          <div className="flex flex-col gap-1">
            <p className="m-0 font-label text-xs text-muted">{t('tutorial.stepN', { n: step + 1, total: STEPS.length })}</p>
            <p className="m-0 text-lg font-bold">{retry ? `${t('tutorial.notThat')} ${message}` : message}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {S.next && <Pill tone="gold" onClick={() => goTo(step + 1, game)}>{t('tutorial.next')}</Pill>}
            <Pill tone="quiet" onClick={() => { update((p) => ({ ...p, tutorialOffered: true })); go('/'); }}>{t('tutorial.skip')}</Pill>
          </div>
        </Island>
      }
      aside={<Scoreboard t={t} game={game} title={t('tutorial.learn')} name="Tano Ricci" sub="Boedo" />}
    />
  );
}
