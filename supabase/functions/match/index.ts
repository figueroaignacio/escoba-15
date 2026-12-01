// match: la partida online (versus F2 a F5). El servidor reparte y valida cada jugada con el motor, y
// a cada lado le manda solo su vista (FR-VRS-05, SEC-03). El anfitrión juega como "player".
import { matchApply, matchPick, matchStart, type MatchMode, type MatchState } from '../_shared/game/match.ts';
import type { CharmSlug } from '../_shared/game/score.ts';
import type { Move, Side } from '../_shared/game/state.ts';
import { view } from '../_shared/game/view.ts';
import { admin, cors, fail, json, randomSeed, userOf } from '../_shared/http.ts';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_HOURS = 24; // DEC-01
const GONE_MS = 60_000; // FR-VRS-08

type Row = {
  id: string; mode: MatchMode; host: string; guest: string | null; host_name: string; guest_name: string | null;
  status: string; version: number; winner: string | null; host_seen: string; guest_seen: string | null;
};

const code = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => LETTERS[b % LETTERS.length]).join('');
const other = (s: Side): Side => (s === 'player' ? 'rival' : 'player');
const sideOf = (m: Row, uid: string): Side | null => (m.host === uid ? 'player' : m.guest === uid ? 'rival' : null);

async function load(id: string) {
  const { data: m } = await admin.from('matches').select('*').eq('id', id).maybeSingle();
  const { data: st } = await admin.from('match_states').select('state').eq('match_id', id).maybeSingle();
  return { m: m as Row | null, st: (st?.state ?? null) as MatchState | null };
}

/** Guarda el estado y avisa por Realtime con la versión nueva (ADR-08). */
async function save(m: Row, st: MatchState) {
  await admin.from('match_states').upsert({ match_id: m.id, state: st });
  const status = st.status === 'finished' ? 'finished' : 'playing';
  const winner = st.winner === 'draw' ? 'draw' : st.winner === 'player' ? 'host' : st.winner === 'rival' ? 'guest' : null;
  await admin.from('matches').update({ version: m.version + 1, status, winner, score_host: st.points.player, score_guest: st.points.rival }).eq('id', m.id);
}

async function begin(m: Row) {
  const r = matchStart(randomSeed(), m.mode);
  if (!r.ok) throw new Error(r.error);
  await save(m, r.state);
}

/** Lo que ve un lado: su mano, cuántas tiene el otro, lo levantado y la última jugada. */
function viewFor(m: Row, st: MatchState | null, side: Side) {
  const o = other(side);
  const rel = (s: Side | 'draw' | null) => (s === 'draw' ? 'draw' : s === null ? null : s === side ? 'me' : 'other');
  const winner = m.winner === 'draw' ? 'draw' : m.winner === 'host' ? rel('player') : m.winner === 'guest' ? rel('rival') : null;
  const g = st?.game ?? null;
  const last = g?.moves.at(-1) ?? null;
  return {
    id: m.id, mode: m.mode, status: m.status, version: m.version, side, winner,
    names: { me: side === 'player' ? m.host_name : m.guest_name, other: side === 'player' ? m.guest_name : m.host_name },
    points: st ? { me: st.points[side], other: st.points[o] } : { me: 0, other: 0 },
    number: st?.number ?? 1,
    drafting: st?.status === 'drafting',
    pool: st?.pool ?? [],
    picks: st ? { me: st.picks[side], other: st.picks[o] } : { me: [], other: [] },
    game: g ? { ...view(g, side), captured: g.captured, moves: g.moves.length } : null,
    last: last ? { by: last.side === side ? 'me' : 'other', type: last.type, hand_card: last.hand_card, table_cards: last.type === 'capture' ? last.table_cards : [] } : null,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const me = await userOf(req);
  if (!me) return fail('NOT_SIGNED_IN', 401);
  const uid = me.user.id;
  const body = await req.json().catch(() => ({}));
  const action = body.action as string;
  const name = String(body.name ?? me.nickname).slice(0, 16) || me.nickname;

  if (action === 'create') {
    const mode: MatchMode = body.mode === 'charms' ? 'charms' : 'classic';
    const { data: m, error } = await admin.from('matches').insert({ mode, host: uid, host_name: name }).select('*').single();
    if (error) return fail('SERVER_ERROR', 500);
    const c = code();
    await admin.from('invitations').insert({ code: c, match_id: m.id, expires_at: new Date(Date.now() + INVITE_HOURS * 3_600_000).toISOString() });
    return json({ id: m.id, code: c });
  }

  if (action === 'join') {
    const c = String(body.code ?? '').toUpperCase();
    const { data: inv } = await admin.from('invitations').select('*').eq('code', c).maybeSingle();
    if (!inv || inv.status !== 'pending') return fail('CODE_EXPIRED');
    if (new Date(inv.expires_at).getTime() < Date.now()) {
      await admin.from('invitations').update({ status: 'expired' }).eq('code', c);
      return fail('CODE_EXPIRED');
    }
    const { m } = await load(inv.match_id);
    if (!m) return fail('CODE_EXPIRED');
    if (m.host === uid) return fail('OWN_MATCH');
    if (m.guest || m.status !== 'waiting_for_opponent') return fail('MATCH_FULL');
    await admin.from('matches').update({ guest: uid, guest_name: name, guest_seen: new Date().toISOString() }).eq('id', m.id);
    await admin.from('invitations').update({ status: 'accepted' }).eq('code', c);
    await begin({ ...m, guest: uid, guest_name: name });
    return json({ id: m.id });
  }

  if (action === 'find') {
    const mode: MatchMode = body.mode === 'charms' ? 'charms' : 'classic';
    const { data: mine } = await admin.from('match_queue').select('*').eq('player_id', uid).maybeSingle();
    if (mine?.match_id) {
      await admin.from('match_queue').delete().eq('player_id', uid);
      return json({ id: mine.match_id });
    }
    const { data: rival } = await admin.from('match_queue').select('*').eq('mode', mode).is('match_id', null).neq('player_id', uid).order('created_at').limit(1).maybeSingle();
    if (rival) {
      const { data: m } = await admin.from('matches').insert({ mode, host: rival.player_id, host_name: rival.name, guest: uid, guest_name: name, guest_seen: new Date().toISOString() }).select('*').single();
      await admin.from('match_queue').update({ match_id: m.id }).eq('player_id', rival.player_id);
      await admin.from('match_queue').delete().eq('player_id', uid);
      await begin(m as Row);
      return json({ id: m.id });
    }
    await admin.from('match_queue').upsert({ player_id: uid, mode, name, match_id: null });
    return json({ queued: true });
  }

  if (action === 'unqueue') {
    await admin.from('match_queue').delete().eq('player_id', uid);
    return json({ ok: true });
  }

  const id = String(body.id ?? '');
  const { m, st } = await load(id);
  if (!m) return fail('NOT_IN_MATCH', 404);
  const side = sideOf(m, uid);
  if (!side) return fail('NOT_IN_MATCH', 403);

  // Cada pedido es también un latido; si el otro no late hace 60 s, la partida es de quien quedó.
  const seenCol = side === 'player' ? 'host_seen' : 'guest_seen';
  await admin.from('matches').update({ [seenCol]: new Date().toISOString() }).eq('id', id);
  const otherSeen = side === 'player' ? m.guest_seen : m.host_seen;
  if (m.status === 'playing' && otherSeen && Date.now() - new Date(otherSeen).getTime() > GONE_MS) {
    await admin.from('matches').update({ status: 'abandoned', winner: side === 'player' ? 'host' : 'guest', version: m.version + 1 }).eq('id', id);
    const { m: m2, st: st2 } = await load(id);
    return json(viewFor(m2!, st2, side));
  }

  if (action === 'view') return json(viewFor(m, st, side));

  if (action === 'cancel') {
    if (m.status !== 'waiting_for_opponent' || side !== 'player') return fail('MATCH_OVER');
    await admin.from('matches').update({ status: 'abandoned', version: m.version + 1 }).eq('id', id);
    return json({ ok: true });
  }

  if (action === 'leave') {
    if (m.status !== 'playing') return fail('MATCH_OVER');
    await admin.from('matches').update({ status: 'abandoned', winner: side === 'player' ? 'guest' : 'host', version: m.version + 1 }).eq('id', id);
    return json({ ok: true });
  }

  if (action === 'pick' || action === 'move') {
    if (m.status !== 'playing' || !st) return fail('MATCH_OVER');
    let r;
    if (action === 'pick') r = matchPick(st, side, body.charm as CharmSlug);
    else {
      const move = { ...(body.move as Move), side };
      if (st.game && st.game.turn !== side) return fail('NOT_YOUR_TURN');
      if (move.type === 'capture') move.table_cards = [...move.table_cards];
      r = matchApply(st, move);
    }
    if (!r.ok) return fail(r.error);
    await save(m, r.state);
    const { m: m2 } = await load(id);
    return json(viewFor(m2!, r.state, side));
  }

  return fail('UNKNOWN_ACTION');
});

