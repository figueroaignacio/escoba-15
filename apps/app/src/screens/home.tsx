// El inicio: la corrida en curso, los modos, el perfil y los números del jugador.
// @spec FR-RUN-13 FR-TUT-01 FR-TUT-05 FR-DLY-02 FR-GAM-10
import { dailyTwist } from '@escoba15/game/daily';
import { cardId, value } from '@escoba15/game/deck';
import { RIVALS } from '@escoba15/game/run';
import { CHARMS } from '@escoba15/game/score';
import { SoundToggle, PillLink } from '../components/parts';
import { Card } from '@escoba15/ui/card';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { Link, useNavigate } from 'react-router';
import { cardLabel, type Translate } from '../i18n';
import type { Account } from '../lib/account';
import { useProgress } from '../lib/progress';
import { abandonRun, useCurrentRun } from '../lib/run-store';
import { Confirm } from '../components/confirm';
import { useState } from 'react';
import { formatNumber } from '../lib/format';
import { baDate } from '../lib/time';

function MenuLink({ to, title, sub, badge }: { to: string; title: string; sub: string; badge?: string }) {
  return (
    <Link to={to} className="flex min-h-11 items-center justify-between gap-3 bg-card px-4 py-3 text-ink no-underline shadow-[0_-4px_0_0_#1414141f,0_4px_0_0_#1414141f,-4px_0_0_0_#1414141f,4px_0_0_0_#1414141f,0_8px_0_0_#14141414] hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white">
      <span className="flex flex-col gap-1">
        <span className="text-xl font-bold">{title}</span>
        <span className="text-sm text-muted">{sub}</span>
      </span>
      {badge && <span className="flex-none bg-mult-deep px-2.5 py-1.5 font-label text-xs text-white">{badge}</span>}
    </Link>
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

  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-6 px-4 py-6 md:px-12 md:py-9">
      <header className="flex items-center justify-between gap-3">
        <h1 className="pixel-title m-0 text-3xl font-bold">
          ESCOBA<span className="text-gold"> 15</span>
        </h1>
        {account.profile ? (
          <Link to="/ajustes" className="flex min-h-11 items-center gap-3 bg-island py-2 pr-4 pl-2 text-ink no-underline pixel-island">
            <span className="grid size-9 place-items-center bg-mult-deep text-[15px] font-bold text-white" aria-hidden="true">
              {account.profile.nickname.slice(0, 2).toUpperCase()}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-medium">{account.profile.nickname}</span>
              <span className="font-label text-xs text-muted">{t('home.level', { level: st.level })}</span>
            </span>
          </Link>
        ) : (
          <span className="flex items-center gap-3">
            <SoundToggle t={t} />
            <PillLink to="/entrar" tone="quiet">{t('home.signIn')}</PillLink>
          </span>
        )}
      </header>

      {offer && (
        <Island role="dialog" aria-labelledby="offer-title" className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <h2 id="offer-title" className="m-0 text-2xl font-bold">{t('tutorial.offerTitle')}</h2>
            <p className="m-0 text-base text-muted">{t('tutorial.offerLead')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PillLink to="/tutorial" tone="gold" onClick={dismiss}>{t('tutorial.learn')}</PillLink>
            <Pill tone="quiet" onClick={dismiss}>{t('tutorial.skip')}</Pill>
          </div>
        </Island>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Island className="flex flex-col gap-5 self-start p-6 md:p-7">
          {run && run.status === 'in_progress' ? (
            <>
              <div className="flex flex-col gap-1.5">
                <p className="m-0 font-label text-xs text-muted">{t('home.runInProgress')}</p>
                <h2 className="m-0 text-[clamp(28px,5vw,40px)] leading-tight font-bold">{run.phase === 'fair' ? t('home.atFair') : t('home.youreIn', { barrio: RIVALS[run.round - 1]!.neighborhood })}</h2>
                <p className="m-0 text-[17px] text-[#3d3a30]">
                  {run.phase === 'fair' ? t('home.atFairLine', { rival: RIVALS[run.round - 1]!.name, next: RIVALS[run.round]!.name, money: run.money }) : t('home.runLine', {
                    n: run.round,
                    rival: RIVALS[run.round - 1]!.name,
                    points: Math.max(0, run.rounds[run.round - 1]!.target - run.rounds[run.round - 1]!.score),
                    cards: run.game?.stock.length ?? 30,
                  })}
                </p>
              </div>
              {run.game && run.phase === 'playing' && (
                <Well className="flex flex-wrap items-center gap-5 p-4">
                  <div className="flex gap-2.5">
                    {run.game.hands.player.map((c) => (
                      <Card key={cardId(c)} {...c} deck={run.deck as never} unit={2} label={cardLabel(t, c.suit, c.rank, value(c))} />
                    ))}
                  </div>
                  <div className="flex min-w-40 flex-1 flex-col gap-2">
                    <div className="flex justify-between text-[15px]">
                      <span>{t('home.roundScore')}</span>
                      <span className="font-bold">{run.rounds[run.round - 1]!.score} / {run.rounds[run.round - 1]!.target}</span>
                    </div>
                    <div className="h-4 bg-well-deep pixel-well">
                      <div className="h-full bg-[repeating-linear-gradient(90deg,#f2c14e_0_12px,#d9a62e_12px_16px)]" style={{ width: `${Math.min(100, (run.rounds[run.round - 1]!.score / run.rounds[run.round - 1]!.target) * 100)}%` }} />
                    </div>
                  </div>
                </Well>
              )}
              <div className="flex flex-col gap-2.5">
                <p className="m-0 font-label text-xs text-muted">{t('home.yourCharms', { n: run.charms.length })}</p>
                <div className="flex flex-wrap gap-2.5">
                  {run.charms.map((c) => (
                    <span key={c.slug} className="bg-ink px-3 py-2 font-label text-xs text-island">{t(`charm.${c.slug}.name`)}</span>
                  ))}
                  {Array.from({ length: 4 - run.charms.length }, (_, i) => (
                    <span key={i} className="bg-well px-3 py-2 font-label text-xs text-muted">{t('home.free')}</span>
                  ))}
                </div>
              </div>
              <div className="mt-auto flex flex-wrap gap-3.5">
                <PillLink to="/corrida" className="px-9">{t('home.continue')}</PillLink>
                <Pill tone="quiet" onClick={() => setAbandoning(true)}>{t('home.abandon')}</Pill>
                {abandoning && (
                  <Confirm t={t} title={t('run.abandonTitle')} body={t('run.abandonBody')} confirm={t('home.abandon')} onCancel={() => setAbandoning(false)} onConfirm={() => { update((p) => abandonRun(p)); setAbandoning(false); }} />
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <p className="m-0 font-label text-xs text-muted">{t('home.noRun')}</p>
                <h2 className="m-0 text-[clamp(28px,5vw,40px)] leading-tight font-bold">{t('home.startTitle')}</h2>
                <p className="m-0 text-[17px] text-[#3d3a30]">{t('home.startLead')}</p>
              </div>
              <div className="mt-auto flex flex-wrap gap-3.5">
                <PillLink to="/nueva-corrida" tone="gold" className="px-9">{t('home.newRun')}</PillLink>
                <Pill tone="quiet" onClick={() => go('/libre')}>{t('start.play')}</Pill>
              </div>
            </>
          )}
        </Island>

        <Island className="flex flex-col gap-3.5 p-6">
          <p className="m-0 font-label text-xs text-muted">{t('home.menu')}</p>
          <nav className="flex flex-col gap-3.5" aria-label={t('home.menu')}>
            <MenuLink to="/nueva-corrida" title={t('home.newRun')} sub={t('home.newRunSub')} />
            <MenuLink to="/desafio" title={t('daily.title')} sub={t('daily.today', { rule: t(`twist.${twist}`) })} badge={progress.daily?.date === today ? undefined : t('home.new')} />
            <MenuLink to="/libre" title={t('start.play')} sub={t('start.rival', { rival: 'Tano Ricci', neighborhood: 'Boedo' })} />
            <MenuLink to="/dos" title={t('versus.title')} sub={t('versus.sub')} />
            <MenuLink to="/tutorial" title={t('tutorial.learn')} sub={progress.tutorialDone ? t('tutorial.again') : t('tutorial.offerLead')} />
            <MenuLink to="/barajas" title={t('decks.title')} sub={t('decks.unlocked', { n: progress.decks.length })} />
            <MenuLink to="/cabalas" title={t('charms.title')} sub={t('charms.found', { n: progress.charmsSeen.length, total: CHARMS.length })} />
            <MenuLink to="/ranking" title={t('ranking.title')} sub={t('ranking.sub')} />
            <MenuLink to="/ajustes" title={t('settings.title')} sub={t('settings.sub')} />
          </nav>
        </Island>
      </div>

      <dl className="m-0 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {[
          ['home.runsWon', st.runsWon, ''],
          ['home.bestRun', formatNumber(st.bestRun, progress.settings.locale), ''],
          ['home.escobas', st.escobas, 'text-[#b07a10]'],
          ['home.streak', st.streak, 'text-[#c8362e]'],
        ].map(([k, v, c]) => (
          <div key={k} className="flex items-baseline justify-between bg-island px-4 py-3.5 text-ink pixel-island">
            <dt className="font-label text-xs text-muted">{t(String(k))}</dt>
            <dd className={`m-0 text-[28px] font-bold ${c}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
