// La app: el progreso, la cuenta, el sonido y la pantalla de cada ruta (ADR-10).
import { useEffect, useMemo, useState } from 'react';
import { DevMenu } from './dev-menu';
import { translator } from './i18n';
import { useAccount } from './lib/account';
import { audio } from './lib/audio';
import { ProgressProvider, useProgress } from './lib/progress';
import { go, useRoute } from './lib/route';
import { scenarios, startFreeGame, type FreeView, type ScenarioName } from './seam';
import { Daily } from './screens/daily';
import { Decks, NewRun } from './screens/decks';
import { FreeGame } from './screens/free-game';
import { Home } from './screens/home';
import { Login } from './screens/login';
import { Ranking } from './screens/ranking';
import { RunScreen } from './screens/run';
import { Settings } from './screens/settings';
import { Tutorial } from './screens/tutorial';
import { JoinByCode, MatchOnline, VersusLocal, VersusMenu } from './screens/versus';

const params = new URLSearchParams(window.location.search);
/** `?seed=` fija la semilla de la partida libre: el mismo reparto para probarlo o compartirlo. */
const seed = params.get('seed') ?? undefined;
/** `?scenario=` abre una posición del PRD; solo con `pnpm dev`, para el menú y los tests de la mesa. */
// eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable
const scenario = import.meta.env.DEV ? (params.get('scenario') as ScenarioName | null) : null;
/** El link del mail venció: lo dice la pantalla de entrar (FR-ACC-01.AC2). */
if (params.get('error_code') || window.location.hash.includes('error_code=')) window.location.hash = '#/entrar';

function Shell() {
  const { progress } = useProgress();
  const s = progress.settings;
  const t = useMemo(() => translator(s.locale), [s.locale]);
  const account = useAccount();
  const route = useRoute();
  const [dev, setDev] = useState<{ view: FreeView; n: number } | null>(() => (scenario && scenario in scenarios ? { view: scenarios[scenario](), n: 0 } : null));
  // Cada visita a #/libre reparte un juego nuevo.
  const free = useMemo(() => (route.name === 'free' ? startFreeGame(seed) : null), [route]);

  useEffect(() => audio.configure({ music: s.music, sfx: s.sfx, muted: s.muted }), [s.music, s.sfx, s.muted]);
  useEffect(() => {
    document.documentElement.lang = s.locale;
    document.documentElement.classList.toggle('less-motion', s.lessMotion);
    document.title = t('app.title');
  }, [s.locale, s.lessMotion, t]);

  let screen;
  if (dev) screen = <FreeGame key={`dev-${dev.n}`} t={t} initial={dev.view} seed={seed} onExit={() => { setDev(null); go('#/'); }} />;
  else {
    switch (route.name) {
      case 'free': screen = free && <FreeGame key={free.game?.seed ?? 'error'} t={t} initial={free} seed={seed} onExit={() => go('#/')} />; break;
      case 'tutorial': screen = <Tutorial t={t} />; break;
      case 'new-run': screen = <NewRun t={t} account={account} />; break;
      case 'run': screen = <RunScreen t={t} />; break;
      case 'daily': screen = <Daily t={t} account={account} />; break;
      case 'decks': screen = <Decks t={t} tab={route.tab} />; break;
      case 'settings': screen = <Settings t={t} account={account} />; break;
      case 'login': screen = <Login t={t} account={account} />; break;
      case 'ranking': screen = <Ranking t={t} account={account} />; break;
      case 'versus': screen = <VersusMenu t={t} account={account} />; break;
      case 'versus-local': screen = <VersusLocal t={t} />; break;
      case 'match': screen = <MatchOnline t={t} id={route.id} account={account} />; break;
      case 'join': screen = <JoinByCode t={t} code={route.code} account={account} />; break;
      default: screen = account.session && account.ready && !account.profile ? <Login t={t} account={account} /> : <Home t={t} account={account} />;
    }
  }

  return (
    <div className="felt min-h-dvh font-pixel text-on-felt" lang={s.locale}>
      {screen}
      <SoundButton t={t} />
      {s.crt && <div className="pointer-events-none fixed inset-0 z-40 bg-[repeating-linear-gradient(0deg,transparent_0_3px,#0000001a_3px_4px),radial-gradient(ellipse_at_center,transparent_60%,#00000066_100%)]" aria-hidden="true" />}
      {/* eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable */}
      {import.meta.env.DEV && <DevMenu onScenario={(name) => setDev((d) => ({ view: scenarios[name](), n: (d?.n ?? 0) + 1 }))} onStart={() => { setDev(null); go('#/'); }} />}
    </div>
  );
}

/** Silenciar en una acción, desde cualquier pantalla (FR-SET-05). */
function SoundButton({ t }: { t: ReturnType<typeof translator> }) {
  const { progress, update } = useProgress();
  const muted = progress.settings.muted;
  return (
    <button
      type="button"
      aria-pressed={muted}
      onClick={() => update((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))}
      className="fixed top-3 right-3 z-50 grid min-h-11 min-w-11 cursor-pointer place-items-center border-0 bg-island px-3 font-label text-xs text-ink pixel-island focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white max-md:top-auto max-md:right-auto max-md:bottom-3 max-md:left-3"
    >
      {muted ? t('sound.off') : t('sound.on')}
    </button>
  );
}

/** La app: la entrada, los modos y la mesa. */
export function App() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  );
}
