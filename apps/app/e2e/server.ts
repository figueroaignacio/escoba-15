// Ayudas de los tests con servidor: Supabase local, el mail del link en Mailpit y las funciones.
import { expect, type Page } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const API = 'http://127.0.0.1:55421';
const MAILPIT = 'http://127.0.0.1:55424';
const ROOT = fileURLToPath(new URL('../../..', import.meta.url));

let cached: { ANON_KEY: string; SERVICE_ROLE_KEY: string } | null = null;
/** Las claves del stack local: las imprime la CLI; la de servicio solo la usan los tests. */
export function keys() {
  if (!cached) {
    const out = execFileSync('npx', ['supabase', 'status', '-o', 'json'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    cached = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
  }
  return cached!;
}

export async function serverUp(): Promise<boolean> {
  try {
    const r = await fetch(`${API}/auth/v1/health`, { headers: { apikey: keys().ANON_KEY } });
    return r.ok;
  } catch {
    return false;
  }
}

export const email = (who: string) => `${who}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@barrio.test`;
export const nick = (who: string) => `${who}${Math.floor(Math.random() * 1e6)}`.slice(0, 16);

/** El link del último mail para esta dirección. */
export async function linkFor(address: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`)).json();
    const id = list.messages?.[0]?.ID;
    if (id) {
      const msg = await (await fetch(`${MAILPIT}/api/v1/message/${id}`)).json();
      const url = String(msg.Text ?? msg.HTML).match(/https?:\/\/[^\s"<>)]+verify[^\s"<>)]+/)?.[0];
      if (url) return url.replace(/&amp;/g, '&');
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`no llegó el mail a ${address}`);
}

/** Entra con el link del mail y, la primera vez, elige nombre y apodo (account F1, F2). */
export async function signIn(page: Page, address: string, nickname?: string): Promise<string> {
  await page.goto('/#/entrar');
  await page.getByLabel('Mail').fill(address);
  // El servidor local a veces frena los mails cuando varios tests piden links juntos: se reintenta.
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Mandame el link' }).click();
    const sent = page.getByRole('heading', { name: 'Revisá tu mail' });
    await expect(sent.or(page.getByRole('alert'))).toBeVisible();
    if (await sent.isVisible()) break;
    await page.waitForTimeout(2000);
  }
  await expect(page.getByRole('heading', { name: 'Revisá tu mail' })).toBeVisible();
  const link = await linkFor(address);
  await page.goto(link);
  if (nickname) {
    await expect(page.getByRole('heading', { name: '¿Cómo te llamamos?' })).toBeVisible({ timeout: 10_000 });
    await page.getByLabel('Nombre').fill('Prueba');
    await page.getByLabel('Apodo, lo que ven los demás').fill(nickname);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText(nickname).first()).toBeVisible({ timeout: 10_000 });
  }
  return link;
}

/** El token de la sesión que guardó supabase-js en el navegador. */
export async function tokenOf(page: Page): Promise<{ token: string; id: string }> {
  return page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.startsWith('sb-') && x.endsWith('-auth-token'))!;
    const s = JSON.parse(localStorage.getItem(k)!);
    return { token: s.access_token as string, id: s.user.id as string };
  });
}

/** Un pedido a la API REST o RPC, con el token de un jugador o la clave de servicio. */
export async function rest(path: string, opts: { method?: string; body?: unknown; token?: string; service?: boolean } = {}) {
  const key = opts.service ? keys().SERVICE_ROLE_KEY : keys().ANON_KEY;
  const r = await fetch(`${API}${path}`, {
    method: opts.method ?? (opts.body ? 'POST' : 'GET'),
    headers: { apikey: key, Authorization: `Bearer ${opts.token ?? key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const text = await r.text();
  return { status: r.status, data: text ? JSON.parse(text) : null };
}

export const fn = (name: string, body: unknown, token: string) => rest(`/functions/v1/${name}`, { body, token });
