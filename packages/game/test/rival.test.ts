import { describe, expect, it } from 'vitest';
import { rivalMove } from '../src/rival.ts';
import { c, position } from './fixtures.ts';

const rivalTurn = (table: ReturnType<typeof c>[], hand: ReturnType<typeof c>[]) => position({ table, hands: { rival: hand, player: [c('cup', 1)] }, turn: 'rival' });

describe('rival · la jugada de F2', () => {
  it('FR-GAM-07.AC1 · si puede hacer escoba, la hace', () => {
    // Con el 7 de oros se lleva 5 de copas y 3 de bastos (más oros), pero con el 4 de espadas barre la mesa.
    const s = rivalTurn([c('cup', 5), c('club', 3), c('cup', 3)], [c('gold', 7), c('sword', 4)]);
    expect(rivalMove(s, 'rival')).toEqual({ type: 'capture', side: 'rival', hand_card: 'sword-4', table_cards: ['cup-5', 'club-3', 'cup-3'] });
  });

  it('FR-GAM-07.AC2 · si no puede levantar, tira su carta de menor valor', () => {
    const s = rivalTurn([c('cup', 1)], [c('gold', 12), c('sword', 2), c('club', 11)]);
    expect(rivalMove(s, 'rival')).toEqual({ type: 'drop', side: 'rival', hand_card: 'sword-2' });
  });

  it('F2 · sin escoba, prefiere el 7 de oros', () => {
    const s = rivalTurn([c('gold', 7), c('cup', 6), c('sword', 2), c('club', 1)], [c('club', 10), c('cup', 4)]);
    const m = rivalMove(s, 'rival');
    expect(m.type === 'capture' && m.table_cards).toContain('gold-7');
  });

  it('F2 · después, más sietes, después más oros, después más cartas', () => {
    // Sietes: con la sota (8) levanta el 7 de copas, mejor que el 3+4.
    const sevens = rivalTurn([c('cup', 7), c('sword', 3), c('club', 4), c('club', 12)], [c('cup', 10)]);
    expect(rivalMove(sevens, 'rival')).toMatchObject({ table_cards: ['cup-7'] });
    // Oros: con el 5, el rey de oros antes que 6+4 de copas.
    const golds = rivalTurn([c('cup', 6), c('cup', 4), c('gold', 12)], [c('sword', 5)]);
    expect(rivalMove(golds, 'rival')).toMatchObject({ table_cards: ['gold-12'] });
    // Cartas: con el 5, 1+2+3+4 antes que el rey de copas.
    const cards = rivalTurn([c('cup', 12), c('cup', 1), c('club', 2), c('sword', 3), c('club', 4), c('sword', 12)], [c('sword', 5)]);
    expect(rivalMove(cards, 'rival')).toMatchObject({ table_cards: ['cup-1', 'club-2', 'sword-3', 'club-4'] });
  });
});
