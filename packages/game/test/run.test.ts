import { describe, expect, it } from 'vitest';
import { RIVALS, runApply, runReplay, runRivalMove, runRivalStep, runStart, type RunAction, type RunState } from '../src/run.ts';
import { c, position } from './fixtures.ts';

const ok = (r: { ok: true; state: RunState } | { ok: false; error: string }) => {
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
const playing = (s: RunState) => ok(runApply(s, { type: 'play' }));
/** Una ronda en juego con una posición armada a mano. */
function withGame(s: RunState, game: ReturnType<typeof position>, score = 0): RunState {
  const rounds = s.rounds.map((r, i) => (i === s.round - 1 ? { ...r, score } : r));
  return { ...s, game, rounds };
}
/** Gana la ronda actual de un saque. */
function winRound(s: RunState, stock = 12): RunState {
  const st = Array.from({ length: stock }, (_, i) => c('sword', ((i % 6) + 1) as 1));
  const g = position({ table: [c('cup', 5), c('club', 3)], hands: { player: [c('gold', 7), c('cup', 1)], rival: [c('cup', 2)] }, stock: st });
  const target = s.rounds[s.round - 1]!.target;
  return ok(runApply(withGame(playing(s), g, target - 1), { type: 'move', move: { type: 'capture', side: 'player', hand_card: 'gold-7', table_cards: ['cup-5', 'club-3'] } }));
}

describe('run · la corrida', () => {
  it('FR-RUN-01.AC1 · empieza con $ 4, ronda 1 contra Tano Ricci en Boedo, meta 250', () => {
    const s = runStart('corrida-01', 'classic');
    expect(s).toMatchObject({ status: 'in_progress', money: 4, round: 1, phase: 'route', deck: 'classic' });
    expect(RIVALS[0]).toMatchObject({ name: 'Tano Ricci', neighborhood: 'Boedo', target: 250, rule: 'boedo' });
    expect(s.rounds[0]).toMatchObject({ order: 1, target: 250, status: 'playing', score: 0 });
  });

  it('FR-RUN-02.AC1 · con Boedo ganado, el próximo es La Negra Funes, meta 450', () => {
    const s = ok(runApply(winRound(runStart('r', 'classic')), { type: 'next' }));
    expect(s.rounds[0]!.status).toBe('target_reached');
    expect(s.round).toBe(2);
    expect(s.rounds[1]).toMatchObject({ order: 2, target: 450 });
    expect(s.phase).toBe('route');
  });

  it('FR-RUN-05.AC1 · con 240 de 250, una levantada que llega termina la ronda ganada aunque queden cartas', () => {
    const s = winRound(runStart('r', 'classic'));
    expect(s.rounds[0]!.status).toBe('target_reached');
    expect(s.game!.stock.length).toBeGreaterThan(0);
    expect(s.phase).toBe('fair');
  });

  it('FR-RUN-05.AC2 · con 100 de 250 y el mazo terminado, la corrida queda perdida', () => {
    const g = position({ table: [c('cup', 12)], hands: { player: [c('cup', 11)] } });
    const s = ok(runApply(withGame(playing(runStart('r', 'classic')), g, 100), { type: 'move', move: { type: 'drop', side: 'player', hand_card: 'cup-11' } }));
    expect(s.status).toBe('lost');
    expect(s.rounds[0]!.status).toBe('deck_exhausted');
    expect(s.phase).toBe('over');
  });

  it('hoja 5 · lo que se lleva al final suma como levantada, sin escoba', () => {
    const g = position({ table: [c('cup', 12)], hands: { player: [c('cup', 11)] }, last_capturer: 'player' });
    const s = ok(runApply(withGame(playing(runStart('r', 'classic')), g, 0), { type: 'move', move: { type: 'drop', side: 'player', hand_card: 'cup-11' } }));
    expect(s.rounds[0]!.score).toBe(20);
  });

  it('FR-RUN-06.AC1 · gana con 2 escobas y 12 cartas en el mazo: cobra $ 9', () => {
    let s = playing(runStart('r', 'classic'));
    s = { ...s, rounds: s.rounds.map((r, i) => (i === 0 ? { ...r, escobas: 1 } : r)) };
    const before = s.money;
    const after = winRound({ ...s, phase: 'route' });
    expect(after.payout).toMatchObject({ base: 5, escobas: 2, stock: 2, charms: 0, total: 9 });
    expect(after.money).toBe(before + 9);
  });

  it('FR-RUN-07.AC1 · sin plata, comprar falla con NOT_ENOUGH_MONEY', () => {
    const s = winRound(runStart('r', 'classic'));
    const poor = { ...s, money: 2 };
    expect(runApply(poor, { type: 'buy', charm: s.offers[0]! })).toEqual({ ok: false, error: 'NOT_ENOUGH_MONEY' });
  });

  it('FR-RUN-07.AC2 · compra Fernet a $ 6 y al venderlo recibe $ 3', () => {
    const s = { ...winRound(runStart('r', 'classic')), offers: ['fernet' as const, 'mate' as const, 'asado' as const], money: 10 };
    const bought = ok(runApply(s, { type: 'buy', charm: 'fernet' }));
    expect(bought.money).toBe(4);
    expect(bought.charms).toEqual([{ slug: 'fernet', paid: 6 }]);
    const sold = ok(runApply(bought, { type: 'sell', charm: 'fernet' }));
    expect(sold.money).toBe(7);
    expect(sold.charms).toEqual([]);
  });

  it('FR-RUN-07 · no compra una quinta cábala ni una que no está en la feria', () => {
    const s = { ...winRound(runStart('r', 'classic')), money: 50 };
    const full = { ...s, charms: (['mate', 'asado', 'bandoneon', 'choripan'] as const).map((slug) => ({ slug, paid: 4 })), offers: ['fernet' as const] };
    expect(runApply(full, { type: 'buy', charm: 'fernet' })).toEqual({ ok: false, error: 'CHARMS_FULL' });
    expect(runApply({ ...s, offers: ['mate'] }, { type: 'buy', charm: 'obelisco' })).toEqual({ ok: false, error: 'NOT_OFFERED' });
  });

  it('FR-RUN-07.AC3 · renovar cuesta $ 2 y trae tres puestos nuevos sin cábalas propias', () => {
    const s = { ...winRound(runStart('r', 'classic')), money: 5, charms: [{ slug: 'mate' as const, paid: 4 }] };
    const r = ok(runApply(s, { type: 'renew' }));
    expect(r.money).toBe(3);
    expect(r.offers).toHaveLength(3);
    expect(r.offers).not.toContain('mate');
    expect(r.offers.some((o) => s.offers.includes(o))).toBe(false);
    expect(runApply({ ...s, money: 1 }, { type: 'renew' })).toEqual({ ok: false, error: 'NOT_ENOUGH_MONEY' });
  });

  it('FR-RUN-08.AC1 · ganar la cuarta ronda gana la corrida', () => {
    let s = runStart('r', 'classic');
    for (let i = 0; i < 3; i++) s = ok(runApply(winRound(s), { type: 'next' }));
    s = winRound(s);
    expect(s.status).toBe('won');
    expect(s.phase).toBe('over');
    expect(s.rounds.every((r) => r.status === 'target_reached')).toBe(true);
  });

  it('FR-RUN-11.AC1 · abandonar la deja abandoned, y después no acepta nada', () => {
    const s = ok(runApply(runStart('r', 'classic'), { type: 'abandon' }));
    expect(s.status).toBe('abandoned');
    expect(runApply(s, { type: 'play' })).toEqual({ ok: false, error: 'RUN_OVER' });
  });

  it('el rival juega en la ronda y su jugada se rehace igual', () => {
    let s = playing(runStart('corrida-01', 'classic'));
    const first = s.game!.hands.player[0]!;
    s = ok(runApply(s, { type: 'move', move: { type: 'drop', side: 'player', hand_card: `${first.suit}-${first.rank}` } }));
    const pending = runRivalMove(s);
    expect(pending?.side).toBe('rival');
    s = ok(runRivalStep(s));
    expect(s.game!.turn).toBe('player');
  });

  it('NFR-RUN-01.AC1 · la misma semilla y las mismas acciones dan la misma corrida, feria incluida', () => {
    const play = (): RunState => {
      let s = runStart('corrida-01', 'classic');
      const actions: RunAction[] = [{ type: 'play' }];
      s = ok(runApply(s, actions[0]!));
      for (let i = 0; i < 60 && s.phase === 'playing'; i++) {
        const h = s.game!.hands.player[0]!;
        s = ok(runApply(s, { type: 'move', move: { type: 'drop', side: 'player', hand_card: `${h.suit}-${h.rank}` } }));
        while (runRivalMove(s)) s = ok(runRivalStep(s));
      }
      return s;
    };
    const a = play();
    expect(play()).toEqual(a);
    expect(runReplay('corrida-01', 'classic', a.actions)).toEqual({ ok: true, state: a });
  });
});
