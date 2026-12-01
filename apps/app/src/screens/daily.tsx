// El desafío del día: la semilla y la regla de la fecha, el puntaje y el ranking del día.
// @spec FR-DLY-01 FR-DLY-02 FR-DLY-03 FR-DLY-04 FR-DLY-05 FR-RNK-02
import { dailyApply, dailyPreview, dailyRivalMove, dailyRivalStep, dailyStart, type DailyState } from '@escoba15/game/daily';
import { Pill, PillLink } from '@escoba15/ui/pill';
import { Well } from '@escoba15/ui/island';
import { useEffect, useState } from 'react';
import { Board } from '../components/board';
import { EndPanel, Scoreboard, Stat } from '../components/parts';
import type { Translate } from '../i18n';
import { submit, type Account, type SubmitResult } from '../lib/account';
import { audio } from '../lib/audio';
import { rivalPause, useProgress } from '../lib/progress';
import { baDate, hoursToNextDay } from '../lib/time';
import { SWEEP_PAUSE_MS } from './free-game';

const start = () => {
  const r = dailyStart(baDate());
  if (!r.ok) throw new Error(r.error);
  return r.state;
};

export function Daily({ t, account }: { t: Translate; account: Account }) {
  const { progress, update } = useProgress();
  const settings = progress.settings;
  const [s, setS] = useState<DailyState>(start);
  const [banner, setBanner] = useState(false);
  const [entry, setEntry] = useState<SubmitResult | 'pending' | null>(null);
  const pending = !banner ? dailyRivalMove(s) : null;

  /** Pasa a la jugada siguiente; al terminar, guarda el mejor del día y entra al ranking (FR-DLY-04, FR-DLY-05). */
  const advanceTo = (next: DailyState) => {
    setS(next);
    if (next.status !== 'finished') return;
    const sub = { kind: 'daily' as const, date: next.date, moves: next.actions };
    update((p) => ({ ...p, daily: { date: next.date, best: p.daily?.date === next.date ? Math.max(p.daily.best, next.score) : next.score } }));
    audio.play('win');
    if (!account.profile) return;
    setEntry('pending');
    void submit(sub).then((r) => {
      if (typeof r === 'object') setEntry(r);
      else {
        setEntry(null);
        if (r === 'retry') update((p) => ({ ...p, pending: [...p.pending, sub] }));
      }
    });
  };

  useEffect(() => {
    if (banner) {
      const timer = setTimeout(() => setBanner(false), SWEEP_PAUSE_MS);
      return () => clearTimeout(timer);
    }
    if (!pending) return;
    audio.play('rival');
    const timer = setTimeout(() => {
      const r = dailyRivalStep(s);
      if (r.ok) advanceTo(r.state);
    }, rivalPause(settings));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- advanceTo cambia en cada render; el turno lo marca s
  }, [s, banner, pending, settings]);

  const onMove = (m: Parameters<typeof dailyApply>[1]) => {
    const r = dailyApply(s, m);
    if (!r.ok) return;
    const cap = r.state.last?.capture;
    audio.play(cap?.side === 'player' ? (r.state.last!.escoba ? 'escoba' : 'capture') : 'drop');
    if (cap?.side === 'player' && r.state.last!.escoba && r.state.status === 'playing') setBanner(true);
    advanceTo(r.state);
  };

  const rule = t(`twist.${s.twist}`);
  const best = progress.daily?.date === s.date ? Math.max(progress.daily.best, s.score) : s.score;
  const last = s.last?.capture?.side === 'player' ? s.last.capture : null;
  const inside =
    s.status === 'finished' ? (
      <EndPanel t={t} game={s.game} youLabel={t('game.you')} otherLabel="Tano Ricci" title={t('daily.done', { points: s.score })}>
        <p className="m-0 text-base">{t('daily.best', { best })} · {t('daily.next', { hours: hoursToNextDay() })}</p>
        {account.profile ? (
          entry && entry !== 'pending' ? <p className="m-0 bg-gold px-3 py-2 font-bold" role="status">{t('ranking.entered', { n: entry.rank })}</p> : <p className="m-0 text-sm text-muted">{t('ranking.sending')}</p>
        ) : (
          <PillLink href="#/entrar" tone="quiet">{t('ranking.guestCta')}</PillLink>
        )}
        <div className="flex flex-wrap gap-3">
          <Pill tone="gold" onClick={() => { setEntry(null); setS(start()); }}>{t('daily.again')}</Pill>
          <PillLink href="#/ranking" tone="ink">{t('ranking.title')}</PillLink>
        </div>
      </EndPanel>
    ) : null;

  return (
    <Board
      t={t}
      deck={progress.deck}
      game={s.game}
      me="player"
      other="Tano Ricci"
      pending={pending}
      locked={banner}
      banner={banner ? t('banner.sweep') : null}
      status={banner ? '' : null}
      helps={{ dot: settings.dot, bar: settings.bar, preview: settings.preview }}
      preview={(h, tb) => dailyPreview(s, h, tb)}
      onMove={onMove}
      inside={inside}
      above={<p className="m-0 bg-island px-4 py-2.5 text-center text-base font-bold text-ink pixel-island" role="note">{t('daily.rule', { rule })}</p>}
      aside={
        <Scoreboard t={t} game={s.game} title={t('daily.title')} name="Tano Ricci" sub={s.date}>
          <Well className="flex flex-col items-center gap-1 p-2.5">
            <span className="text-3xl font-bold">{s.score}</span>
            <p className="m-0 text-center text-sm" aria-live="polite">{last ? t('run.captured', { points: last.points }) : t('daily.points')}</p>
          </Well>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t('daily.bestShort')} value={best} />
            <Stat label={t('daily.nextShort')} value={`${hoursToNextDay()} h`} />
          </div>
        </Scoreboard>
      }
    />
  );
}
