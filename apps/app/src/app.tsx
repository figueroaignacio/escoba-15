import type { Locale } from '@escoba15/i18n/locales';
import type { DeckStyle } from '@escoba15/ui/card';
import { useMemo, useState } from 'react';
import { DevMenu, type Layout } from './dev-menu';
import { translator } from './i18n';
import { scenarios, startFreeGame, type ScenarioName, type TableView } from './seam';
import { Start } from './start';
import { Table } from './table';

/** La app: la entrada de la partida libre (FR-GAM-10) y la mesa. */
export function App() {
  const [locale, setLocale] = useState<Locale>('es');
  const [deck, setDeck] = useState<DeckStyle>('classic');
  const [layout, setLayout] = useState<Layout>('side');
  const [view, setView] = useState<TableView | null>(null);
  const t = useMemo(() => translator(locale), [locale]);

  return (
    <div className="felt min-h-dvh font-pixel text-on-felt" lang={locale}>
      {view ? (
        <Table view={view} onChange={setView} onExit={() => setView(null)} t={t} deck={deck} layout={layout} />
      ) : (
        <Start t={t} deck={deck} onPlay={() => setView(startFreeGame())} />
      )}
      {/* eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable */}
      {import.meta.env.DEV && (
        <DevMenu
          locale={locale}
          deck={deck}
          layout={layout}
          onLocale={setLocale}
          onDeck={setDeck}
          onLayout={setLayout}
          onScenario={(name: ScenarioName) => setView(scenarios[name]!())}
          onStart={() => setView(null)}
        />
      )}
    </div>
  );
}
