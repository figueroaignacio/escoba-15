// La corrida (run): el recorrido, la mesa con fichas × multi, la feria y el resultado.
// @spec FR-RUN-02 FR-RUN-03 FR-RUN-04 FR-RUN-05 FR-RUN-06 FR-RUN-07 FR-RUN-08 FR-RUN-09 FR-RUN-10 FR-RUN-11 FR-RUN-12
import {
  RIVALS,
  runApply,
  runPreview,
  runRivalMove,
  runRivalStep,
  type RunAction,
  type RunState,
} from '@escoba15/game/run';
import { charmPrice, type CharmSlug } from '@escoba15/game/score';
import type { DeckStyle } from '@escoba15/ui/card';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useEffect, useState } from 'react';
import { Board } from '../components/board';
import { Confirm } from '../components/confirm';
import { Scoreboard, Screen, Stat } from '../components/parts';
import { useNavigate } from 'react-router';
import type { Translate } from '../i18n';
import { audio } from '../lib/audio';
import { rivalPause, useProgress } from '../lib/progress';
import { formatNumber } from '../lib/format';
import { countRun, replay } from '../lib/run-store';
import { SWEEP_PAUSE_MS } from './free-game';

const fmt = formatNumber;

export function RunScreen({ t }: { t: Translate }) {
  const go = useNavigate();
  const { progress, update } = useProgress();
  const [s, setS] = useState<RunState | null>(() => replay(progress.run));
  const [banner, setBanner] = useState(false);
  const [fired, setFired] = useState<CharmSlug[]>([]);
  const [error, setError] = useState<string | null>(null);
  const settings = progress.settings;

  useEffect(() => {
    if (!s) go('/new-run');
  }, [s, go]);

  /** Guarda las acciones, y al terminar suma estadísticas y desbloqueos una vez. */
  const persist = (next: RunState) => {
    update((p) => {
      if (!p.run) return p;
      const saved = {
        ...p,
        run: { ...p.run, actions: next.actions },
        charmsSeen: [...new Set([...p.charmsSeen, ...next.seen])],
      };
      return countRun(saved, next);
    });
  };

  const act = (action: RunAction) => {
    if (!s) return;
    const r = runApply(s, action);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError(null);
    const next = r.state;
    const cap = next.last?.capture;
    if (action.type === 'move') {
      if (cap?.side === 'player') {
        audio.play(next.last!.escoba ? 'escoba' : 'capture');
        setFired(cap.fired);
        if (next.last!.escoba && next.phase === 'playing') setBanner(true);
      } else audio.play('drop');
    }
    if (action.type === 'buy') audio.play('buy');
    if (action.type === 'play') audio.play('deal');
    if (next.phase === 'fair' && s.phase === 'playing') audio.play('win');
    if (next.phase === 'over' && next.status !== 'abandoned')
      audio.play(next.status === 'won' ? 'win' : 'lose');
    setS(next);
    persist(next);
  };

  // El rival juega después de la pausa; el cartel de escoba, antes.
  const pending = s && !banner ? runRivalMove(s) : null;
  useEffect(() => {
    if (banner) {
      const timer = setTimeout(() => setBanner(false), SWEEP_PAUSE_MS);
      return () => clearTimeout(timer);
    }
    if (!s || !pending) return;
    audio.play('rival');
    const timer = setTimeout(() => {
      const r = runRivalStep(s);
      if (!r.ok) return;
      setS(r.state);
      if (r.state.phase !== 'playing') {
        audio.play(r.state.phase === 'fair' ? 'win' : 'lose');
        persist(r.state);
      }
    }, rivalPause(settings));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- persist cambia en cada render; el turno lo marca s
  }, [s, banner, pending?.hand_card]);

  useEffect(() => {
    if (!fired.length) return;
    const timer = setTimeout(() => setFired([]), 700);
    return () => clearTimeout(timer);
  }, [fired]);

  if (!s) return null;
  const rival = RIVALS[s.round - 1]!;
  const round = s.rounds[s.round - 1]!;

  if (s.phase === 'route')
    return (
      <Route t={t} s={s} onPlay={() => act({ type: 'play' })} onAbandon={() => act({ type: 'abandon' })} />
    );
  if (s.phase === 'fair') return <Fair t={t} s={s} error={error} act={act} />;
  if (s.phase === 'over')
    return (
      <Result
        t={t}
        s={s}
        onAgain={() => {
          update((p) => ({ ...p, run: null }));
          go('/new-run');
        }}
        onHome={() => {
          update((p) => ({ ...p, run: null }));
          go('/');
        }}
      />
    );

  const last = s.last?.capture?.side === 'player' ? s.last.capture : null;
  const charmRow = (
    <div className="flex flex-col gap-2">
      <p className="m-0 font-label text-xs text-gold">{t('run.rule', { rule: t(`rule.${rival.rule}`) })}</p>
      <div className="grid grid-cols-4 gap-2.5" aria-label={t('run.charms')}>
        {Array.from({ length: 4 }, (_, i) => {
          const c = s.charms[i];
          return c ? (
            <div
              key={c.slug}
              className={`flex min-h-14 flex-col justify-center bg-ink px-2.5 py-2 text-island ${fired.includes(c.slug) ? 'motion-safe:animate-[charm-hit_0.5s]' : ''}`}
              title={t(`charm.${c.slug}.effect`)}
            >
              <span className="text-[15px] leading-tight font-bold">{t(`charm.${c.slug}.name`)}</span>
              <span className="text-xs leading-tight opacity-80 max-sm:hidden">
                {t(`charm.${c.slug}.effect`)}
              </span>
            </div>
          ) : (
            <div
              key={i}
              className="grid min-h-14 place-items-center bg-black/20 font-label text-xs text-white/40"
            >
              {t('run.freeSlot')}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <Board
        t={t}
        deck={(s.deck as DeckStyle) ?? progress.deck}
        game={s.game}
        me="player"
        other={rival.name}
        pending={pending}
        locked={banner}
        banner={banner ? t('banner.sweep') : null}
        status={banner ? '' : null}
        helps={{ dot: settings.dot, bar: settings.bar, preview: settings.preview }}
        preview={(h, tb) => runPreview(s, h, tb)}
        onMove={(m) => act({ type: 'move', move: m })}
        above={charmRow}
        aside={
          <Scoreboard
            t={t}
            game={s.game}
            title={t('run.rivalOf', { n: s.round })}
            name={rival.name}
            sub={rival.neighborhood}
          >
            <div className="flex min-w-44 flex-[1_1_200px] flex-col gap-1.5 max-md:order-last max-md:basis-full">
              <div className="flex justify-between gap-2 text-[15px]">
                <span>{t('home.roundScore')}</span>
                <span className="font-bold">
                  {fmt(round.score, settings.locale)} / {fmt(round.target, settings.locale)}
                </span>
              </div>
              <div
                className="h-3.5 bg-well-deep pixel-well"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={round.target}
                aria-valuenow={round.score}
                aria-label={t('home.roundScore')}
              >
                <div
                  className="h-full bg-gold"
                  style={{ width: `${Math.min(100, (round.score / round.target) * 100)}%` }}
                />
              </div>
            </div>
            <Well className="flex items-center gap-2.5 px-3 py-1.5">
              <div className="flex items-center gap-1.5 text-lg font-bold">
                <span className="bg-chips px-1.5 text-chips-ink">{last?.chips ?? 0}</span>
                <span className="text-mult">×</span>
                <span className="bg-mult-deep px-1.5 text-white">{last?.mult ?? 0}</span>
              </div>
              <p className="m-0 text-sm" aria-live="polite">
                {last
                  ? t('run.captured', { points: fmt(last.points, settings.locale) })
                  : ''}
              </p>
            </Well>
            <Stat label={t('run.money')} value={`$ ${s.money}`} />
            <AbandonButton t={t} onConfirm={() => act({ type: 'abandon' })} />
          </Scoreboard>
        }
      />
    </>
  );
}

function AbandonButton({ t, onConfirm }: { t: Translate; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pill tone="quiet" className="min-h-11 px-4 text-base" onClick={() => setOpen(true)}>
        {t('run.abandonShort')}
      </Pill>
      {open && (
        <Confirm
          t={t}
          title={t('run.abandonTitle')}
          body={t('run.abandonBody')}
          confirm={t('home.abandon')}
          onConfirm={onConfirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  );
}

/** El recorrido: los barrios, el próximo rival, su meta, su regla y el premio (FR-RUN-02). */
function Route({
  t,
  s,
  onPlay,
  onAbandon,
}: {
  t: Translate;
  s: RunState;
  onPlay: () => void;
  onAbandon: () => void;
}) {
  const rival = RIVALS[s.round - 1]!;
  return (
    <Screen t={t} title={t('run.route')} wide>
      <p className="m-0 -mt-3 font-label text-xs text-gold">{t('run.routeSub', { money: s.money })}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Island className="self-start p-4">
          <ol
            className="m-0 grid list-none grid-cols-2 gap-6 bg-well p-6 pixel-well sm:grid-cols-4"
            aria-label={t('run.route')}
          >
            {RIVALS.map((r) => {
              const beaten = s.rounds[r.order - 1]?.status === 'target_reached';
              const current = r.order === s.round;
              const boss = r.order === RIVALS.length;
              return (
                <li
                  key={r.order}
                  className="flex flex-col items-center gap-3 text-center"
                  aria-current={current ? 'step' : undefined}
                >
                  <span
                    className={`grid size-20 place-items-center text-3xl font-bold shadow-[0_-4px_0_0_var(--color-ink),0_4px_0_0_var(--color-ink),-4px_0_0_0_var(--color-ink),4px_0_0_0_var(--color-ink),4px_10px_0_0_#00000059] ${
                      beaten
                        ? 'bg-gold text-ink'
                        : current
                          ? 'bg-mult-deep text-white outline-8 outline-gold/50'
                          : boss
                            ? 'bg-ink text-gold'
                            : 'bg-well-deep text-muted'
                    }`}
                    aria-hidden="true"
                  >
                    {beaten ? '✓' : boss ? '♛' : r.order}
                  </span>
                  <span className={`text-[17px] font-bold ${current || beaten ? 'text-ink' : 'text-muted'}`}>
                    {r.neighborhood}
                    {boss && ` · ${t('run.boss')}`}
                  </span>
                  <span className="sr-only">{beaten ? t('run.beaten') : current ? t('run.next') : ''}</span>
                </li>
              );
            })}
          </ol>
        </Island>
        <Island className="flex flex-col gap-4 self-start p-6">
          <p className="m-0 font-label text-xs text-muted">{t('run.nextRival', { n: s.round })}</p>
          <h2 className="m-0 text-3xl leading-tight font-bold">{rival.name}</h2>
          <span className="-mt-3 text-[15px] text-muted">{rival.neighborhood}</span>
          <Well className="flex items-baseline justify-between px-4 py-3.5">
            <span className="text-[15px]">{t('run.target')}</span>
            <span className="text-3xl font-bold text-[#c8362e]">{rival.target}</span>
          </Well>
          <div className="flex flex-col gap-1.5">
            <p className="m-0 font-label text-xs text-muted">{t('run.neighborhoodRule')}</p>
            <p className="m-0 text-base leading-snug">{t(`rule.${rival.rule}`)}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="m-0 font-label text-xs text-muted">{t('run.ifYouWin')}</p>
            <p className="m-0 text-base">{t('run.prize')}</p>
          </div>
          <Pill tone="gold" data-sfx-press="off" className="w-full" onClick={onPlay}>
            {t('run.playHand')}
          </Pill>
          <AbandonInline t={t} onConfirm={onAbandon} />
        </Island>
      </div>
    </Screen>
  );
}

function AbandonInline({ t, onConfirm }: { t: Translate; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pill tone="quiet" className="w-full" onClick={() => setOpen(true)}>
        {t('home.abandon')}
      </Pill>
      {open && (
        <Confirm
          t={t}
          title={t('run.abandonTitle')}
          body={t('run.abandonBody')}
          confirm={t('home.abandon')}
          onConfirm={onConfirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </>
  );
}

/** La feria: cobro, tres puestos, vender, renovar y el próximo rival (FR-RUN-06, FR-RUN-07). */
function Fair({
  t,
  s,
  error,
  act,
}: {
  t: Translate;
  s: RunState;
  error: string | null;
  act: (a: RunAction) => void;
}) {
  const next = RIVALS[s.round]!;
  const beaten = RIVALS[s.round - 1]!;
  const p = s.payout!;
  return (
    <Screen t={t} title={t('fair.title')} back={null} wide>
      <div className="-mt-3 flex flex-wrap items-center justify-between gap-4">
        <p className="m-0 font-label text-xs text-gold">{t('fair.beat', { rival: beaten.name })}</p>
        <Island className="flex items-baseline gap-3 px-4 py-2.5">
          <span className="font-label text-xs text-muted">{t('fair.money')}</span>
          <span className="text-3xl font-bold text-gold-deep">$ {s.money}</span>
        </Island>
      </div>
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="flex flex-col gap-6">
          <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-3">
            {s.offers.map((slug, i) => {
              const price = charmPrice(slug);
              const reason =
                s.charms.length >= 4 ? t('fair.full') : s.money < price ? t('fair.noMoney') : null;
              return (
                <li key={slug}>
                  <Island className="flex h-full flex-col">
                    <div
                      className={`h-7 ${['bg-[repeating-linear-gradient(90deg,var(--color-felt-light)_0_28px,var(--color-island)_28px_56px)]', 'bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_28px,var(--color-island)_28px_56px)]', 'bg-[repeating-linear-gradient(90deg,var(--color-gold)_0_28px,var(--color-island)_28px_56px)]'][i % 3]}`}
                      aria-hidden="true"
                    />
                    <div className="flex flex-1 flex-col items-center gap-3 p-5 text-center">
                      <h2 className="m-0 text-2xl font-bold">{t(`charm.${slug}.name`)}</h2>
                      <p className="m-0 flex-1 text-[15px] leading-snug text-[#3d3a30]">
                        {t(`charm.${slug}.effect`)}
                      </p>
                      <Pill
                        className="w-full"
                        data-sfx-press="off"
                        disabled={!!reason}
                        onClick={() => act({ type: 'buy', charm: slug })}
                      >
                        {t('fair.buy', { price })}
                      </Pill>
                      {reason && <p className="m-0 text-sm text-muted">{reason}</p>}
                    </div>
                  </Island>
                </li>
              );
            })}
            {!s.offers.length && <li className="text-on-felt-muted">{t('fair.empty')}</li>}
          </ul>
          <Well className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 text-ink">
            <span className="text-base">
              {t('fair.payout', {
                total: p.total,
                base: p.base,
                esc: p.escobas,
                stock: p.stock,
                cards: p.stockCards,
              })}
              {p.charms ? t('fair.payoutCharms', { n: p.charms }) : ''}
            </span>
            <Pill tone="quiet" disabled={s.money < 2} onClick={() => act({ type: 'renew' })}>
              {t('fair.renew')}
            </Pill>
          </Well>
          {error && (
            <p role="alert" className="m-0 text-mult">
              {t(`error.${error}`)}
            </p>
          )}
        </div>
        <Island className="flex flex-col gap-3 self-start p-6">
          <p className="m-0 font-label text-xs text-muted">{t('home.yourCharms', { n: s.charms.length })}</p>
          {s.charms.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => act({ type: 'sell', charm: c.slug })}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-2 border-0 bg-ink px-3.5 py-3 text-left font-pixel text-base font-bold text-island focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold"
              aria-label={t('fair.sellAria', {
                name: t(`charm.${c.slug}.name`),
                price: Math.floor(c.paid / 2),
              })}
            >
              <span>{t(`charm.${c.slug}.name`)}</span>
              <span className="font-label text-xs font-normal opacity-80">
                {t('fair.sell', { price: Math.floor(c.paid / 2) })}
              </span>
            </button>
          ))}
          {Array.from({ length: 4 - s.charms.length }, (_, i) => (
            <div
              key={i}
              className="px-3.5 py-3 text-base text-muted outline-4 -outline-offset-4 outline-well-deep outline-dashed"
            >
              {t('fair.freeSlot')}
            </div>
          ))}
          <p className="m-0 mt-2 text-sm leading-snug text-muted">{t('fair.sellHint')}</p>
          <Well className="flex flex-col gap-1 p-3.5">
            <p className="m-0 font-label text-xs text-muted">{t('run.nextRivalShort')}</p>
            <span className="text-xl font-bold">
              {next.name} · {next.neighborhood}
            </span>
            <span className="text-sm text-muted">{t('run.targetN', { n: next.target })}</span>
          </Well>
          <Pill tone="gold" className="w-full" onClick={() => act({ type: 'next' })}>
            {t('fair.face', { rival: next.name })}
          </Pill>
        </Island>
      </div>
    </Screen>
  );
}

/** El consejo al perder: el primero que aplica (hoja de CHG-002, 8). */
function tip(t: Translate, s: RunState): string {
  if (s.servedDrops > 0) return t('result.tipServed', { n: s.servedDrops });
  if (s.purchases === 0 && s.round > 1) return t('result.tipCharms');
  return t('result.tipEscobas');
}

/** El resultado: ganaste o te barrieron (FR-RUN-08, FR-RUN-09, FR-RUN-12). */
function Result({
  t,
  s,
  onAgain,
  onHome,
}: {
  t: Translate;
  s: RunState;
  onAgain: () => void;
  onHome: () => void;
}) {
  const { progress } = useProgress();
  const wins = progress.stats.runsWon;
  const unlocked: DeckStyle[] =
    s.status === 'won' ? (wins === 1 ? ['fileteado'] : wins === 3 ? ['bodegon'] : []) : [];
  const locale = progress.settings.locale;
  const rival = RIVALS[s.round - 1]!;
  const round = s.rounds[s.round - 1]!;
  const won = s.status === 'won';
  const [shared, setShared] = useState(false);
  const share = async () => {
    const text = won
      ? t('result.shareWon', {
          barrio: rival.neighborhood,
          points: fmt(s.totalScore, locale),
          escobas: s.escobas,
        })
      : t('result.shareLost', {
          barrio: rival.neighborhood,
          points: fmt(s.totalScore, locale),
          escobas: s.escobas,
        });
    try {
      if (navigator.share) await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      setShared(true);
    } catch {
      /* el jugador canceló */
    }
  };
  const earned = s.rounds.reduce((a, r) => a + (r.status === 'target_reached' ? 1 : 0), 0);
  return (
    <Screen
      t={t}
      title={s.status === 'abandoned' ? t('result.abandoned') : won ? t('result.won') : t('result.lost')}
      back={null}
    >
      <Island className="flex flex-col gap-5 p-6 md:p-8">
        <p className="m-0 text-lg">
          {s.status === 'abandoned'
            ? t('result.abandonedLead')
            : won
              ? t('result.wonLead', { rival: rival.name, barrio: rival.neighborhood })
              : t('result.lostLead', {
                  rival: rival.name,
                  barrio: rival.neighborhood,
                  points: fmt(round.score, locale),
                  target: fmt(round.target, locale),
                })}
        </p>
        {!won && s.status === 'lost' && (
          <Well className="flex flex-col gap-1.5 p-4">
            <p className="m-0 font-label text-xs text-muted">{t('result.missing')}</p>
            <span className="text-3xl font-bold text-[#c8362e]">
              {t('result.missingN', { n: fmt(round.target - round.score, locale) })}
            </span>
            <p className="m-0 mt-2 font-label text-xs text-muted">{t('result.tipTitle')}</p>
            <p className="m-0 text-base">{tip(t, s)}</p>
          </Well>
        )}
        <dl className="m-0 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(won
            ? [
                ['result.total', fmt(s.totalScore, locale)],
                ['end.sweeps', s.escobas],
                ['result.best', fmt(s.bestCapture, locale)],
                ['run.money', `$ ${s.money}`],
              ]
            : [
                ['result.reached', t('result.rivalN', { n: s.round })],
                ['end.sweeps', s.escobas],
                ['result.total', fmt(s.totalScore, locale)],
                ['result.roundsWon', earned],
              ]
          ).map(([k, v]) => (
            <Well key={String(k)} className="flex flex-col gap-1 p-3">
              <dt className="font-label text-xs text-muted">{t(String(k))}</dt>
              <dd className="m-0 text-2xl font-bold">{v}</dd>
            </Well>
          ))}
        </dl>
        {unlocked.map((d) => (
          <p key={d} className="m-0 bg-gold px-4 py-3 text-lg font-bold text-ink" role="status">
            {t('decks.unlockedNow', { deck: t(`deck.${d}.name`) })}
          </p>
        ))}
        <div className="flex flex-wrap gap-3.5">
          <Pill tone="gold" onClick={onAgain}>
            {won ? t('result.playAgain') : t('result.tryAgain')}
          </Pill>
          {s.status !== 'abandoned' && (
            <Pill tone="quiet" onClick={share}>
              {shared ? t('result.shared') : t('result.share')}
            </Pill>
          )}
          <Pill tone="ink" onClick={onHome}>
            {t('result.home')}
          </Pill>
        </div>
      </Island>
    </Screen>
  );
}
