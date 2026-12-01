import { Card, type DeckStyle } from '@escoba15/ui/card';
import { Pill } from '@escoba15/ui/pill';
import type { Translate } from './i18n';
import { freeRival } from './seam';

/** La entrada: "Jugar una mano" contra el primer rival (FR-GAM-10, F4). */
export function Start({ t, deck, onPlay }: { t: Translate; deck: DeckStyle; onPlay: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-5 py-10 text-center">
      <div className="relative mb-2 h-48 w-80" aria-hidden="true">
        <span className="absolute top-6 left-0 -rotate-12">
          <Card suit="cup" rank={12} deck={deck} unit={3} label="" />
        </span>
        <span className="absolute top-0 left-24 -rotate-2">
          <Card suit="gold" rank={7} deck={deck} unit={3} label="" />
        </span>
        <span className="absolute top-5 left-48 rotate-10">
          <Card suit="sword" rank={11} deck={deck} unit={3} label="" />
        </span>
      </div>
      <h1 className="pixel-title m-0 text-[clamp(56px,14vw,96px)] leading-[0.95] font-bold">
        ESCOBA<span className="text-gold"> 15</span>
      </h1>
      <p className="m-0 max-w-md text-lg leading-snug text-on-felt-muted">{t('start.lead')}</p>
      <Pill tone="gold" className="px-10" onClick={onPlay}>
        {t('start.play')}
      </Pill>
      <p className="m-0 text-base text-on-felt-muted">{t('start.rival', { rival: freeRival.name, neighborhood: freeRival.neighborhood })}</p>
    </main>
  );
}
