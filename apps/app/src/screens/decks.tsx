// Las barajas, elegir una, la colección de cábalas, y empezar una corrida con la elegida.
// @spec FR-DCK-01 FR-DCK-02 FR-DCK-04 FR-RUN-01
import { CHARMS } from '@escoba15/game/score';
import { Card, type DeckStyle } from '@escoba15/ui/card';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useState } from 'react';
import { Screen } from '../components/parts';
import { Link, useNavigate } from 'react-router';
import type { Translate } from '../i18n';
import type { Account } from '../lib/account';
import { requestRunSeed } from '../lib/account';
import { useProgress } from '../lib/progress';
import { newSeed } from '../seam';

const DECKS: { id: DeckStyle; felt: string }[] = [
  { id: 'classic', felt: '#1a5a38' },
  { id: 'fileteado', felt: '#0b2a1d' },
  { id: 'bodegon', felt: '#3b2a1c' },
];

function DeckCards({ t, onChoose, choosing }: { t: Translate; onChoose: (d: DeckStyle) => void; choosing: DeckStyle }) {
  const { progress } = useProgress();
  return (
    <ul className="m-0 grid list-none gap-7 p-0 md:grid-cols-3">
      {DECKS.map((d) => {
        const open = progress.decks.includes(d.id);
        const on = choosing === d.id;
        return (
          <li key={d.id}>
            <Island className={`flex h-full flex-col gap-4 p-5 ${on ? 'outline-4 outline-offset-4 outline-gold' : ''}`}>
              <Well className="relative h-44 overflow-hidden" style={{ background: d.felt }}>
                <div className={`flex h-full items-center justify-center -space-x-6 ${open ? '' : 'opacity-40 grayscale'}`} aria-hidden="true">
                  {([['gold', 1], ['cup', 7], ['sword', 10], ['club', 12]] as const).map(([suit, rank], i) => (
                    <span key={suit} className="inline-block" style={{ transform: `rotate(${(i - 1.5) * 9}deg)` }}>
                      <Card suit={suit} rank={rank} deck={d.id} unit={2} label="" />
                    </span>
                  ))}
                </div>
              </Well>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="m-0 text-2xl font-bold">{t(`deck.${d.id}.name`)}</h2>
                <p className="m-0 font-label text-xs text-muted">{t(`deck.${d.id}.tag`)}</p>
              </div>
              <p className="m-0 flex-1 text-[15px] leading-snug text-[#3d3a30]">{t(`deck.${d.id}.desc`)}</p>
              {open ? (
                <Pill tone={on ? 'ink' : 'quiet'} aria-pressed={on} onClick={() => onChoose(d.id)} className="w-full">
                  {on ? t('decks.chosen') : t('decks.choose')}
                </Pill>
              ) : (
                <p className="m-0 bg-well px-4 py-3 text-center text-base" role="note">🔒 {t(`deck.${d.id}.unlock`)}</p>
              )}
            </Island>
          </li>
        );
      })}
    </ul>
  );
}

/** Elegir baraja y arrancar la corrida (run F1). Con cuenta, la semilla la da el servidor (SEC-01). */
export function NewRun({ t, account }: { t: Translate; account: Account }) {
  const go = useNavigate();
  const { progress, update } = useProgress();
  const [deck, setDeck] = useState<DeckStyle>(progress.deck);
  const [busy, setBusy] = useState(false);
  const startRun = async () => {
    setBusy(true);
    const server = account.session ? await requestRunSeed() : null;
    const seed = server ?? newSeed();
    update((p) => ({ ...p, deck, run: { seed, deck, actions: [], ranked: !!server } }));
    go('/corrida');
  };
  const inProgress = progress.run && !progress.run.counted;
  return (
    <Screen t={t} title={t('decks.pickTitle')} wide>
      <p className="m-0 -mt-2 max-w-xl text-base text-on-felt-muted">{t('decks.lead')}</p>
      <DeckCards t={t} choosing={deck} onChoose={setDeck} />
      <div className="flex flex-wrap items-center justify-end gap-5">
        <span className="text-base text-on-felt-muted">{t('decks.firstRival')}</span>
        {inProgress ? (
          <Pill tone="gold" onClick={() => go('/corrida')}>{t('home.continue')}</Pill>
        ) : (
          <Pill tone="gold" disabled={busy} onClick={startRun}>{t('decks.start')}</Pill>
        )}
      </div>
    </Screen>
  );
}

/** Barajas y colección de cábalas (decks F1, F2). */
export function Decks({ t, tab }: { t: Translate; tab: 'decks' | 'charms' }) {
  const { progress, update } = useProgress();
  return (
    <Screen t={t} title={tab === 'decks' ? t('decks.title') : t('charms.title')} wide>
      <nav className="flex gap-3" aria-label={t('decks.tabs')}>
        <Link to="/barajas" aria-current={tab === 'decks' ? 'page' : undefined} className={`min-h-11 px-4 py-2.5 font-label text-sm no-underline ${tab === 'decks' ? 'bg-island text-ink' : 'text-on-felt'}`}>{t('decks.title')}</Link>
        <Link to="/cabalas" aria-current={tab === 'charms' ? 'page' : undefined} className={`min-h-11 px-4 py-2.5 font-label text-sm no-underline ${tab === 'charms' ? 'bg-island text-ink' : 'text-on-felt'}`}>{t('charms.title')}</Link>
      </nav>
      {tab === 'decks' ? (
        <>
          <p className="m-0 max-w-xl text-base text-on-felt-muted">{t('decks.lead')}</p>
          <DeckCards t={t} choosing={progress.deck} onChoose={(d) => update((p) => ({ ...p, deck: d }))} />
        </>
      ) : (
        <>
          <p className="m-0 text-lg text-on-felt">{t('charms.found', { n: progress.charmsSeen.length, total: CHARMS.length })}</p>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-4">
            {CHARMS.map((c) => {
              const seen = progress.charmsSeen.includes(c.slug);
              return (
                <li key={c.slug}>
                  <Island className="flex h-full min-h-36 flex-col gap-2 p-4">
                    {seen ? (
                      <>
                        <h2 className="m-0 text-xl font-bold">{t(`charm.${c.slug}.name`)}</h2>
                        <p className="m-0 flex-1 text-sm leading-snug text-[#3d3a30]">{t(`charm.${c.slug}.effect`)}</p>
                        <span className="font-label text-xs text-muted">$ {c.price}</span>
                      </>
                    ) : (
                      <div className="grid flex-1 place-items-center text-4xl font-bold text-muted" aria-label={t('charms.unknown')}>?</div>
                    )}
                  </Island>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Screen>
  );
}
