import { describe, expect, it } from 'vitest';
import { classicGamePoints, matchAfterGame, matchApply, matchPick, matchStart, type MatchState } from '../src/match.ts';
import { rivalMove } from '../src/rival.ts';
import { c, position } from './fixtures.ts';

const ok = (r: { ok: true; state: MatchState } | { ok: false; error: string }) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};

describe('match · la partida entre dos', () => {
  it('RULE-07 · un punto por escoba, más cartas, más oros, el 7 de oros y más sietes; el empate no da', () => {
    const g = position({
      captured: { player: [c('gold', 7), c('gold', 1), c('cup', 7), c('sword', 1)], rival: [c('gold', 2), c('club', 7), c('cup', 1)] },
      escobas: { player: 1, rival: 2 },
    });
    expect(classicGamePoints(g)).toEqual({ player: 1 + 1 + 1 + 1 + 1, rival: 2 });
  });

  it('FR-VRS-06.AC1 · 13 a 12, y en el juego 3 a 2: gana el primero 16 a 14', () => {
    const s = ok(matchStart('partida-01', 'classic'));
    const end = matchAfterGame({ ...s, points: { player: 13, rival: 12 } }, { player: 3, rival: 2 });
    expect(end).toMatchObject({ status: 'finished', winner: 'player', points: { player: 16, rival: 14 } });
  });

  it('RULE-07 · si los dos pasan 15 empatados, se juega otro', () => {
    const s = ok(matchStart('partida-01', 'classic'));
    const next = matchAfterGame({ ...s, points: { player: 14, rival: 14 } }, { player: 2, rival: 2 });
    expect(next.status).toBe('playing');
    expect(next.number).toBe(2);
    expect(next.dealer).not.toBe(s.dealer);
  });

  it('FR-VRS-07.AC1 · con cábalas, cada uno elige dos de seis y termina después del tercer juego', () => {
    let s = ok(matchStart('partida-01', 'charms'));
    expect(s.status).toBe('drafting');
    expect(s.pool).toHaveLength(6);
    const [a, b, cc, d] = s.pool;
    s = ok(matchPick(s, 'player', a!));
    expect(matchPick(s, 'rival', a!)).toEqual({ ok: false, error: 'NOT_OFFERED' });
    s = ok(matchPick(ok(matchPick(ok(matchPick(s, 'rival', b!)), 'player', cc!)), 'rival', d!));
    expect(s.status).toBe('playing');
    expect(s.picks).toEqual({ player: [a, cc], rival: [b, d] });
    s = matchAfterGame(matchAfterGame({ ...s, points: { player: 100, rival: 50 } }, { player: 0, rival: 0 }), { player: 0, rival: 0 });
    expect(s.status).toBe('playing');
    s = matchAfterGame(s, { player: 0, rival: 30 });
    expect(s).toMatchObject({ status: 'finished', winner: 'player', number: 3 });
  });

  it('una jugada fuera de turno no cambia nada', () => {
    const s = ok(matchStart('partida-01', 'classic'));
    const waiting = s.game!.turn === 'player' ? 'rival' : 'player';
    const h = s.game!.hands[waiting][0]!;
    expect(matchApply(s, { type: 'drop', side: waiting, hand_card: `${h.suit}-${h.rank}` })).toEqual({ ok: false, error: 'NOT_YOUR_TURN' });
  });

  it('se juega entera con la misma semilla igual', () => {
    const play = () => {
      let s = ok(matchStart('partida-01', 'classic'));
      for (let i = 0; i < 2000 && s.status === 'playing'; i++) {
        s = ok(matchApply(s, rivalMove(s.game!, s.game!.turn)));
      }
      return s;
    };
    const a = play();
    expect(a.status).toBe('finished');
    expect(play()).toEqual(a);
  });
});
