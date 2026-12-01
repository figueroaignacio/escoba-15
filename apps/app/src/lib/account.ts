// La cuenta: Supabase local (ADR-06). Link por mail con PKCE, perfil, progreso en la nube, borrado
// y el envío al ranking, que espera si no hay conexión (FR-RNK-05).
// @spec FR-ACC-01 FR-ACC-02 FR-ACC-03 FR-ACC-04 FR-ACC-05 FR-ACC-06 FR-RNK-02 FR-RNK-05
import { createClient, type Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { freshProgress, mergeProgress, useProgress, type Progress, type Submission } from './progress';

const URL = import.meta.env.VITE_SUPABASE_URL ?? 'http://127.0.0.1:55421';
/** La clave pública del Supabase local: es la misma en cualquier instalación local, no es secreta. */
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH';

export const supabase = createClient(URL, KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true } });

export interface Profile {
  id: string;
  name: string;
  nickname: string;
  deleted_at: string | null;
}

export interface Account {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  /** Restauró una cuenta borrada al entrar (FR-ACC-06.AC2). */
  restored: boolean;
  reloadProfile: () => Promise<void>;
}

export const NICKNAME = /^[A-Za-z0-9_]{3,16}$/;

export async function sendLink(email: string): Promise<'ok' | 'INVALID_EMAIL' | 'TOO_MANY_REQUESTS' | 'OFFLINE'> {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'INVALID_EMAIL';
  try {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
    if (!error) return 'ok';
    return error.status === 429 ? 'TOO_MANY_REQUESTS' : 'INVALID_EMAIL';
  } catch {
    return 'OFFLINE';
  }
}

export async function nicknameAvailable(nickname: string): Promise<boolean> {
  const { data } = await supabase.rpc('nickname_available', { candidate: nickname });
  return data === true;
}

export async function saveProfile(id: string, name: string, nickname: string, isNew: boolean): Promise<'ok' | 'NICKNAME_TAKEN' | 'INVALID_NICKNAME'> {
  if (!NICKNAME.test(nickname) || !name.trim()) return 'INVALID_NICKNAME';
  if (!(await nicknameAvailable(nickname))) return 'NICKNAME_TAKEN';
  const q = isNew ? supabase.from('profiles').insert({ id, name: name.trim(), nickname }) : supabase.from('profiles').update({ name: name.trim(), nickname }).eq('id', id);
  const { error } = await q;
  if (error) return error.code === '23505' ? 'NICKNAME_TAKEN' : 'INVALID_NICKNAME';
  return 'ok';
}

export async function deleteAccount(confirm: string): Promise<'ok' | 'CONFIRMATION_MISMATCH'> {
  const { error } = await supabase.rpc('delete_account', { confirm });
  if (error) return 'CONFIRMATION_MISMATCH';
  await supabase.auth.signOut();
  return 'ok';
}

/** La semilla de una corrida que va al ranking; null sin conexión o sin cuenta (SEC-01). */
export async function requestRunSeed(): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke('run-seed', { body: {} });
    return error ? null : (data?.seed ?? null);
  } catch {
    return null;
  }
}

export interface SubmitResult {
  board: string;
  score: number;
  best: number;
  rank: number;
}

/** Manda un juego terminado: 'retry' si no hubo conexión, para volver a probar después. */
export async function submit(s: Submission): Promise<SubmitResult | 'retry' | 'rejected'> {
  try {
    const { data, error } = await supabase.functions.invoke('submit-score', { body: s });
    if (!error) return data as SubmitResult;
    const status = (error as { context?: Response }).context?.status ?? 0;
    return status >= 400 && status < 500 ? 'rejected' : 'retry';
  } catch {
    return 'retry';
  }
}

export interface BoardRow {
  rank: number;
  nickname: string | null;
  score: number;
  mine: boolean;
}

export async function getBoard(board: string): Promise<BoardRow[] | null> {
  try {
    const { data, error } = await supabase.rpc('get_board', { board_id: board });
    return error ? null : (data as BoardRow[]);
  } catch {
    return null;
  }
}

/** La sesión, el perfil y la sincronización del progreso con la nube (FR-ACC-03). */
export function useAccount(): Account {
  const { progress, replace, onSave, update } = useProgress();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [restored, setRestored] = useState(false);
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  const synced = useRef<string | null>(null);

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null);
      return;
    }
    const { data } = await supabase.from('profiles').select('id, name, nickname, deleted_at').eq('id', s.user.id).maybeSingle();
    let p = (data as Profile | null) ?? null;
    if (p?.deleted_at) {
      const { data: ok } = await supabase.rpc('restore_account');
      if (ok) {
        p = { ...p, deleted_at: null };
        setRestored(true);
      }
    }
    setProfile(p);
  }, []);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        return loadProfile(data.session);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === 'SIGNED_OUT') {
        synced.current = null;
        replace(freshProgress()); // FR-ACC-05
      }
      void loadProfile(s);
    });
    // Limpia el ?code= del link del mail después de canjearlo.
    if (new URLSearchParams(window.location.search).has('code')) window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    return () => sub.subscription.unsubscribe();
  }, [loadProfile, replace]);

  // Al entrar con perfil: junta el progreso del dispositivo con el de la nube y sube cada guardado.
  useEffect(() => {
    if (!session || !profile || synced.current === session.user.id) return;
    synced.current = session.user.id;
    const uid = session.user.id;
    void (async () => {
      const { data } = await supabase.from('progress').select('data').eq('player_id', uid).maybeSingle();
      const local = progressRef.current;
      const cloud = (data?.data as Progress | undefined) ?? null;
      const merged = local.owner === uid ? (cloud && cloud.updatedAt > local.updatedAt ? cloud : local) : mergeProgress(cloud ?? { ...freshProgress(), settings: local.settings }, local, uid);
      replace(merged);
      await supabase.from('progress').upsert({ player_id: uid, data: merged, updated_at: new Date().toISOString() });
    })();
    let timer: number | undefined;
    onSave((p) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void supabase.from('progress').upsert({ player_id: uid, data: p, updated_at: new Date().toISOString() }), 800);
    });
    return () => onSave(null);
  }, [session, profile, replace, onSave]);

  // Manda al ranking lo que quedó pendiente, al entrar y cada vez que vuelve la conexión (FR-RNK-05).
  useEffect(() => {
    if (!session || !profile) return;
    const flush = async () => {
      const queue = progressRef.current.pending;
      if (!queue.length) return;
      const keep: Submission[] = [];
      for (const s of queue) if ((await submit(s)) === 'retry') keep.push(s);
      update((p) => ({ ...p, pending: keep }));
    };
    void flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, [session, profile, progress.pending.length, update]);

  return { ready, session, profile, restored, reloadProfile: () => loadProfile(session) };
}
