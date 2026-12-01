import { describe, expect, it } from 'vitest';
import { dailyApply, dailyReplay, dailyRivalMove, dailyRivalStep, dailySeed, dailyStart, dailyTwist, TWISTS, type DailyState } from '../src/daily.ts';

const ok = (r: { ok: true; state: DailyState } | { ok: false; error: string }) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};

describe('daily · el desafío del día', () => {
  it('FR-DLY-01.AC1 · la misma fecha da las mismas cartas a todos', () => {
    const a = ok(dailyStart('2026-12-02'));
    const b = ok(dailyStart('2026-12-02'));
    expect(a.game.hands.player).toEqual(b.game.hands.player);
    expect(dailySeed('2026-12-02')).toBe('daily:2026-12-02');
    expect(ok(dailyStart('2026-12-03')).game.hands.player).not.toEqual(a.game.hands.player);
  });

  it('FR-DLY-02.AC1 · dos fechas seguidas tienen reglas seguidas de la lista', () => {
    const i = TWISTS.indexOf(dailyTwist('2026-12-02'));
    expect(dailyTwist('2026-12-03')).toBe(TWISTS[(i + 1) % TWISTS.length]);
    expect(TWISTS).toHaveLength(7);
  });

  it('get_daily · INVALID_DATE', () => {
    expect(dailyStart('2 de diciembre')).toEqual({ ok: false, error: 'INVALID_DATE' });
  });

  it('se juega entero, suma puntos y se rehace igual desde las jugadas', () => {
    let s = ok(dailyStart('2026-12-02'));
    for (let i = 0; i < 60 && s.status === 'playing'; i++) {
      if (dailyRivalMove(s)) {
        s = ok(dailyRivalStep(s));
        continue;
      }
      const h = s.game.hands.player[0]!;
      s = ok(dailyApply(s, { type: 'drop', side: 'player', hand_card: `${h.suit}-${h.rank}` }));
    }
    expect(s.status).toBe('finished');
    expect(dailyReplay('2026-12-02', s.actions)).toEqual({ ok: true, state: s });
  });
});
