import { describe, expect, it } from 'vitest';
import { cardId } from '../src/deck.ts';
import { start } from '../src/state.ts';
import { view } from '../src/view.ts';

describe('view · lo que ve cada lado', () => {
  it('no trae la mano del otro ni el mazo, solo cuántas cartas tienen', () => {
    const r = start('vista');
    if (!r.ok) throw new Error(r.error);
    const v = view(r.state, 'player');
    const text = JSON.stringify(v);
    for (const card of [...r.state.hands.rival, ...r.state.stock]) expect(text).not.toContain(`"suit":"${card.suit}","rank":${card.rank}}`);
    expect(v.hand.map(cardId)).toEqual(r.state.hands.player.map(cardId));
    expect(v.otherHand).toBe(3);
    expect(v.stock).toBe(30);
    expect(Object.keys(v).sort()).toEqual(['captured', 'escobas', 'hand', 'last_capturer', 'otherHand', 'side', 'status', 'stock', 'table', 'turn']);
    expect(view(r.state, 'rival').hand.map(cardId)).toEqual(r.state.hands.rival.map(cardId));
  });
});
