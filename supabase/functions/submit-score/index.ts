// submit-score: rehace un desafío o una corrida con el motor y guarda solo ese puntaje (DEC-02, NFR-RNK-01).
import { dailyReplay } from '../_shared/game/daily.ts';
import { runReplay, type RunAction } from '../_shared/game/run.ts';
import type { Move } from '../_shared/game/state.ts';
import { admin, baDate, baMonday, cors, fail, json, userOf } from '../_shared/http.ts';

type Body = { kind: 'daily'; date: string; moves: Move[] } | { kind: 'run'; seed: string; deck: string; actions: RunAction[] };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const me = await userOf(req);
  if (!me) return fail('NOT_SIGNED_IN', 401);
  const body = (await req.json().catch(() => null)) as Body | null;
  if (!body) return fail('INVALID_GAME');

  let board: string;
  let score: number;
  if (body.kind === 'daily') {
    if (body.date !== baDate()) return fail('BOARD_CLOSED');
    const r = dailyReplay(body.date, body.moves ?? []);
    if (!r.ok || r.state.status !== 'finished') return fail('INVALID_GAME');
    board = `daily:${body.date}`;
    score = r.state.score;
  } else if (body.kind === 'run') {
    const { data: seed } = await admin.from('run_seeds').select('used').eq('seed', body.seed).eq('player_id', me.user.id).maybeSingle();
    if (!seed || seed.used) return fail('INVALID_GAME');
    const r = runReplay(body.seed, body.deck, body.actions ?? []);
    if (!r.ok || (r.state.status !== 'won' && r.state.status !== 'lost')) return fail('INVALID_GAME');
    await admin.from('run_seeds').update({ used: true }).eq('seed', body.seed);
    board = `weekly:${baMonday()}`;
    score = r.state.totalScore;
  } else return fail('INVALID_GAME');

  const { data: prev } = await admin.from('ranking_entries').select('score').eq('player_id', me.user.id).eq('board', board).maybeSingle();
  const best = Math.max(prev?.score ?? -1, score);
  if (!prev) await admin.from('ranking_entries').insert({ player_id: me.user.id, board, score });
  else if (score > prev.score) await admin.from('ranking_entries').update({ score, achieved_at: new Date().toISOString() }).eq('player_id', me.user.id).eq('board', board);
  const { count } = await admin.from('ranking_entries').select('id', { count: 'exact', head: true }).eq('board', board).gt('score', best);
  return json({ board, score, best, rank: (count ?? 0) + 1 });
});
