// La mesa de todos los modos: la partida libre, la corrida, el desafío, el tutorial y dos personas.
// Recibe el juego del motor y devuelve jugadas; las ayudas y la suma salen de @escoba15/game/hints.
// @spec FR-GAM-01 FR-GAM-02 FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-06 FR-GAM-07 FR-GAM-09 NFR-GAM-03 FR-RUN-04 FR-SET-01

import { cardId, value, type Card as CardData, type CardId } from '@escoba15/game/deck';
import { canCapture, hints, sum as handSum } from '@escoba15/game/hints';
import type { Score } from '@escoba15/game/score';
import type { GameState, Move, Side } from '@escoba15/game/state';
import { Banner } from '@escoba15/ui/banner';
import { Card, type CardMark, type DeckStyle } from '@escoba15/ui/card';
import { Island } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { SumBar } from '@escoba15/ui/sum-bar';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { audio } from '../lib/audio';
import { cardLabel, type Translate } from '../i18n';

export interface Pick {
  picked: CardId | null;
  chosen: CardId[];
}

/** Lo que el tutorial deja hacer en cada paso (FR-TUT-03). */
export type Gate = (a: { kind: 'hand' | 'table' | 'capture' | 'drop'; id?: CardId; pick: Pick }) => boolean;

export interface BoardProps {
  t: Translate;
  deck: DeckStyle;
  game: GameState | null;
  me: Side;
  /** El nombre del otro lado: el rival o la otra persona. */
  other: string;
  /** La jugada del otro lado que se está mostrando, antes de aplicarla (FR-GAM-07). */
  pending: Move | null;
  /** Mientras no le toca, o hay un cartel. */
  locked: boolean;
  banner?: string | null;
  /** Un texto en lugar del de la suma: cargando, el paso del tutorial, pasar el celular. */
  status?: string | null;
  helps: { dot: boolean; bar: boolean; preview: boolean };
  preview?: (hand: CardId, table: CardId[]) => Score | null;
  onMove: (m: Move) => void;
  aside: ReactNode;
  above?: ReactNode;
  /** En lugar de las cartas de la mesa: el esqueleto, el error o el cierre. */
  inside?: ReactNode;
  loading?: boolean;
  hideHands?: boolean;
  initialPick?: Pick;
  gate?: Gate;
  onPick?: (p: Pick) => void;
}

const NONE: Pick = { picked: null, chosen: [] };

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

export function Board(p: BoardProps) {
  const { t, deck, game, me, pending, helps } = p;
  const handUnit = useHandUnit();
  const [pick, setPickState] = useState<Pick>(p.initialPick ?? NONE);
  const setPick = (next: Pick) => {
    setPickState(next);
    p.onPick?.(next);
  };
  const turnKey = game ? `${game.moves.length}:${game.turn}:${game.status}` : 'none';
  // Cada jugada nueva suelta lo elegido.
  const [lastKey, setLastKey] = useState(turnKey);
  if (lastKey !== turnKey) {
    setLastKey(turnKey);
    setPickState(NONE);
  }

  const table = useMemo(() => game?.table ?? [], [game]);
  const hand = useMemo(() => (game ? game.hands[me] : []), [game, me]);
  const otherSide: Side = me === 'player' ? 'rival' : 'player';
  const otherHand = game ? game.hands[otherSide] : [];
  const busy = p.locked || !game || game.status !== 'playing' || game.turn !== me || !!pending;
  const gate: Gate = p.gate ?? (() => true);

  const pickedCard = hand.find((c) => cardId(c) === pick.picked) ?? null;
  const chosenCards = table.filter((c) => pick.chosen.includes(cardId(c)));
  const total = pickedCard ? handSum(pickedCard, chosenCards) : 0;
  const fits = pickedCard ? hints(table, pickedCard, pick.chosen) : [];
  const can = game && !busy ? canCapture(hand, table) : [];
  const scored = pickedCard && total === 15 && helps.preview && p.preview ? p.preview(cardId(pickedCard), pick.chosen) : null;
  const parts = pickedCard ? [value(pickedCard), ...chosenCards.map(value)].join(' + ') : '';
  const label = (c: CardData) => cardLabel(t, c.suit, c.rank, value(c));

  const pickHand = (id: CardId) => {
    if (busy || !gate({ kind: 'hand', id, pick })) return;
    audio.play('pick');
    setPick(pick.picked === id ? NONE : { picked: id, chosen: [] });
  };
  const pickTable = (id: CardId) => {
    if (busy || !pick.picked || !gate({ kind: 'table', id, pick })) return;
    audio.play('tap');
    setPick({ ...pick, chosen: pick.chosen.includes(id) ? pick.chosen.filter((x) => x !== id) : [...pick.chosen, id] });
  };
  const capture = () => {
    if (busy || total !== 15 || !pick.picked || !gate({ kind: 'capture', pick })) return;
    p.onMove({ type: 'capture', side: me, hand_card: pick.picked, table_cards: pick.chosen });
  };
  const drop = () => {
    if (busy || !pick.picked || !gate({ kind: 'drop', pick })) return;
    p.onMove({ type: 'drop', side: me, hand_card: pick.picked });
  };

  // FR-GAM-09: 1 a 3 eligen, Enter levanta, T tira, Esc suelta.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (busy || p.hideHands || e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= hand.length) pickHand(cardId(hand[n - 1]!));
      else if (e.key === 'Enter' && total === 15) capture();
      else if (e.key.toLowerCase() === 't' && pick.picked) drop();
      else if (e.key === 'Escape') setPick(NONE);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  let text: string;
  if (p.status) text = p.status;
  else if (pending) text = t('status.rival', { rival: p.other });
  else if (!pickedCard) text = busy && game?.turn !== me ? t('status.wait', { rival: p.other }) : t('status.pick');
  else if (!helps.bar) text = total === 15 ? t('status.fifteenPlain') : t('status.choose');
  else if (total === 15) text = scored ? t('status.fifteenScore', { parts, points: scored.points }) : t('status.fifteen', { parts });
  else if (total > 15) text = t('status.over', { parts, sum: total });
  else if (!fits.length && !pick.chosen.length) text = t('status.nothing');
  else text = t('status.adding', { parts, sum: total });

  const takes = pending?.type === 'capture' ? pending.table_cards : [];
  const tableMark = (c: CardData): CardMark => {
    const id = cardId(c);
    return takes.includes(id) ? 'rival' : pick.chosen.includes(id) ? 'selected' : fits.includes(id) ? 'hint' : 'none';
  };

  return (
    // A · la mesa primero: el marcador es una barra arriba y, en el celular, las acciones quedan fijas abajo.
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-4 p-4 pb-32 md:gap-5 md:p-7">
      <h1 className="sr-only">{t('app.title')}</h1>
      <Island className="flex flex-wrap items-center gap-x-5 gap-y-3 p-3 md:px-5 md:py-3.5">{p.aside}</Island>
      <section className="flex min-w-0 flex-col gap-4">
        {p.above}
        {/* La mano del otro: boca abajo, o la carta que juega (FR-GAM-07). */}
        <div role="group" className="flex min-h-16 items-center justify-center gap-2" aria-label={t('game.rivalHand', { rival: p.other })}>
          {p.loading
            ? [0, 1, 2].map((i) => <span key={i} className="h-[57px] w-[38px] animate-pulse bg-white/15" />)
            : otherHand.map((c, i) => {
                const shown = pending && cardId(c) === pending.hand_card;
                return shown ? (
                  <Card key={i} {...c} deck={deck} unit={2} mark="rival" label={label(c)} />
                ) : (
                  <Card key={i} suit="gold" rank={1} faceDown deck={deck} unit={1} label={t('card.back', { rival: p.other })} />
                );
              })}
        </div>

        {/* La mesa. Recorta lo que se sale: el cartel de escoba, girado, animado y con sombra, hacía
            que Chromium contara un ancho de más y la página scrolleara de costado. */}
        <div
          role="group"
          className="relative grid min-h-[200px] place-items-center overflow-clip bg-[radial-gradient(ellipse_at_50%_35%,var(--color-felt-light),#0c3d25_75%)] px-3 pt-8 pb-5 shadow-[inset_0_0_0_6px_#0a3020,inset_0_0_0_10px_#f2c14e55,0_-4px_0_0_var(--color-felt-deep),0_4px_0_0_var(--color-felt-deep),-4px_0_0_0_var(--color-felt-deep),4px_0_0_0_var(--color-felt-deep)]"
          aria-label={t('game.table')}
        >
          <span className="absolute top-3 left-1/2 -translate-x-1/2 font-label text-xs tracking-[3px] text-gold" aria-hidden="true">
            {t('game.table')}
          </span>
          {p.loading && (
            <div className="flex flex-wrap justify-center gap-3" aria-busy="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className="h-[114px] w-[76px] animate-pulse bg-white/15" />)}
            </div>
          )}
          {p.banner && <Banner text={p.banner} />}
          {p.inside}
          {!p.inside && !p.loading && !p.banner && table.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3">
              {table.map((c) => (
                <Card key={cardId(c)} {...c} deck={deck} unit={2} mark={tableMark(c)} label={label(c)} description={tableMark(c) === 'hint' ? t('card.hint') : tableMark(c) === 'rival' ? t('card.rivalTakes', { rival: p.other }) : undefined} disabled={busy || !pick.picked} onClick={() => pickTable(cardId(c))} />
              ))}
            </div>
          )}
        </div>

        {!p.inside && (helps.bar ? <SumBar total={total} text={text} /> : <p className="m-0 text-center text-[17px] text-on-felt [text-shadow:2px_2px_0_var(--color-ink)]" aria-live="polite">{text}</p>)}

        {/* La mano: con el punto en las que pueden levantar (FR-GAM-06). */}
        {!p.inside && (
          <div role="group" className="flex min-h-[140px] flex-wrap items-end justify-center gap-3.5 pt-5 sm:min-h-[200px]" aria-label={t('game.yourHand')}>
            {p.loading
              ? [0, 1, 2].map((i) => <span key={i} className="h-[171px] w-[114px] animate-pulse bg-white/15 max-sm:h-[114px] max-sm:w-[76px]" />)
              : hand.map((c) =>
                  p.hideHands ? (
                    <Card key={cardId(c)} suit="gold" rank={1} faceDown deck={deck} unit={handUnit} label={t('card.hidden')} />
                  ) : (
                    <Card
                      key={cardId(c)}
                      {...c}
                      deck={deck}
                      unit={handUnit}
                      mark={pick.picked === cardId(c) ? 'selected' : 'none'}
                      dot={helps.dot && can.includes(cardId(c))}
                      label={label(c)}
                      description={helps.dot && can.includes(cardId(c)) ? t('card.canCapture') : undefined}
                      disabled={busy}
                      onClick={() => pickHand(cardId(c))}
                    />
                  ),
                )}
          </div>
        )}

        {!p.inside && (
          <div className="flex flex-col items-center gap-3">
            <div className="grid w-full grid-cols-[3fr_2fr] gap-3 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-30 max-md:bg-felt-deep max-md:px-3.5 max-md:pt-3 max-md:pb-5 max-md:shadow-[0_-4px_0_0_#00000066] md:flex md:w-auto md:justify-center md:gap-4">
              <Pill tone="ink" data-sfx-press="off" className="md:min-h-15 md:px-8 md:text-[22px]" disabled={busy || total !== 15} onClick={capture}>
                {scored ? t('game.captureFor', { points: scored.points }) : t('game.capture')}
              </Pill>
              <Pill tone="quiet" data-sfx-press="off" disabled={busy || !pick.picked} onClick={drop}>
                {t('game.drop')}
              </Pill>
            </div>
            <p className="m-0 text-[13px] text-on-felt-muted max-md:hidden">{t('game.keys')}</p>
          </div>
        )}
      </section>
    </main>
  );
}
