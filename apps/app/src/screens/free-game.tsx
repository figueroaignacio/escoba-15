// La partida libre (FR-GAM-10, F4): un juego contra el primer rival, sin puntaje ni meta.
// @spec FR-GAM-07 FR-GAM-10
import { Pill } from '@escoba15/ui/pill';
import { useEffect, useState } from 'react';
import { Board } from '../components/board';
import { EndPanel, Scoreboard } from '../components/parts';
import type { Translate } from '../i18n';
import { audio } from '../lib/audio';
import { rivalPause, useProgress } from '../lib/progress';
import { advance, freeRival, playerMove, startFreeGame, type FreeView } from '../seam';

/** Cuánto dura el cartel de escoba antes del turno del rival (DLT-0007). */
export const SWEEP_PAUSE_MS = 1200;

export function FreeGame({ t, initial, seed, onExit }: { t: Translate; initial: FreeView; seed?: string; onExit: () => void }) {
  const { progress } = useProgress();
  const s = progress.settings;
  const [v, setV] = useState(initial);

  // La jugada del rival se muestra y recién después se aplica; el cartel de escoba, igual.
  useEffect(() => {
    const wait = v.pending ? rivalPause(s) : v.banner ? SWEEP_PAUSE_MS : null;
    if (wait === null) return;
    if (v.pending) audio.play('rival');
    const timer = setTimeout(() => setV((x) => advance(x)), wait);
    return () => clearTimeout(timer);
  }, [v, s]);

  const onMove = (m: Parameters<typeof playerMove>[1]) => {
    const next = playerMove(v, m);
    audio.play(next.banner ? 'escoba' : m.type === 'capture' ? 'capture' : 'drop');
    setV(next);
  };

  const inside =
    v.phase === 'error' ? (
      <div className="flex flex-col items-center gap-3 bg-island p-5 text-center text-ink pixel-island">
        <p className="m-0 text-lg">{t('status.error')}</p>
        <Pill tone="ink" onClick={() => setV(startFreeGame(seed))}>{t('action.retry')}</Pill>
      </div>
    ) : v.phase === 'end' && v.game ? (
      <EndPanel t={t} game={v.game} youLabel={t('game.you')} otherLabel={freeRival.name} title={t('end.title')}>
        <Pill tone="gold" className="w-full" onClick={onExit}>{t('end.again')}</Pill>
      </EndPanel>
    ) : null;

  return (
    <Board
      t={t}
      deck={progress.deck}
      game={v.game}
      me="player"
      other={freeRival.name}
      pending={v.pending}
      locked={v.banner || v.phase !== 'play'}
      banner={v.banner ? t('banner.sweep') : null}
      status={v.phase === 'loading' ? t('status.loading') : v.banner ? '' : null}
      helps={{ dot: s.dot, bar: s.bar, preview: false }}
      onMove={onMove}
      loading={v.phase === 'loading'}
      inside={inside}
      initialPick={v.pick}
      key={v.game?.seed + String(v.pick?.picked) + v.phase}
      aside={<Scoreboard t={t} game={v.game} title={t('game.rival')} name={freeRival.name} sub={freeRival.neighborhood} />}
    />
  );
}
