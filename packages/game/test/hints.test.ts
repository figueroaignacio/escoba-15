import { describe, expect, it } from 'vitest';
import { cardId } from '../src/deck.ts';
import { canCapture, hints, sum } from '../src/hints.ts';
import { c, TEST_HAND, TEST_TABLE } from './fixtures.ts';

const king = c('club', 12);

describe('hints · las ayudas', () => {
  it('FR-GAM-01.AC1 · con el rey de bastos se marcan el 3 de oros y el 2 de espadas, y nada más', () => {
    expect(hints(TEST_TABLE, king, []).sort()).toEqual(['gold-3', 'sword-2']);
  });

  it('FR-GAM-01.AC2 · con el rey y el 3 de oros elegidos queda marcado solo el 2 de espadas', () => {
    expect(hints(TEST_TABLE, king, ['gold-3'])).toEqual(['sword-2']);
  });

  it('FR-GAM-01 · con lo elegido que ya no entra en ninguna combinación, no se marca nada', () => {
    expect(hints(TEST_TABLE, king, ['gold-10'])).toEqual([]);
  });

  it('FR-GAM-02.AC1 · el rey de bastos y el 3 de oros suman 13', () => {
    expect(sum(king, [c('gold', 3)])).toBe(13);
  });

  it('FR-GAM-06.AC1 · el rey de bastos y el 7 de oros tienen la marca; la sota de copas, no', () => {
    expect(canCapture(TEST_HAND, TEST_TABLE)).toEqual([cardId(king), 'gold-7']);
  });

  it('FR-GAM-06 · con la mesa vacía ninguna carta levanta', () => {
    expect(canCapture(TEST_HAND, [])).toEqual([]);
  });
});
