// Lo común de las Edge Functions: CORS, el usuario del pedido y el cliente con permisos de servidor.
import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
export const fail = (error: string, status = 400) => json({ error }, status);

/** El cliente del servidor: salta RLS, nunca sale del servidor (SEC-02). */
export const admin: SupabaseClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

/** El usuario del token del pedido, con su perfil activo; null si no hay cuenta. */
export async function userOf(req: Request): Promise<{ user: User; nickname: string } | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return null;
  const { data } = await admin.auth.getUser(token);
  if (!data.user) return null;
  const { data: profile } = await admin.from('profiles').select('nickname, deleted_at').eq('id', data.user.id).maybeSingle();
  if (!profile || profile.deleted_at) return null;
  return { user: data.user, nickname: profile.nickname };
}

export { baDate, baMonday } from './time.ts';

export const randomSeed = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
