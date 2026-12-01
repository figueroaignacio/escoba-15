import { describe, expect, it } from 'vitest';
import { cardId, type Card } from '../src/deck.ts';
import { apply, RULES_VERSION, resume, save, start, tally, type GameState, type Move } from '../src/state.ts';
import { c, position, TEST_HAND, TEST_TABLE } from './fixtures.ts';

const ids = (cards: Card[]) => cards.map(cardId);
const testGame = () => position({ table: TEST_TABLE, hands: { player: TEST_HAND, rival: [c('cup', 1), c('cup', 2), c('cup', 3)] }, stock: [c('sword', 7)] });
const ok = (r: ReturnType<typeof apply>) => {
  if (!r.ok) throw new Error(r.error);
  return r;
};
const capture = (hand: string, table: string[]): Move => ({ type: 'capture', side: 'player', hand_card: hand as never, table_cards: table as never });

describe('state · start_game', () => {
  it('reparte cuatro a la mesa y tres a cada lado; abre el jugador (RULE-06)', () => {
    const r = start('prueba-01');
    if (!r.ok) throw new Error(r.error);
    const s = r.state;
    const captured = s.captured.player.length + s.captured.rival.length;
    expect(s.table.length + captured).toBe(4);
    expect([s.hands.player.length, s.hands.rival.length, s.stock.length]).toEqual([3, 3, 30]);
    expect(s.turn).toBe('player');
    expect(s.status).toBe('playing');
    expect(s.rules_version).toBe(RULES_VERSION);
  });

  it('start_game · INVALID_SEED con una semilla vacía', () => {
    expect(start('')).toEqual({ ok: false, error: 'INVALID_SEED' });
    expect(start('   ')).toEqual({ ok: false, error: 'INVALID_SEED' });
  });

  it('NFR-GAM-01.AC1 · la semilla prueba-01 da el mismo juego carta por carta', () => {
    const a = start('prueba-01');
    const b = start('prueba-01');
    expect(a).toEqual(b);
    expect(start('prueba-02')).not.toEqual(a);
  });

  it('FR-GAM-08.AC1 · una mesa inicial que suma 15 se la lleva el que reparte, con una escoba', () => {
    for (let i = 0; i < 4000; i++) {
      const r = start(`rule-05-${i}`);
      if (!r.ok) throw new Error(r.error);
      if (r.state.captured.rival.length !== 4) continue;
      expect(r.state.table).toEqual([]);
      expect(r.state.escobas.rival).toBeGreaterThanOrEqual(1);
      expect(r.state.last_capturer).toBe('rival');
      return;
    }
    throw new Error('ninguna semilla abrió con 15');
  });
});

describe('state · capture', () => {
  it('FR-GAM-03.AC1 · rey de bastos, 3 de oros y 2 de espadas: se puede levantar', () => {
    expect(apply(testGame(), capture('club-12', ['gold-3', 'sword-2'])).ok).toBe(true);
  });

  it('FR-GAM-03.AC2 · rey de bastos y sota de oros suman 18: SUM_NOT_15', () => {
    expect(apply(testGame(), capture('club-12', ['gold-10']))).toEqual({ ok: false, error: 'SUM_NOT_15' });
  });

  it('FR-GAM-04.AC1 · las tres pasan a lo levantado y quedan el 6 de copas y la sota de oros, sin escoba', () => {
    const r = ok(apply(testGame(), capture('club-12', ['gold-3', 'sword-2'])));
    expect(ids(r.state.captured.player).sort()).toEqual(['club-12', 'gold-3', 'sword-2']);
    expect(ids(r.state.table)).toEqual(['cup-6', 'gold-10']);
    expect(r.escoba).toBe(false);
    expect(r.state.escobas.player).toBe(0);
    expect(r.state.last_capturer).toBe('player');
    expect(r.state.turn).toBe('rival');
  });

  it('FR-GAM-04.AC2 · mesa con 5 de copas y 3 de bastos, y el 7 de oros: escoba', () => {
    const s = position({ table: [c('cup', 5), c('club', 3)], hands: { player: [c('gold', 7)], rival: [c('cup', 1)] } });
    const r = ok(apply(s, capture('gold-7', ['cup-5', 'club-3'])));
    expect(r.escoba).toBe(true);
    expect(r.state.escobas.player).toBe(1);
    expect(r.state.table).toEqual([]);
  });

  it('capture · NOT_YOUR_TURN', () => {
    expect(apply({ ...testGame(), turn: 'rival' }, capture('club-12', ['gold-3', 'sword-2']))).toEqual({ ok: false, error: 'NOT_YOUR_TURN' });
  });

  it('capture · CARD_NOT_IN_HAND', () => {
    expect(apply(testGame(), capture('sword-12', ['gold-3', 'sword-2']))).toEqual({ ok: false, error: 'CARD_NOT_IN_HAND' });
  });

  it('capture · CARD_NOT_ON_TABLE, también con una carta repetida', () => {
    expect(apply(testGame(), capture('club-12', ['gold-3', 'cup-2']))).toEqual({ ok: false, error: 'CARD_NOT_ON_TABLE' });
    expect(apply(testGame(), capture('gold-7', ['gold-3', 'gold-3', 'sword-2']))).toEqual({ ok: false, error: 'CARD_NOT_ON_TABLE' });
  });

  it('capture · GAME_OVER', () => {
    expect(apply({ ...testGame(), status: 'finished' }, capture('club-12', ['gold-3', 'sword-2']))).toEqual({ ok: false, error: 'GAME_OVER' });
  });

  it('una jugada inválida no cambia el estado (ARCH-02)', () => {
    const s = testGame();
    const before = JSON.stringify(s);
    apply(s, capture('club-12', ['gold-10']));
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('state · drop', () => {
  it('FR-GAM-05.AC1 · la sota de copas queda en la mesa y el turno pasa al rival', () => {
    const r = ok(apply(testGame(), { type: 'drop', side: 'player', hand_card: 'cup-10' }));
    expect(ids(r.state.table)).toContain('cup-10');
    expect(ids(r.state.hands.player)).toEqual(['club-12', 'gold-7']);
    expect(r.state.turn).toBe('rival');
  });

  it('drop · NOT_YOUR_TURN, CARD_NOT_IN_HAND y GAME_OVER', () => {
    expect(apply({ ...testGame(), turn: 'rival' }, { type: 'drop', side: 'player', hand_card: 'cup-10' })).toEqual({ ok: false, error: 'NOT_YOUR_TURN' });
    expect(apply(testGame(), { type: 'drop', side: 'player', hand_card: 'cup-11' })).toEqual({ ok: false, error: 'CARD_NOT_IN_HAND' });
    expect(apply({ ...testGame(), status: 'finished' }, { type: 'drop', side: 'player', hand_card: 'cup-10' })).toEqual({ ok: false, error: 'GAME_OVER' });
  });
});

describe('state · repartir y terminar (F3)', () => {
  it('FR-GAM-08.AC2 · las dos manos vacías y mazo con cartas: se reparten tres a cada lado', () => {
    const stock = [c('sword', 1), c('sword', 2), c('sword', 3), c('sword', 4), c('sword', 5), c('sword', 6)];
    const s = position({ table: [c('cup', 10)], hands: { player: [c('cup', 11)] }, stock });
    const r = ok(apply(s, { type: 'drop', side: 'player', hand_card: 'cup-11' }));
    expect([r.state.hands.player.length, r.state.hands.rival.length, r.state.stock.length]).toEqual([3, 3, 0]);
    expect(r.state.turn).toBe('player');
    expect(r.state.status).toBe('playing');
  });

  it('FR-GAM-08.AC3 · sin mazo ni manos, las dos de la mesa van al jugador, sin escoba, y el modo recibe lo levantado', () => {
    const s = position({ table: [c('cup', 12)], hands: { player: [c('cup', 11)] }, last_capturer: 'player', turn: 'player' });
    const r = ok(apply(s, { type: 'drop', side: 'player', hand_card: 'cup-11' }));
    expect(r.state.status).toBe('finished');
    expect(r.state.table).toEqual([]);
    expect(ids(r.state.captured.player).sort()).toEqual(['cup-11', 'cup-12']);
    expect(r.escoba).toBe(false);
    expect(r.state.escobas.player).toBe(0);
    expect(tally(r.state, 'player')).toEqual({ cards: 2, golds: 0, sevens: 0, sweeps: 0 });
  });

  it('RULE-04 · si nadie levantó, lo de la mesa queda sin dueño', () => {
    const s = position({ table: [c('cup', 12)], hands: { player: [c('cup', 11)] } });
    const r = ok(apply(s, { type: 'drop', side: 'player', hand_card: 'cup-11' }));
    expect(r.state.status).toBe('finished');
    expect(r.state.captured).toEqual({ player: [], rival: [] });
  });

  it('tally cuenta cartas, oros, sietes y escobas', () => {
    const s = position({ captured: { player: [c('gold', 7), c('cup', 7), c('gold', 1)], rival: [] }, escobas: { player: 2, rival: 0 } });
    expect(tally(s, 'player')).toEqual({ cards: 3, golds: 2, sevens: 2, sweeps: 2 });
  });
});

describe('state · guardar y retomar (ARCH-02, NFR-SYS-05)', () => {
  const played = (): GameState => {
    const r = start('guardado');
    if (!r.ok) throw new Error(r.error);
    const first = r.state.hands.player[0]!;
    return ok(apply(r.state, { type: 'drop', side: 'player', hand_card: cardId(first) })).state;
  };

  it('se rehace igual desde { seed, moves[] }', () => {
    const s = played();
    expect(resume(save(s))).toEqual({ ok: true, state: s });
    expect(JSON.parse(JSON.stringify(save(s)))).toEqual(save(s));
  });

  it('un guardado de otra versión de las reglas no se retoma', () => {
    expect(resume({ ...save(played()), rules_version: RULES_VERSION + 1 })).toEqual({ ok: false, error: 'RULES_VERSION' });
  });
});
