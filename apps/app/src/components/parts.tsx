// Las piezas que se repiten entre pantallas: el marco, el marcador del rival y el cierre de un juego.
import type { GameState, Side } from '@escoba15/game/state';
import { tally } from '@escoba15/game/state';
import { Island, Well } from '@escoba15/ui/island';
import { pillClass, type PillTone } from '@escoba15/ui/pill';
import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import type { Translate } from '../i18n';
import { useProgress } from '../lib/progress';

/** Silenciar en una acción, desde la mesa y desde cada pantalla (FR-SET-05). */
export function SoundToggle({ t, className = '' }: { t: Translate; className?: string }) {
  const { progress, update } = useProgress();
  const muted = progress.settings.muted;
  return (
    <button
      type="button"
      aria-pressed={muted}
      onClick={() => update((p) => ({ ...p, settings: { ...p.settings, muted: !p.settings.muted } }))}
      className={`min-h-11 min-w-11 cursor-pointer border-0 bg-well px-3 font-label text-xs text-ink pixel-well focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink ${className}`}
    >
      {muted ? t('sound.off') : t('sound.on')}
    </button>
  );
}

/** Una pantalla que no es la mesa: volver, el título y su contenido. */
export function Screen({ t, title, back = '/', children, wide }: { t: Translate; title: string; back?: string | null; children: ReactNode; wide?: boolean }) {
  return (
    <main className={`mx-auto flex min-h-dvh flex-col gap-6 px-4 py-6 md:px-8 md:py-10 ${wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
      <header className="flex flex-col gap-2">
        <div className="flex min-h-11 items-center justify-between gap-3">
        {back !== null ? (
          <Link to={back} className="inline-flex min-h-11 w-fit items-center text-[15px] text-on-felt-muted underline-offset-4 hover:underline">
            ← {t('nav.back')}
          </Link>
        ) : <span />}
          <SoundToggle t={t} />
        </div>
        <h1 className="pixel-title m-0 text-[clamp(32px,7vw,48px)] leading-tight font-bold">{title}</h1>
      </header>
      {children}
    </main>
  );
}

/** Un dato chico dentro de un pozo: Mazo, Escobas, Plata. */
export function Stat({ label, value, aria }: { label: string; value: ReactNode; aria?: string }) {
  return (
    <Well className="min-w-20 px-2 py-1.5 text-center" aria-label={aria}>
      <p className="m-0 font-label text-xs leading-tight text-muted">{label}</p>
      <span className="text-xl font-bold">{value}</span>
    </Well>
  );
}

/** El marcador: el rival, el mazo, las escobas y lo que sume cada modo. */
export function Scoreboard({ t, game, me = 'player', title, name, sub, children }: { t: Translate; game: GameState | null; me?: Side; title: string; name: string; sub: string; children?: ReactNode }) {
  const other: Side = me === 'player' ? 'rival' : 'player';
  const sweeps = { you: game?.escobas[me] ?? 0, rival: game?.escobas[other] ?? 0 };
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="m-0 font-label text-xs tracking-wide text-muted">{title}</p>
        <span className="text-xl leading-tight font-bold">{name}</span>
        <span className="text-sm text-muted">{sub}</span>
      </div>
      <div className="grid grid-cols-2 gap-2 max-md:flex-none">
        <Stat label={t('game.stock')} value={game?.stock.length ?? 0} />
        <Stat label={t('game.sweeps')} value={`${sweeps.you} · ${sweeps.rival}`} aria={`${t('game.sweeps')}: ${t('game.you')} ${sweeps.you}, ${name} ${sweeps.rival}`} />
      </div>
      {children}
      <p className="m-0 text-[13px] leading-snug text-muted max-md:hidden">{t('game.keys')}</p>
      <SoundToggle t={t} className="self-start" />
    </>
  );
}

/** El cierre de un juego: cartas, oros, sietes y escobas de cada lado (FR-GAM-10). */
export function EndPanel({ t, game, me = 'player', youLabel, otherLabel, title, children }: { t: Translate; game: GameState; me?: Side; youLabel: string; otherLabel: string; title: string; children: ReactNode }) {
  const other: Side = me === 'player' ? 'rival' : 'player';
  const tl = { you: tally(game, me), rival: tally(game, other) };
  return (
    <Island className="w-full max-w-md p-5">
      <h2 className="m-0 mb-3 text-2xl font-bold">{title}</h2>
      <table className="w-full border-collapse text-base">
        <thead>
          <tr className="text-left">
            <th className="pb-2 font-label text-xs font-normal text-muted">
              <span className="sr-only">{title}</span>
            </th>
            <th className="pb-2 text-right font-label text-xs font-normal text-muted">{youLabel}</th>
            <th className="pb-2 text-right font-label text-xs font-normal text-muted">{otherLabel}</th>
          </tr>
        </thead>
        <tbody>
          {(['cards', 'golds', 'sevens', 'sweeps'] as const).map((k) => (
            <tr key={k} className="border-t-4 border-well">
              <th className="py-1.5 text-left font-normal">{t(`end.${k}`)}</th>
              <td className="py-1.5 text-right font-bold">{tl.you[k]}</td>
              <td className="py-1.5 text-right">{tl.rival[k]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 flex flex-col gap-3">{children}</div>
    </Island>
  );
}

export { Pill } from '@escoba15/ui/pill';

/** Un botón píldora que lleva a otra pantalla: un Link del router con el aspecto de Pill. */
export function PillLink({ tone = 'ink', className = '', ...rest }: LinkProps & { tone?: PillTone }) {
  return <Link className={`${pillClass(tone)} ${className}`} {...rest} />;
}
