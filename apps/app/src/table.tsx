// La mesa: el PRD de game en pantalla, con cada estado del inventario.
// @spec FR-GAM-01 FR-GAM-02 FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-06 FR-GAM-07 FR-GAM-09 FR-GAM-10 NFR-GAM-03

import { Banner } from '@escoba15/ui/banner';
import { Card, type CardMark, type DeckStyle } from '@escoba15/ui/card';
import { Island, Well } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { SumBar } from '@escoba15/ui/sum-bar';
import { useEffect, useState } from 'react';
import type { Layout } from './dev-menu';
import { cardLabel, type Translate } from './i18n';
import { capture, cardValue, drop, parts, pickHand, pickTable, release, scenarios, sum, type CardView, type TableView } from './seam';

interface Props {
  view: TableView;
  onChange: (v: TableView) => void;
  onExit: () => void;
  t: Translate;
  deck: DeckStyle;
  layout: Layout;
}

function statusText(v: TableView, t: Translate): string {
  const p = parts(v).join(' + ');
  switch (v.status) {
    case 'pick': return t('status.pick');
    case 'adding': return t('status.adding', { parts: p, sum: sum(v) });
    case 'fifteen': return t('status.fifteen', { parts: p });
    case 'over': return t('status.over', { parts: p, sum: sum(v) });
    case 'nothing': return t('status.nothing');
    case 'rival': return t('status.rival', { rival: v.rival.name });
    case 'end': return t('status.end');
    case 'loading': return t('status.loading');
    case 'sweep': return '';
    case 'error': return t('status.error');
  }
}

/** La unidad del pixel de la mano: 3 en pantallas anchas, 2 por debajo de 480 px (NFR-GAM-03). */
function useHandUnit(): number {
  const query = '(max-width: 479px)';
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow ? 2 : 3;
}

export function Table({ view: v, onChange, onExit, t, deck, layout }: Props) {
  const handUnit = useHandUnit();
  const busy = v.status === 'rival' || v.status === 'loading' || v.status === 'error' || v.status === 'end';
  const label = (c: CardView) => cardLabel(t, c.suit, c.rank, cardValue(c));

  // FR-GAM-09: 1 a 3 eligen, Enter levanta, T tira, Esc suelta.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busy || e.target instanceof HTMLSelectElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= v.hand.length) onChange(pickHand(v, v.hand[n - 1]!.id));
      else if (e.key === 'Enter' && v.status === 'fifteen') onChange(capture(v));
      else if (e.key.toLowerCase() === 't' && v.picked) onChange(drop(v));
      else if (e.key === 'Escape') onChange(release(v));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [v, busy, onChange]);

  const tableMark = (c: CardView): CardMark =>
    v.rivalPlay?.takes.includes(c.id) ? 'rival' : v.chosen.includes(c.id) ? 'selected' : v.hints.includes(c.id) ? 'hint' : 'none';

  const side = layout === 'side';
  const scoreboard = (
    <Island className={side ? 'flex flex-col gap-3.5 self-start p-5 max-md:flex-row max-md:flex-wrap max-md:items-center max-md:p-3' : 'flex flex-wrap items-center gap-3 p-3'}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="m-0 font-label text-xs tracking-wide text-muted">{t('game.rival')}</p>
        <span className="text-xl leading-tight font-bold">{v.rival.name}</span>
        <span className="text-sm text-muted">{v.rival.neighborhood}</span>
      </div>
      <div className={side ? 'grid grid-cols-2 gap-2 max-md:flex-none' : 'grid flex-none grid-cols-2 gap-2'}>
        <Well className="min-w-20 px-2 py-1.5 text-center">
          <p className="m-0 font-label text-xs leading-tight text-muted">{t('game.stock')}</p>
          <span className="text-xl font-bold">{v.stock}</span>
        </Well>
        <Well className="min-w-20 px-2 py-1.5 text-center" aria-label={`${t('game.sweeps')}: ${t('game.you')} ${v.sweeps.you}, ${v.rival.name} ${v.sweeps.rival}`}>
          <p className="m-0 font-label text-xs leading-tight text-muted">{t('game.sweeps')}</p>
          <span className="text-xl font-bold">
            {v.sweeps.you} · {v.sweeps.rival}
          </span>
        </Well>
      </div>
      {side && <p className="m-0 text-[13px] leading-snug text-muted max-md:hidden">{t('game.keys')}</p>}
    </Island>
  );

  return (
    <main className={`mx-auto grid min-h-dvh max-w-6xl gap-6 p-4 md:p-7 ${side ? 'md:grid-cols-[260px_minmax(0,1fr)] md:gap-9' : ''}`}>
      <h1 className="sr-only">{t('app.title')}</h1>
      {scoreboard}
      <section className="flex min-w-0 flex-col gap-4">
        {/* La mano del rival: boca abajo, o la carta que juega (FR-GAM-07). */}
        <div role="group" className="flex min-h-16 items-center justify-center gap-2" aria-label={t('game.rivalHand', { rival: v.rival.name })}>
          {v.status === 'loading'
            ? [0, 1, 2].map((i) => <span key={i} className="h-[57px] w-[38px] animate-pulse bg-white/15" />)
            : Array.from({ length: v.rivalHand }, (_, i) =>
                v.rivalPlay && i === 0 ? (
                  <Card key={i} {...v.rivalPlay.card} deck={deck} unit={2} mark="rival" label={label(v.rivalPlay.card)} />
                ) : (
                  <Card key={i} suit="gold" rank={1} faceDown deck={deck} unit={1} label={t('card.back', { rival: v.rival.name })} />
                ),
              )}
        </div>

        {/* La mesa. */}
        <div
          role="group"
          className="relative grid min-h-[200px] place-items-center bg-[radial-gradient(ellipse_at_50%_35%,var(--color-felt-light),#0c3d25_75%)] px-3 pt-8 pb-5 shadow-[inset_0_0_0_6px_#0a3020,inset_0_0_0_10px_#f2c14e55,0_-4px_0_0_var(--color-felt-deep),0_4px_0_0_var(--color-felt-deep),-4px_0_0_0_var(--color-felt-deep),4px_0_0_0_var(--color-felt-deep)]"
          aria-label={t('game.table')}
        >
          <span className="absolute top-3 left-1/2 -translate-x-1/2 font-label text-xs tracking-[3px] text-gold" aria-hidden="true">
            {t('game.table')}
          </span>
          {v.status === 'loading' && (
            <div className="flex flex-wrap justify-center gap-3" aria-busy="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className="h-[114px] w-[76px] animate-pulse bg-white/15" />)}
            </div>
          )}
          {v.status === 'error' && (
            <Island className="flex flex-col items-center gap-3 p-5 text-center">
              <p className="m-0 text-lg">{t('status.error')}</p>
              <Pill tone="ink" onClick={() => onChange(scenarios.pick!())}>{t('action.retry')}</Pill>
            </Island>
          )}
          {v.status === 'sweep' && <Banner text={t('banner.sweep')} />}
          {v.status === 'end' && v.end && (
            <Island className="w-full max-w-md p-5">
              <h2 className="m-0 mb-3 text-2xl font-bold">{t('end.title')}</h2>
              <table className="w-full border-collapse text-base">
                <thead>
                  <tr className="text-left">
                    <th className="pb-2 font-label text-xs font-normal text-muted">
                      <span className="sr-only">{t('end.title')}</span>
                    </th>
                    <th className="pb-2 text-right font-label text-xs font-normal text-muted">{t('game.you')}</th>
                    <th className="pb-2 text-right font-label text-xs font-normal text-muted">{v.rival.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {(['cards', 'golds', 'sevens', 'sweeps'] as const).map((k) => (
                    <tr key={k} className="border-t-4 border-well">
                      <th className="py-1.5 text-left font-normal">{t(`end.${k}`)}</th>
                      <td className="py-1.5 text-right font-bold">{v.end!.you[k]}</td>
                      <td className="py-1.5 text-right">{v.end!.rival[k]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pill tone="gold" className="mt-4 w-full" onClick={onExit}>{t('end.again')}</Pill>
            </Island>
          )}
          {v.table.length > 0 && v.status !== 'loading' && v.status !== 'error' && (
            <div className="flex flex-wrap justify-center gap-3">
              {v.table.map((c) => (
                <Card key={c.id} {...c} deck={deck} unit={2} mark={tableMark(c)} label={label(c)} disabled={busy || !v.picked} onClick={() => onChange(pickTable(v, c.id))} />
              ))}
            </div>
          )}
        </div>

        {v.status !== 'end' && <SumBar total={sum(v)} text={statusText(v, t)} />}

        {/* La mano: con el punto en las que pueden levantar (FR-GAM-06). */}
        <div role="group" className="flex min-h-[140px] flex-wrap items-end justify-center gap-3.5 pt-5 sm:min-h-[200px]" aria-label={t('game.yourHand')}>
          {v.status === 'loading'
            ? [0, 1, 2].map((i) => <span key={i} className="h-[171px] w-[114px] animate-pulse bg-white/15 max-sm:h-[114px] max-sm:w-[76px]" />)
            : v.hand.map((c) => (
                <Card
                  key={c.id}
                  {...c}
                  deck={deck}
                  unit={handUnit}
                  mark={v.picked === c.id ? 'selected' : 'none'}
                  dot={!busy && v.canCapture.includes(c.id)}
                  label={label(c)}
                  disabled={busy}
                  onClick={() => onChange(pickHand(v, c.id))}
                />
              ))}
        </div>

        {v.status !== 'end' && (
          <div className="grid grid-cols-2 gap-3 pb-6 sm:flex sm:justify-center sm:gap-4">
            <Pill tone="chips" disabled={v.status !== 'fifteen'} onClick={() => onChange(capture(v))}>
              {t('game.capture')}
            </Pill>
            <Pill tone="mult" disabled={busy || !v.picked} onClick={() => onChange(drop(v))}>
              {t('game.drop')}
            </Pill>
          </div>
        )}
      </section>
    </main>
  );
}
