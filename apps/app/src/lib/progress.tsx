// El progreso del jugador: un documento con versión en localStorage, que se sube a la nube si tiene
// cuenta (ADR-10, FR-ACC-03). Lo leen todas las pantallas por useProgress.
import type { RunAction } from '@escoba15/game/run';
import type { CharmSlug } from '@escoba15/game/score';
import type { Move } from '@escoba15/game/state';
import type { DeckStyle } from '@escoba15/ui/card';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export type Speed = 'slow' | 'normal' | 'fast';
export type Locale = 'es' | 'en';

export interface Settings {
  dot: boolean;
  bar: boolean;
  preview: boolean;
  speed: Speed;
  music: number;
  sfx: number;
  /** La música apagada desde el botón; los efectos no dependen de esto (FR-SET-05). */
  muted: boolean;
  lessMotion: boolean;
  crt: boolean;
  locale: Locale;
}

export interface Stats {
  runsWon: number;
  runsFinished: number;
  bestRun: number;
  escobas: number;
  streak: number;
  level: number;
}

/** Un juego terminado que espera entrar al ranking (FR-RNK-05). */
export type Submission =
  | { kind: 'daily'; date: string; moves: Move[] }
  | { kind: 'run'; seed: string; deck: string; actions: RunAction[] };

export interface Progress {
  version: 1;
  /** La cuenta dueña de este progreso, o null si es de un invitado. */
  owner: string | null;
  updatedAt: number;
  tutorialDone: boolean;
  tutorialOffered: boolean;
  decks: DeckStyle[];
  deck: DeckStyle;
  charmsSeen: CharmSlug[];
  stats: Stats;
  settings: Settings;
  /** La corrida en curso, que se rehace con el motor (FR-RUN-10). */
  run: { seed: string; deck: string; actions: RunAction[]; ranked: boolean; counted?: boolean } | null;
  daily: { date: string; best: number } | null;
  pending: Submission[];
}

const KEY = 'escoba15:progress';
export const PROGRESS_VERSION = 1;

const prefersLessMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const browserLocale = (): Locale => (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en');

export function freshProgress(): Progress {
  return {
    version: PROGRESS_VERSION,
    owner: null,
    updatedAt: 0,
    tutorialDone: false,
    tutorialOffered: false,
    decks: ['classic'],
    deck: 'classic',
    charmsSeen: [],
    stats: { runsWon: 0, runsFinished: 0, bestRun: 0, escobas: 0, streak: 0, level: 1 },
    settings: { dot: true, bar: true, preview: true, speed: 'normal', music: 60, sfx: 85, muted: false, lessMotion: !!prefersLessMotion(), crt: false, locale: browserLocale() },
    run: null,
    daily: null,
    pending: [],
  };
}

/** Lee el progreso guardado; uno de otra versión o roto empieza de cero. */
export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshProgress();
    const p = JSON.parse(raw) as Progress;
    if (p.version !== PROGRESS_VERSION) return freshProgress();
    const fresh = freshProgress();
    return { ...fresh, ...p, stats: { ...fresh.stats, ...p.stats }, settings: { ...fresh.settings, ...p.settings } };
  } catch {
    return freshProgress();
  }
}

export function saveProgress(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

/** Junta el progreso de un invitado con el de una cuenta (FR-ACC-03): suma contadores, une colecciones. */
export function mergeProgress(cloud: Progress, local: Progress, owner: string): Progress {
  const union = <T,>(a: T[], b: T[]) => [...new Set([...a, ...b])];
  return {
    ...cloud,
    owner,
    updatedAt: Date.now(),
    tutorialDone: cloud.tutorialDone || local.tutorialDone,
    tutorialOffered: cloud.tutorialOffered || local.tutorialOffered,
    decks: union(cloud.decks, local.decks),
    charmsSeen: union(cloud.charmsSeen, local.charmsSeen),
    stats: {
      runsWon: cloud.stats.runsWon + local.stats.runsWon,
      runsFinished: cloud.stats.runsFinished + local.stats.runsFinished,
      bestRun: Math.max(cloud.stats.bestRun, local.stats.bestRun),
      escobas: cloud.stats.escobas + local.stats.escobas,
      streak: Math.max(cloud.stats.streak, local.stats.streak),
      level: Math.max(cloud.stats.level, local.stats.level, 1 + cloud.stats.runsFinished + local.stats.runsFinished),
    },
    run: cloud.run ?? local.run,
    daily: cloud.daily && local.daily && cloud.daily.date === local.daily.date ? { date: cloud.daily.date, best: Math.max(cloud.daily.best, local.daily.best) } : (local.daily ?? cloud.daily),
    pending: [...cloud.pending, ...local.pending],
  };
}

interface Ctx {
  progress: Progress;
  update: (f: (p: Progress) => Progress) => void;
  /** Reemplaza todo el progreso: al entrar o salir de la cuenta. */
  replace: (p: Progress) => void;
  /** Se llama con cada guardado; la cuenta lo usa para subirlo. */
  onSave: (f: ((p: Progress) => void) | null) => void;
}

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadProgress);
  const listener = useRef<((p: Progress) => void) | null>(null);
  const update = useCallback((f: (p: Progress) => Progress) => {
    setProgress((p) => {
      const next = { ...f(p), updatedAt: Date.now() };
      saveProgress(next);
      listener.current?.(next);
      return next;
    });
  }, []);
  const replace = useCallback((p: Progress) => {
    saveProgress(p);
    setProgress(p);
  }, []);
  const onSave = useCallback((f: ((p: Progress) => void) | null) => {
    listener.current = f;
  }, []);
  // Otra pestaña cambió el progreso.
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === KEY && setProgress(loadProgress());
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  const value = useMemo(() => ({ progress, update, replace, onSave }), [progress, update, replace, onSave]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const c = useContext(ProgressContext);
  if (!c) throw new Error('useProgress fuera de ProgressProvider');
  return c;
}

/** La pausa del rival según la velocidad (FR-SET-02). */
export const rivalPause = (s: Settings) => ({ slow: 1000, normal: 700, fast: 350 })[s.speed];
