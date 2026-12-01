import type { Locale } from '@escoba15/i18n/locales';
import type { DeckStyle } from '@escoba15/ui/card';
import { useEffect, useMemo, useState } from 'react';
import { DevMenu } from './dev-menu';
import { translator } from './i18n';
import { advance, scenarios, startFreeGame, type ScenarioName, type TableView } from './seam';
import { Start } from './start';
import { Table } from './table';

/** Cuánto se ve la jugada del rival antes de aplicarse (FR-GAM-07). La pausa es de la app (ARCH-02). */
export const RIVAL_PAUSE_MS = 700;
/** Cuánto dura el cartel de escoba antes del turno del rival (DLT-0007). */
export const SWEEP_PAUSE_MS = 1200;

const params = new URLSearchParams(window.location.search);
/** `?seed=` fija la semilla de la partida libre: el mismo reparto para probarlo o compartirlo. */
const seed = params.get('seed') ?? undefined;
/** `?scenario=` abre una posición del PRD; solo con `pnpm dev`, para el menú y los tests de la mesa. */
// eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable
const scenario = import.meta.env.DEV ? (params.get('scenario') as ScenarioName | null) : null;

/** La app: la entrada de la partida libre (FR-GAM-10) y la mesa. */
export function App() {
  const [locale, setLocale] = useState<Locale>('es');
  const [deck, setDeck] = useState<DeckStyle>('classic');
  const [view, setView] = useState<TableView | null>(() => (scenario && scenario in scenarios ? scenarios[scenario]() : null));
  const t = useMemo(() => translator(locale), [locale]);

  // La jugada del rival se muestra y recién después se aplica; el cartel de escoba, igual.
  useEffect(() => {
    if (!view) return;
    const wait = view.status === 'rival' ? RIVAL_PAUSE_MS : view.status === 'sweep' ? SWEEP_PAUSE_MS : null;
    if (wait === null) return;
    const timer = setTimeout(() => setView((v) => v && advance(v)), wait);
    return () => clearTimeout(timer);
  }, [view]);

  return (
    <div className="felt min-h-dvh font-pixel text-on-felt" lang={locale}>
      {view ? (
        <Table view={view} onChange={setView} onExit={() => setView(null)} t={t} deck={deck} />
      ) : (
        <Start t={t} deck={deck} onPlay={() => setView(startFreeGame(seed))} />
      )}
      {/* eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable */}
      {import.meta.env.DEV && (
        <DevMenu
          locale={locale}
          deck={deck}
          onLocale={setLocale}
          onDeck={setDeck}
          onScenario={(name: ScenarioName) => setView(scenarios[name]())}
          onStart={() => setView(null)}
        />
      )}
    </div>
  );
}
