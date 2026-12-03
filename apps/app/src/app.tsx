// La app: el progreso, la cuenta, el sonido y una ruta de React Router por pantalla (ADR-11).
import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
import { DevMenu } from './dev-menu';
import { translator, type Translate } from './i18n';
import { useAccount, type Account } from './lib/account';
import { audio } from './lib/audio';
import { ProgressProvider, useProgress } from './lib/progress';
import { installUiSound } from './lib/ui-sound';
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
if (params.get('error_code') || window.location.hash.includes('error_code=')) {
  sessionStorage.setItem('escoba15:linkExpired', '1');
  window.history.replaceState(null, '', '/sign-in');
}

/** La partida libre: cada visita a /play reparte un juego nuevo (FR-GAM-10). */
function FreeRoute({ t }: { t: Translate }) {
  const location = useLocation();
  const go = useNavigate();
  const initial = useMemo(() => startFreeGame(seed), [location.key]); // eslint-disable-line react-hooks/exhaustive-deps -- un juego por visita
  return <FreeGame key={location.key} t={t} initial={initial} seed={seed} onExit={() => go('/')} />;
}

function MatchRoute({ t, account }: { t: Translate; account: Account }) {
  const { id = '' } = useParams();
  return <MatchOnline key={id} t={t} id={id} account={account} />;
}

function JoinRoute({ t, account }: { t: Translate; account: Account }) {
  const { code = '' } = useParams();
  return <JoinByCode t={t} code={code.toUpperCase()} account={account} />;
}

function Shell() {
  const { progress } = useProgress();
  const s = progress.settings;
  const t = useMemo(() => translator(s.locale), [s.locale]);
  const account = useAccount();
  const { pathname } = useLocation();
  const go = useNavigate();
  const [dev, setDev] = useState<{ view: FreeView; n: number } | null>(() => (scenario && scenario in scenarios ? { view: scenarios[scenario](), n: 0 } : null));

  useEffect(() => {
    audio.configure({ music: s.music, sfx: s.sfx, muted: s.muted });
  }, [s.music, s.sfx, s.muted]);
  // Lo que se toca suena al pasar el mouse y al apretar (ui-sound.ts).
  useEffect(() => installUiSound(), []);
  useEffect(() => {
    document.documentElement.lang = s.locale;
    document.documentElement.classList.toggle('less-motion', s.lessMotion);
    document.title = t('app.title');
  }, [s.locale, s.lessMotion, t]);
  // Cada pantalla nueva arranca arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const firstTime = account.session && account.ready && !account.profile;
  return (
    <div className="felt min-h-dvh font-pixel text-on-felt" lang={s.locale}>
      {dev ? (
        <FreeGame key={`dev-${dev.n}`} t={t} initial={dev.view} seed={seed} onExit={() => { setDev(null); go('/'); }} />
      ) : (
        <Routes>
          <Route path="/" element={firstTime ? <Login t={t} account={account} /> : <Home t={t} account={account} />} />
          <Route path="/play" element={<FreeRoute t={t} />} />
          <Route path="/tutorial" element={<Tutorial t={t} />} />
          <Route path="/new-run" element={<NewRun t={t} account={account} />} />
          <Route path="/run" element={<RunScreen t={t} />} />
          <Route path="/daily" element={<Daily t={t} account={account} />} />
          <Route path="/decks" element={<Decks t={t} tab="decks" />} />
          <Route path="/charms" element={<Decks t={t} tab="charms" />} />
          <Route path="/settings" element={<Settings t={t} account={account} />} />
          <Route path="/sign-in" element={<Login t={t} account={account} />} />
          <Route path="/ranking" element={<Ranking t={t} account={account} />} />
          <Route path="/versus" element={<VersusMenu t={t} account={account} />} />
          <Route path="/versus/local" element={<VersusLocal t={t} />} />
          <Route path="/match/:id" element={<MatchRoute t={t} account={account} />} />
          <Route path="/join/:code" element={<JoinRoute t={t} account={account} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
      {s.crt && <div data-crt className="pointer-events-none fixed inset-0 z-40 bg-[repeating-linear-gradient(0deg,transparent_0_3px,#0000001a_3px_4px),radial-gradient(ellipse_at_center,transparent_60%,#00000066_100%)]" aria-hidden="true" />}
      {/* eslint-disable-next-line turbo/no-undeclared-env-vars -- DEV is Vite's build mode, not an environment variable */}
      {import.meta.env.DEV && <DevMenu onScenario={(name) => setDev((d) => ({ view: scenarios[name](), n: (d?.n ?? 0) + 1 }))} onStart={() => { setDev(null); go('/'); }} />}
    </div>
  );
}

/** La app: la entrada, los modos y la mesa. */
export function App() {
  return (
    <BrowserRouter>
      <ProgressProvider>
        <Shell />
      </ProgressProvider>
    </BrowserRouter>
  );
}
