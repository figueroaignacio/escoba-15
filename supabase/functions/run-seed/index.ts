// run-seed: la semilla de una corrida que va al ranking. La da el servidor y no se conoce antes (SEC-01).
import { admin, cors, fail, json, randomSeed, userOf } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const me = await userOf(req);
  if (!me) return fail('NOT_SIGNED_IN', 401);
  const seed = randomSeed();
  const { error } = await admin.from('run_seeds').insert({ seed, player_id: me.user.id });
  if (error) return fail('SERVER_ERROR', 500);
  return json({ seed });
});
