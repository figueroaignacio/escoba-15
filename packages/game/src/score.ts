// @spec FR-RUN-03 FR-RUN-04 FR-DLY-03 FR-VRS-07
// El puntaje de una levantada por RULE-08: fichas × multi. Primero lo base, después la regla del
// barrio o del día, las cábalas que suman, la escoba y al final las que multiplican.
import { cardId, type Card, type CardId } from './deck.ts';
import { apply, type GameState, type Move, type Side } from './state.ts';

/** Las reglas de barrio de ENT-07, en orden: Boedo, Mataderos, La Boca y San Telmo. */
export type NeighborhoodRule = 'boedo' | 'mataderos' | 'la_boca' | 'san_telmo';
/** Las reglas del desafío del día, en el orden en que rotan (daily). */
export type Twist = 'gold_double' | 'escoba_x3' | 'seven_chips' | 'figure_chips' | 'cup_mult' | 'four_x2' | 'none';
export type CharmSlug =
  | 'mate' | 'bandoneon' | 'asado' | 'colectivo_60' | 'choripan' | 'siete_bravo' | 'medialunas' | 'dulce_de_leche' | 'fernet' | 'obelisco' | 'alfajor';

export interface Charm {
  slug: CharmSlug;
  price: number;
}

/** El catálogo de ENT-08, con sus precios. */
export const CHARMS: readonly Charm[] = [
  { slug: 'mate', price: 4 },
  { slug: 'bandoneon', price: 4 },
  { slug: 'asado', price: 4 },
  { slug: 'colectivo_60', price: 4 },
  { slug: 'choripan', price: 5 },
  { slug: 'siete_bravo', price: 5 },
  { slug: 'medialunas', price: 5 },
  { slug: 'dulce_de_leche', price: 5 },
  { slug: 'fernet', price: 6 },
  { slug: 'obelisco', price: 7 },
  { slug: 'alfajor', price: 3 },
];
export const charmPrice = (slug: CharmSlug) => CHARMS.find((c) => c.slug === slug)!.price;

export interface ScoreInput {
  /** Todo lo levantado, la carta de la mano incluida. */
  cards: readonly Card[];
  escoba: boolean;
  rule?: NeighborhoodRule | null;
  twist?: Twist | null;
  charms?: readonly CharmSlug[];
}

export interface Score {
  chips: number;
  mult: number;
  points: number;
  /** Las cábalas que cambiaron este puntaje. */
  fired: CharmSlug[];
}

const isFigure = (c: Card) => c.rank > 7;
const count = (cards: readonly Card[], f: (c: Card) => boolean) => cards.filter(f).length;

export function scoreCapture({ cards, escoba, rule = null, twist = null, charms = [] }: ScoreInput): Score {
  const has = (s: CharmSlug) => charms.includes(s);
  const fired: CharmSlug[] = [];
  const golds = count(cards, (c) => c.suit === 'gold');
  const sevens = count(cards, (c) => c.rank === 7);
  const figures = count(cards, isFigure);
  const cups = count(cards, (c) => c.suit === 'cup');

  let chips = 10 * cards.length;
  let mult = 1 + golds * (twist === 'gold_double' ? 2 : 1) + (cards.some((c) => c.suit === 'gold' && c.rank === 7) ? 3 : 0);

  // La regla del barrio o del día.
  if (rule === 'boedo') chips += 10 * sevens;
  if (rule === 'mataderos') chips += 10 * count(cards, (c) => c.suit === 'club');
  if (rule === 'la_boca') chips -= 10 * figures;
  if (twist === 'seven_chips') chips += 20 * sevens;
  if (twist === 'figure_chips') chips += 15 * figures;
  if (twist === 'cup_mult') mult += cups;

  // Las cábalas que suman.
  const add = (slug: CharmSlug, when: boolean, f: () => void) => {
    if (has(slug) && when) {
      f();
      fired.push(slug);
    }
  };
  add('mate', cups > 0, () => (mult += cups));
  add('bandoneon', count(cards, (c) => c.suit === 'sword') > 0, () => (mult += count(cards, (c) => c.suit === 'sword')));
  add('asado', count(cards, (c) => c.suit === 'club') > 0, () => (mult += count(cards, (c) => c.suit === 'club')));
  add('colectivo_60', true, () => (chips += 25));
  add('choripan', true, () => (chips += 8 * cards.length));
  add('siete_bravo', sevens > 0, () => (mult += 4));
  add('medialunas', figures > 0, () => (mult += 3));
  add('dulce_de_leche', cards.length >= 4, () => (mult += 4));

  // La escoba: ×2, ×3 con la regla del día, ×4 con Fernet.
  if (escoba) {
    const times = has('fernet') ? 4 : twist === 'escoba_x3' ? 3 : 2;
    if (has('fernet')) fired.push('fernet');
    mult *= times;
  }

  // Las que multiplican.
  add('obelisco', true, () => (mult *= 1.5));
  if (twist === 'four_x2' && cards.length >= 4) mult *= 2;

  mult = Math.round(mult * 10) / 10;
  let points = Math.round(chips * mult);
  if (rule === 'san_telmo' && cards.length === 2) points = Math.round(points / 2);
  return { chips, mult, points, fired };
}

export interface ScoredPlay {
  state: GameState;
  escoba: boolean;
  /** El puntaje de cada lado en esta jugada: la levantada y, si el juego terminó, lo que quedaba. */
  points: Record<Side, number>;
  /** La levantada, si la hubo, con su puntaje. */
  capture: (Score & { side: Side; cards: CardId[] }) | null;
  /** Lo que se llevó al final quien levantó último, sin escoba. */
  leftover: (Score & { side: Side; cards: CardId[] }) | null;
}

/** Aplica una jugada y la puntúa para cada lado con su contexto (run, daily, match). */
export function playScored(
  game: GameState,
  move: Move,
  ctx: (side: Side) => Omit<ScoreInput, 'cards' | 'escoba'> | null,
): { ok: true; play: ScoredPlay } | { ok: false; error: string } {
  const before = { player: game.captured.player.length, rival: game.captured.rival.length };
  const r = apply(game, move);
  if (!r.ok) return r;
  const points: Record<Side, number> = { player: 0, rival: 0 };
  let capture: ScoredPlay['capture'] = null;
  let leftover: ScoredPlay['leftover'] = null;
  const side = move.side;
  const took = r.state.captured[side].slice(before[side]);
  const captureCards = move.type === 'capture' ? took.slice(0, move.table_cards.length + 1) : [];
  const ctxOf = ctx(side);
  if (captureCards.length && ctxOf) {
    const s = scoreCapture({ ...ctxOf, cards: captureCards, escoba: r.escoba });
    points[side] += s.points;
    capture = { ...s, side, cards: captureCards.map(cardId) };
  }
  if (r.state.status === 'finished' && r.state.last_capturer) {
    const lc = r.state.last_capturer;
    const rest = r.state.captured[lc].slice(before[lc] + (lc === side ? captureCards.length : 0));
    const lctx = ctx(lc);
    if (rest.length && lctx) {
      const s = scoreCapture({ ...lctx, cards: rest, escoba: false });
      points[lc] += s.points;
      leftover = { ...s, side: lc, cards: rest.map(cardId) };
    }
  }
  return { ok: true, play: { state: r.state, escoba: r.escoba, points, capture, leftover } };
}
