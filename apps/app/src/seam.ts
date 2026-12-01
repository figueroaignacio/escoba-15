// La costura: todo dato de la mesa entra por este archivo (design, paso 4). En el diseño sale de los
// datos de prueba del PRD de game; en `build` se reemplaza este archivo por el motor,
// `@escoba15/game` (ARCH-02), y las pantallas no cambian.
// @spec FR-GAM-01 FR-GAM-02 FR-GAM-03 FR-GAM-04 FR-GAM-05 FR-GAM-06 FR-GAM-07 FR-GAM-08 FR-GAM-10

import type { Rank, Suit } from '@escoba15/ui/card';

export interface CardView {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type Status = 'loading' | 'error' | 'pick' | 'adding' | 'fifteen' | 'over' | 'nothing' | 'rival' | 'sweep' | 'end';

export interface Tally {
  cards: number;
  golds: number;
  sevens: number;
  sweeps: number;
}

export interface TableView {
  status: Status;
  rival: { name: string; neighborhood: string };
  stock: number;
  rivalHand: number;
  table: CardView[];
  hand: CardView[];
  /** La carta elegida de la mano. */
  picked: string | null;
  /** Las cartas elegidas de la mesa. */
  chosen: string[];
  /** Las cartas de la mesa que pueden completar 15 con lo elegido. */
  hints: string[];
  /** Las cartas de la mano que pueden levantar algo. */
  canCapture: string[];
  /** Lo que juega el rival, mientras se muestra. */
  rivalPlay: { card: CardView; takes: string[] } | null;
  sweeps: { you: number; rival: number };
  end: { you: Tally; rival: Tally } | null;
}

const c = (suit: Suit, rank: Rank): CardView => ({ id: `${suit}-${rank}`, suit, rank });
const value = (card: CardView) => (card.rank <= 7 ? card.rank : card.rank - 2);

/** Los datos de prueba del PRD de game. */
const TABLE = [c('gold', 3), c('sword', 2), c('cup', 6), c('gold', 10)];
const HAND = [c('club', 12), c('gold', 7), c('cup', 10)];
const RIVAL = { name: 'Tano Ricci', neighborhood: 'Boedo' };

function base(): TableView {
  return {
    status: 'pick', rival: RIVAL, stock: 30, rivalHand: 3, table: TABLE, hand: HAND, picked: null, chosen: [], hints: [],
    canCapture: [], rivalPlay: null, sweeps: { you: 0, rival: 0 }, end: null,
  };
}

/** Las combinaciones de la mesa que suman `need`, con poda por suma (ARCH-02, decisión 1). */
function combos(table: CardView[], need: number): CardView[][] {
  const out: CardView[][] = [];
  const walk = (from: number, left: number, acc: CardView[]) => {
    if (left === 0 && acc.length) out.push(acc);
    for (let i = from; i < table.length; i++) {
      const card = table[i]!;
      if (value(card) <= left) walk(i + 1, left - value(card), [...acc, card]);
    }
  };
  walk(0, need, []);
  return out;
}

/** Recalcula lo que depende de lo elegido: ayudas, suma y estado. */
function derive(v: TableView): TableView {
  const canCapture = v.hand.filter((h) => combos(v.table, 15 - value(h)).length).map((h) => h.id);
  const picked = v.hand.find((h) => h.id === v.picked);
  if (!picked) return { ...v, canCapture, hints: [], chosen: [], status: 'pick' };
  const fits = combos(v.table, 15 - value(picked)).filter((cb) => v.chosen.every((id) => cb.some((x) => x.id === id)));
  const hints = [...new Set(fits.flat().map((x) => x.id))].filter((id) => !v.chosen.includes(id));
  const total = sum(v);
  const status: Status =
    total === 15 ? 'fifteen' : total > 15 ? 'over' : !fits.length && !v.chosen.length ? 'nothing' : 'adding';
  return { ...v, canCapture, hints, status };
}

/** Los sumandos de lo elegido, para la barra de 15. */
export function parts(v: TableView): number[] {
  const picked = v.hand.find((h) => h.id === v.picked);
  if (!picked) return [];
  return [value(picked), ...v.table.filter((t) => v.chosen.includes(t.id)).map(value)];
}
export const sum = (v: TableView) => parts(v).reduce((a, b) => a + b, 0);
export const cardValue = value;

export function pickHand(v: TableView, id: string): TableView {
  return derive({ ...v, picked: v.picked === id ? null : id, chosen: [] });
}
export function pickTable(v: TableView, id: string): TableView {
  if (!v.picked) return v;
  const chosen = v.chosen.includes(id) ? v.chosen.filter((x) => x !== id) : [...v.chosen, id];
  return derive({ ...v, chosen });
}
export function release(v: TableView): TableView {
  return derive({ ...v, picked: null, chosen: [] });
}

/** Levantar lo elegido (FR-GAM-04): si la mesa queda vacía, es escoba. */
export function capture(v: TableView): TableView {
  if (v.status !== 'fifteen') return v;
  const table = v.table.filter((t) => !v.chosen.includes(t.id));
  const hand = v.hand.filter((h) => h.id !== v.picked);
  const next = derive({ ...v, table, hand, picked: null, chosen: [] });
  return table.length ? next : { ...next, status: 'sweep', sweeps: { ...v.sweeps, you: v.sweeps.you + 1 } };
}

/** Tirar la carta elegida a la mesa (FR-GAM-05). */
export function drop(v: TableView): TableView {
  const card = v.hand.find((h) => h.id === v.picked);
  if (!card) return v;
  return derive({ ...v, table: [...v.table, card], hand: v.hand.filter((h) => h !== card), picked: null, chosen: [] });
}

/** El rival de la partida libre. */
export const freeRival = RIVAL;

/** Cada estado del inventario, alcanzable con un clic desde el menú de desarrollo. */
export const scenarios: Record<string, () => TableView> = {
  loading: () => ({ ...base(), status: 'loading' }),
  error: () => ({ ...base(), status: 'error' }),
  pick: () => derive(base()),
  adding: () => pickTable(pickHand(derive(base()), 'club-12'), 'gold-3'),
  fifteen: () => pickTable(pickTable(pickHand(derive(base()), 'club-12'), 'gold-3'), 'sword-2'),
  over: () => pickTable(pickHand(derive(base()), 'club-12'), 'gold-10'),
  nothing: () => pickHand(derive(base()), 'cup-10'),
  rival: () => ({
    ...derive({ ...base(), table: [c('cup', 6), c('gold', 10)], hand: [c('gold', 7), c('cup', 10)], rivalHand: 3 }),
    status: 'rival',
    rivalPlay: { card: c('cup', 11), takes: ['cup-6'] },
  }),
  sweep: () => ({ ...base(), status: 'sweep', table: [], hand: [c('cup', 10)], sweeps: { you: 1, rival: 0 } }),
  end: () => ({
    ...base(), status: 'end', table: [], hand: [], stock: 0, rivalHand: 0, sweeps: { you: 2, rival: 1 },
    end: { you: { cards: 23, golds: 6, sevens: 3, sweeps: 2 }, rival: { cards: 17, golds: 4, sevens: 1, sweeps: 1 } },
  }),
};

export type ScenarioName = keyof typeof scenarios;

/** La partida libre: hoy, los datos de prueba; en `build`, `start(seed)` del motor. */
export function startFreeGame(): TableView {
  return scenarios.pick!();
}
