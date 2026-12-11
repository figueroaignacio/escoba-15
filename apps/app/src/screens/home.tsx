// El inicio (alternativa A · la mesa primero): una sola acción principal, los modos para jugar ya,
// lo demás en una fila, y los números del jugador. En el celular, la acción principal queda abajo.
// @spec FR-RUN-13 FR-TUT-01 FR-TUT-05 FR-DLY-02 FR-GAM-10
import logo from '@escoba15/brand/logo/primary.svg';
import { dailyTwist } from '@escoba15/game/daily';
import { cardId, value } from '@escoba15/game/deck';
import { RIVALS, type RunState } from '@escoba15/game/run';
import { CHARMS } from '@escoba15/game/score';
import { Card } from '@escoba15/ui/card';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { Confirm } from '../components/confirm';
import { MusicToggle, PillLink } from '../components/parts';
import { cardLabel, type Translate } from '../i18n';
import type { Account } from '../lib/account';
import { formatNumber } from '../lib/format';
import { useProgress } from '../lib/progress';
import { abandonRun, useCurrentRun } from '../lib/run-store';
import { baDate } from '../lib/time';

/** Un modo para jugar ya: título, qué es y un dato. */
function Tile({ to, title, sub, hint, badge }: { to: string; title: string; sub: string; hint: string; badge?: string }) {
  return (
    <Link
      to={to}
      data-sfx="tile"
      className="flex min-h-11 flex-col gap-2 bg-card p-4 text-ink no-underline transition-[translate] duration-60 ease-[steps(2)] motion-ok:hover:-translate-y-1 motion-ok:active:translate-y-0 shadow-[0_-4px_0_0_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_4px_0_0_color-mix(in_srgb,var(--color-ink)_12%,transparent),-4px_0_0_0_color-mix(in_srgb,var(--color-ink)_12%,transparent),4px_0_0_0_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_8px_0_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white md:p-5"
    >
      <span className="flex items-center justify-between gap-3">
        <span className="text-xl font-bold md:text-[22px]">{title}</span>
        {badge && <span className="flex-none bg-ink px-2 py-1.5 font-label text-xs text-island">{badge}</span>}
      </span>
      <span className="text-[15px] text-[#3d3a30]">{sub}</span>
      <span className="font-label text-xs text-muted max-md:hidden">{hint}</span>
    </Link>
  );
}

/** La acción principal: en el celular, una barra fija abajo, al alcance del pulgar. */
function Primary({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3.5 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:grid max-md:grid-cols-2 max-md:bg-felt-deep max-md:px-4 max-md:pt-3 max-md:pb-5 max-md:shadow-[0_-4px_0_0_#00000066]">
      {children}
    </div>
  );
}

function RunCard({ t, run, onAbandon }: { t: Translate; run: RunState; onAbandon: () => void }) {
  const round = run.rounds[run.round - 1]!;
  const rival = RIVALS[run.round - 1]!;
  const atFair = run.phase === 'fair';
  return (
    <Island className="grid items-center gap-6 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-7 md:p-7">
      <div className="flex flex-col gap-3.5">
        <p className="m-0 font-label text-xs text-muted">{t('home.runInProgress')} · {t('run.rivalOf', { n: run.round })}</p>
        <h2 className="m-0 text-[clamp(28px,5vw,44px)] leading-[1.02] font-bold">{atFair ? t('home.atFair') : t('home.youreIn', { barrio: rival.neighborhood })}</h2>
        <p className="m-0 text-[17px] text-[#3d3a30]">
          {atFair
            ? t('home.atFairLine', { rival: rival.name, next: RIVALS[run.round]!.name, money: run.money })
            : t('home.runLine', { n: run.round, rival: rival.name, points: Math.max(0, round.target - round.score), cards: run.game?.stock.length ?? 30 })}
        </p>
        {!atFair && (
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[15px]">
              <span>{t('home.roundScore')}</span>
              <span className="font-bold">
                {round.score} / {round.target}
              </span>
            </div>
            <div className="h-4 bg-well-deep pixel-well" role="progressbar" aria-valuemin={0} aria-valuemax={round.target} aria-valuenow={round.score} aria-label={t('home.roundScore')}>
              <div className="h-full bg-[repeating-linear-gradient(90deg,#f2c14e_0_12px,#d9a62e_12px_16px)]" style={{ width: `${Math.min(100, (round.score / round.target) * 100)}%` }} />
            </div>
          </div>
        )}
        <Primary>
          <PillLink to="/run" tone="gold" className="md:min-h-15 md:px-10 md:text-[22px]">
            {t('home.continue')}
          </PillLink>
          <Pill tone="quiet" onClick={onAbandon}>
            {t('home.abandon')}
          </Pill>
        </Primary>
      </div>
      <Well className="flex flex-col items-center gap-4 p-5">
        {run.game && run.phase === 'playing' && (
          <>
            <p className="m-0 self-start font-label text-xs text-muted">{t('game.yourHand')}</p>
            <div className="flex gap-2.5">
              {run.game.hands.player.map((c) => (
                <Card key={cardId(c)} {...c} deck={run.deck as never} unit={2} label={cardLabel(t, c.suit, c.rank, value(c))} />
              ))}
            </div>
          </>
        )}
        <div className="flex flex-col items-center gap-2">
          <p className="m-0 font-label text-xs text-muted">{t('home.yourCharms', { n: run.charms.length })}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {run.charms.map((c) => (
              <span key={c.slug} className="bg-ink px-2.5 py-2 font-label text-xs text-island">
                {t(`charm.${c.slug}.name`)}
              </span>
            ))}
            {Array.from({ length: 4 - run.charms.length }, (_, i) => (
              <span key={i} className="bg-island px-2.5 py-2 font-label text-xs text-muted">
                {t('home.free')}
              </span>
            ))}
          </div>
        </div>
      </Well>
    </Island>
  );
}

export function Home({ t, account }: { t: Translate; account: Account }) {
  const go = useNavigate();
  const { progress, update } = useProgress();
  const run = useCurrentRun();
  const today = baDate();
  const twist = dailyTwist(today);
  const st = progress.stats;
  const offer = !progress.tutorialOffered && !progress.tutorialDone;
  const dismiss = () => update((p) => ({ ...p, tutorialOffered: true }));
  const [abandoning, setAbandoning] = useState(false);
  const inRun = run && run.status === 'in_progress';
  const more: [string, string][] = [
    ['/new-run', t('home.newRun')],
    ['/tutorial', t('tutorial.learn')],
    ['/decks', t('decks.title')],
    ['/charms', t('home.charmsCount', { n: progress.charmsSeen.length, total: CHARMS.length })],
    ['/ranking', t('ranking.title')],
    ['/settings', t('settings.title')],
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-6 px-4 pt-5 pb-32 md:gap-7 md:px-8 md:py-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="m-0">
          <img src={logo} alt="Escoba 15" width={236} height={52} className="block h-[39px] w-auto [image-rendering:pixelated] md:h-[52px]" />
        </h1>
        <span className="flex items-center gap-3">
          <MusicToggle t={t} className="max-sm:hidden" />
          {account.profile ? (
            <Link to="/settings" className="flex min-h-11 items-center gap-3 bg-island py-1.5 pr-4 pl-1.5 text-ink no-underline pixel-island">
              <span className="grid size-9 place-items-center bg-ink text-[15px] font-bold text-island" aria-hidden="true">
                {account.profile.nickname.slice(0, 2).toUpperCase()}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-medium">{account.profile.nickname}</span>
                <span className="font-label text-xs text-muted">{t('home.level', { level: st.level })}</span>
              </span>
            </Link>
          ) : (
            <PillLink to="/sign-in" tone="quiet">
              {t('home.signIn')}
            </PillLink>
          )}
        </span>
      </header>

      {offer && (
        <Island role="dialog" aria-labelledby="offer-title" className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="offer-title" className="m-0 text-2xl font-bold">
              {t('tutorial.offerTitle')}
            </h2>
            <p className="m-0 text-base text-muted">{t('tutorial.offerLead')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PillLink to="/tutorial" tone="ink" onClick={dismiss}>
              {t('tutorial.learn')}
            </PillLink>
            <Pill tone="quiet" onClick={dismiss}>
              {t('tutorial.skip')}
            </Pill>
          </div>
        </Island>
      )}

      {inRun ? (
        <RunCard t={t} run={run} onAbandon={() => setAbandoning(true)} />
      ) : (
        <Island className="flex flex-col gap-3.5 p-5 md:p-7">
          <p className="m-0 font-label text-xs text-muted">{t('home.noRun')}</p>
          <h2 className="m-0 text-[clamp(28px,5vw,44px)] leading-[1.02] font-bold">{t('home.startTitle')}</h2>
          <p className="m-0 max-w-2xl text-[17px] text-[#3d3a30]">{t('home.startLead')}</p>
          <Primary>
            <PillLink to="/new-run" tone="gold" className="md:min-h-15 md:px-10 md:text-[22px]">
              {t('home.newRun')}
            </PillLink>
            <Pill tone="quiet" onClick={() => go('/play')}>
              {t('start.play')}
            </Pill>
          </Primary>
        </Island>
      )}
      {abandoning && (
        <Confirm
          t={t}
          title={t('run.abandonTitle')}
          body={t('run.abandonBody')}
          confirm={t('home.abandon')}
          onCancel={() => setAbandoning(false)}
          onConfirm={() => {
            update((p) => abandonRun(p));
            setAbandoning(false);
          }}
        />
      )}

      <section aria-labelledby="play-now" className="flex flex-col gap-3.5">
        <h2 id="play-now" className="m-0 font-label text-[13px] font-normal text-gold">
          {t('home.playNow')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <Tile to="/daily" title={t('daily.title')} sub={t('daily.today', { rule: t(`twist.${twist}`) })} hint={t('home.dailyHint')} badge={progress.daily?.date === today ? undefined : t('home.new')} />
          <Tile to="/play" title={t('home.freeTitle')} sub={t('start.rival', { rival: 'Tano Ricci', neighborhood: 'Boedo' })} hint={t('home.freeHint')} />
          <Tile to="/versus" title={t('versus.title')} sub={t('versus.sub')} hint={t('home.versusHint')} />
        </div>
      </section>

      <nav aria-label={t('home.more')} className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
        {more.map(([to, label]) => (
          <PillLink key={to} to={to} tone="quiet" className="text-base">
            {label}
          </PillLink>
        ))}
      </nav>

      <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-on-felt-muted">
        {[
          ['home.runsWon', st.runsWon],
          ['home.bestRun', formatNumber(st.bestRun, progress.settings.locale)],
          ['home.escobas', st.escobas],
          ['home.streak', st.streak],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-2">
            <dt className="font-label text-xs">{t(String(k))}</dt>
            <dd className="m-0 text-lg font-bold text-on-felt">{v}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
