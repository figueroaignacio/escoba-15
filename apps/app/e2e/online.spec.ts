// Los criterios de CHG-002 con servidor: la cuenta, el ranking y la partida online, contra el
// Supabase local y sus funciones. Se saltean si el stack no está levantado.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { dailyApply, dailyRivalMove, dailyRivalStep, dailyStart } from '@escoba15/game/daily';
import { baDate as day, baMonday as monday } from '@escoba15/game/calendar';

const baDate = () => day(Date.now());
const baMonday = (d = new Date()) => monday(d.getTime());
import { openWith, progress } from './helpers.ts';
import { email, fn, linkFor, nick, rest, serverUp, signIn, tokenOf } from './server.ts';

// Un solo servidor local para todos: en serie, así una prueba no le mide la latencia a otra.
test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  test.skip(!(await serverUp()), 'Supabase local no está levantado: pnpm supabase:start y pnpm supabase:functions');
});

/** Las jugadas de un desafío entero de hoy, tirando siempre la primera carta. */
function dailyMoves(date = baDate()) {
  const s = dailyStart(date);
  if (!s.ok) throw new Error(s.error);
  let st = s.state;
  while (st.status === 'playing') {
    if (dailyRivalMove(st)) {
      st = (dailyRivalStep(st) as { state: typeof st }).state;
      continue;
    }
    const h = st.game.hands.player[0]!;
    st = (dailyApply(st, { type: 'drop', side: 'player', hand_card: `${h.suit}-${h.rank}` }) as { state: typeof st }).state;
  }
  return { moves: st.actions, score: st.score };
}

async function player(browser: Browser, who: string) {
  const ctx = await browser.newContext({ locale: 'es-AR' });
  const page = await ctx.newPage();
  const address = email(who);
  const nickname = nick(who);
  await openWith(page, '/', progress());
  await signIn(page, address, nickname);
  const { token, id } = await tokenOf(page);
  return { ctx, page, address, nickname, token, id };
}

test.describe('cuenta', () => {
  test('FR-ACC-01.AC1 · FR-ACC-02.AC2 · FR-ACC-03.AC1 · entra con el link, elige apodo y su progreso de invitado pasa a la nube', async ({ page, browser }) => {
    const address = email('nacho');
    const nickname = nick('el_nacho');
    await openWith(page, '/', progress({ decks: ['classic', 'fileteado'], stats: { runsWon: 3, runsFinished: 4, bestRun: 900, escobas: 5, streak: 2, level: 5 } }));
    await signIn(page, address, nickname);
    await expect(page.getByRole('link', { name: new RegExp(nickname) })).toBeVisible();
    // Otro dispositivo, con la misma cuenta: llega lo jugado como invitado.
    const other = await browser.newContext({ locale: 'es-AR' });
    const p2 = await other.newPage();
    await openWith(p2, '/', progress());
    await signIn(p2, address);
    await expect(p2.locator('dl div', { hasText: 'Corridas ganadas' })).toContainText('3');
    await p2.goto('/decks');
    await expect(p2.getByRole('button', { name: 'Elegir' })).toHaveCount(1);
    await other.close();
  });

  test('FR-ACC-01.AC2 · un link ya usado dice que venció y ofrece otro', async ({ page }) => {
    const address = email('reuso');
    await openWith(page, '/', progress());
    const link = await signIn(page, address, nick('reuso'));
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());
    await page.goto(link);
    await expect(page.getByText('Ese link ya no sirve. ¿Te mandamos otro?')).toBeVisible({ timeout: 10_000 });
  });

  test('FR-ACC-02.AC1 · un apodo tomado no se puede elegir', async ({ page, browser }) => {
    const a = await player(browser, 'tano');
    await openWith(page, '/', progress());
    await page.goto('/sign-in');
    const address = email('otro');
    await page.getByLabel('Mail').fill(address);
    await page.getByRole('button', { name: 'Mandame el link' }).click();
    await page.goto(await linkFor(address));
    await page.getByLabel('Nombre').fill('Otro');
    await page.getByLabel('Apodo, lo que ven los demás').fill(a.nickname);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Ese apodo ya está tomado')).toBeVisible();
    await a.ctx.close();
  });

  test('FR-ACC-04.AC1 · FR-ACC-05.AC1 · cambia el apodo, y al salir queda como invitado sin lo de la cuenta', async ({ browser }) => {
    const a = await player(browser, 'cambia');
    await a.page.goto('/settings');
    await a.page.getByRole('button', { name: 'Editar' }).click();
    const nuevo = nick('nuevo');
    await a.page.getByLabel('Apodo, lo que ven los demás').fill(nuevo);
    await a.page.getByRole('button', { name: 'Guardar' }).click();
    await expect(a.page.getByText(nuevo)).toBeVisible();
    await a.page.getByRole('button', { name: 'Salir' }).click();
    await expect(a.page.getByRole('link', { name: 'Entrar' })).toBeVisible(); // la sesión ya se cerró
    await a.page.goto('/');
    await expect(a.page.getByRole('link', { name: 'Entrar' })).toBeVisible();
    await expect(a.page.locator('dl div', { hasText: 'Corridas ganadas' })).toContainText('0');
    await a.ctx.close();
  });

  test('FR-ACC-06.AC1 · AC2 · FR-RNK-04.AC1 · borrar la saca del ranking, y volver antes de 30 días la recupera', async ({ browser }) => {
    const a = await player(browser, 'borra');
    const d = dailyMoves();
    expect((await fn('submit-score', { kind: 'daily', date: baDate(), moves: d.moves }, a.token)).status).toBe(200);
    // Con la sesión del jugador, la tabla trae su fila aunque esté más abajo de los 50 (FR-RNK-03).
    const board = () => rest('/rest/v1/rpc/get_board', { body: { board_id: `daily:${baDate()}` }, token: a.token }).then((r) => (r.data as { nickname: string }[]).map((x) => x.nickname));
    expect(await board()).toContain(a.nickname);
    await a.page.goto('/settings');
    await a.page.getByRole('button', { name: 'Borrar', exact: true }).click();
    await a.page.getByLabel(/Escribí tu apodo/).fill(a.nickname);
    await a.page.getByRole('dialog').getByRole('button', { name: 'Borrar' }).click();
    await expect(a.page.getByRole('link', { name: 'Entrar' }).first()).toBeVisible({ timeout: 10_000 });
    expect(await board()).not.toContain(a.nickname);
    await signIn(a.page, a.address);
    await expect(a.page.getByRole('link', { name: new RegExp(a.nickname) })).toBeVisible({ timeout: 10_000 });
    expect(await board()).toContain(a.nickname);
    await a.ctx.close();
  });

  test('FR-ACC-07.AC1 · a los 30 días se borra: sin mail ni apodo, y sus puntajes dicen jugador anónimo', async ({ browser }) => {
    const a = await player(browser, 'viejo');
    const d = dailyMoves();
    await fn('submit-score', { kind: 'daily', date: baDate(), moves: d.moves }, a.token);
    await rest(`/rest/v1/profiles?id=eq.${a.id}`, { method: 'PATCH', body: { deleted_at: new Date(Date.now() - 31 * 86_400_000).toISOString() }, service: true });
    const erased = await rest('/rest/v1/rpc/erase_deleted_accounts', { body: {}, service: true });
    expect(erased.data).toBeGreaterThanOrEqual(1);
    const user = await rest(`/auth/v1/admin/users/${a.id}`, { service: true });
    expect(user.status).toBe(404);
    await a.page.goto('/ranking');
    await expect(a.page.getByText('jugador anónimo').first()).toBeVisible();
    await a.ctx.close();
  });

  test('NFR-ACC-01.AC1 · un jugador no ve las corridas ni el perfil de otro', async ({ browser }) => {
    const a = await player(browser, 'uno');
    const b = await player(browser, 'dos');
    await expect.poll(async () => (await rest(`/rest/v1/progress?player_id=eq.${b.id}`, { token: b.token })).data.length).toBe(1);
    expect((await rest(`/rest/v1/progress?player_id=eq.${b.id}`, { token: a.token })).data).toEqual([]);
    expect((await rest(`/rest/v1/profiles?id=eq.${b.id}`, { token: a.token })).data).toEqual([]);
    expect((await rest('/rest/v1/match_states', { token: a.token })).data).toEqual([]);
    await a.ctx.close();
    await b.ctx.close();
  });
});

test.describe('ranking', () => {
  test('FR-RNK-01.AC1 · una corrida del domingo a las 23:30 de Buenos Aires va a la semana que termina ese domingo', () => {
    expect(baMonday(new Date('2026-12-07T02:30:00Z'))).toBe('2026-11-30'); // domingo 6 a las 23:30 en Buenos Aires
    expect(baMonday(new Date('2026-12-07T03:30:00Z'))).toBe('2026-12-07'); // ya es lunes 7
  });

  test('FR-RNK-02.AC1 · AC2 · NFR-RNK-01.AC1 · el servidor rehace el juego, ignora el puntaje del cliente y guarda el mejor', async ({ browser }) => {
    const a = await player(browser, 'rank');
    const d = dailyMoves();
    const first = await fn('submit-score', { kind: 'daily', date: baDate(), moves: d.moves, score: 9999 }, a.token);
    expect(first.data).toMatchObject({ score: d.score, best: d.score });
    const partial = await fn('submit-score', { kind: 'daily', date: baDate(), moves: d.moves.slice(0, 3) }, a.token);
    expect(partial).toMatchObject({ status: 400, data: { error: 'INVALID_GAME' } });
    const closed = await fn('submit-score', { kind: 'daily', date: '2020-01-01', moves: d.moves }, a.token);
    expect(closed.data).toEqual({ error: 'BOARD_CLOSED' });
    const again = await fn('submit-score', { kind: 'daily', date: baDate(), moves: d.moves }, a.token);
    expect(again.data.best).toBe(d.score);
    // Una corrida: sin semilla del servidor no entra.
    const fake = await fn('submit-score', { kind: 'run', seed: 'inventada', deck: 'classic', actions: [] }, a.token);
    expect(fake.data).toEqual({ error: 'INVALID_GAME' });
    await a.ctx.close();
  });

  test('FR-RNK-03.AC1 · con 60 puntajes y el suyo en el 55, ve los 50 primeros y su fila', async ({ browser }) => {
    const a = await player(browser, 'cola');
    const board = `weekly:${baMonday()}`;
    const { data: top } = await rest('/rest/v1/rpc/get_board', { body: { board_id: board } });
    const floor = 1_000_000 + (top[0]?.score ?? 0);
    await rest('/rest/v1/ranking_entries', { body: Array.from({ length: 54 }, (_, i) => ({ player_id: null, board, score: floor + 100 + i })), service: true });
    await rest('/rest/v1/ranking_entries', { body: { player_id: a.id, board, score: floor + 50 }, service: true });
    await a.page.goto('/ranking');
    await a.page.getByRole('tab', { name: 'Esta semana' }).click();
    const rows = a.page.getByRole('tabpanel').locator('tbody tr');
    await expect(rows).toHaveCount(51);
    await expect(a.page.locator('tr[aria-current="true"]')).toContainText(a.nickname);
    await expect(a.page.locator('tr[aria-current="true"]')).toContainText('55');
    await a.ctx.close();
  });

  test('FR-RNK-05.AC1 · sin conexión, el desafío terminado entra al ranking cuando vuelve la conexión', async ({ browser }) => {
    const a = await player(browser, 'subte');
    await a.page.goto('/daily');
    await expect(a.page.getByText(/Regla de hoy/)).toBeVisible();
    await a.ctx.setOffline(true);
    const done = a.page.getByRole('heading', { name: /^Hiciste/ });
    for (let i = 0; i < 30 && !(await done.isVisible()); i++) {
      const first = a.page.getByRole('group', { name: 'Tu mano' }).getByRole('button').first();
      await expect(first.or(done)).toBeVisible();
      if (await done.isVisible()) break;
      await expect(first).toBeEnabled({ timeout: 5000 });
      await first.click();
      await a.page.getByRole('button', { name: 'Tirar a la mesa' }).click();
    }
    await expect(done).toBeVisible({ timeout: 10_000 });
    await expect.poll(() => a.page.evaluate(() => JSON.parse(localStorage.getItem('escoba15:progress')!).pending.length)).toBe(1);
    await a.ctx.setOffline(false);
    await a.page.evaluate(() => window.dispatchEvent(new Event('online')));
    await expect.poll(async () => (await rest('/rest/v1/rpc/get_board', { body: { board_id: `daily:${baDate()}` }, token: a.token })).data.map((x: { nickname: string }) => x.nickname), { timeout: 15_000 }).toContain(a.nickname);
    await a.ctx.close();
  });
});

test.describe('online', () => {
  async function pair(browser: Browser) {
    const a = await player(browser, 'ana');
    const b = await player(browser, 'beto');
    await a.page.goto('/versus');
    await a.page.getByRole('button', { name: 'Armar partida' }).click();
    await expect(a.page.getByText('Tu código')).toBeVisible();
    const code = (await a.page.locator('p.tracking-\\[0\\.3em\\]').innerText()).trim();
    await b.page.goto('/versus');
    await b.page.getByLabel('Entrar con código').fill(code);
    await b.page.getByRole('button', { name: 'Entrar', exact: true }).click();
    const id = await b.page.waitForURL(/\/match\//).then(() => b.page.url().split('/').pop()!);
    return { a, b, code, id };
  }
  const handOf = (p: Page) => p.getByRole('group', { name: 'Tu mano' }).getByRole('button');

  test('FR-VRS-02.AC1 · FR-VRS-03.AC1 · FR-VRS-05.AC1 · AC2 · NFR-VRS-01.AC1 · armar con código, jugar y que el otro vea la jugada al toque', async ({ browser }) => {
    const { a, b, code, id } = await pair(browser);
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    await expect(handOf(a.page)).toHaveCount(3, { timeout: 10_000 });
    await expect(handOf(b.page)).toHaveCount(3);
    // FR-VRS-05.AC2: la vista de cada uno no trae la mano del otro.
    const va = (await fn('match', { action: 'view', id }, a.token)).data;
    expect(Object.keys(va.game)).not.toContain('hands');
    expect(JSON.stringify(va)).not.toContain(JSON.stringify((await fn('match', { action: 'view', id }, b.token)).data.game.hand));
    // FR-VRS-05.AC1: fuera de turno, NOT_YOUR_TURN y nada cambia.
    const [mine, theirs] = va.game.turn === va.side ? [a, b] : [b, a];
    const waiting = (await fn('match', { action: 'view', id }, theirs.token)).data;
    const bad = await fn('match', { action: 'move', id, move: { type: 'drop', hand_card: `${waiting.game.hand[0].suit}-${waiting.game.hand[0].rank}` } }, theirs.token);
    expect(bad.data).toEqual({ error: 'NOT_YOUR_TURN' });
    // NFR-VRS-01: cada jugada le llega al otro en menos de 500 ms.
    const play = async (from: Page, to: Page) => {
      const before = await to.getByRole('group', { name: 'La mesa' }).getByRole('button').count();
      await expect(handOf(from).first()).toBeEnabled({ timeout: 5000 });
      await handOf(from).first().click();
      const t0 = Date.now();
      await from.getByRole('button', { name: 'Tirar a la mesa' }).click();
      await expect(to.getByRole('group', { name: 'La mesa' }).getByRole('button')).toHaveCount(before + 1, { timeout: 5000 });
      return Date.now() - t0;
    };
    const first = await play(mine.page, theirs.page);
    await expect(theirs.page.getByText(/tiró el/)).toBeVisible();
    const second = await play(theirs.page, mine.page);
    console.log(`la primera jugada tardó ${first} ms en verse del otro lado; la segunda, ${second} ms`);
    expect(first).toBeLessThan(500);
    expect(second).toBeLessThan(500);
    await a.ctx.close();
    await b.ctx.close();
  });

  test('FR-VRS-03.AC2 · un código vencido dice que venció', async ({ browser }) => {
    const a = await player(browser, 'vence');
    const b = await player(browser, 'tarde');
    const made = (await fn('match', { action: 'create', mode: 'classic' }, a.token)).data;
    await rest(`/rest/v1/invitations?code=eq.${made.code}`, { method: 'PATCH', body: { expires_at: new Date(Date.now() - 25 * 3_600_000).toISOString() }, service: true });
    await b.page.goto('/versus');
    await b.page.getByLabel('Entrar con código').fill(made.code);
    await b.page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(b.page.getByText('Ese código venció o ya se usó')).toBeVisible();
    await a.ctx.close();
    await b.ctx.close();
  });

  test('FR-VRS-04.AC1 · dos que buscan rival en clásica quedan en la misma partida', async ({ browser }) => {
    const a = await player(browser, 'busca');
    const b = await player(browser, 'busca');
    await fn('match', { action: 'unqueue' }, a.token);
    await a.page.goto('/versus');
    await a.page.getByRole('button', { name: 'Buscar rival' }).click();
    await expect(a.page.getByText('Esperando rival…')).toBeVisible();
    await b.page.goto('/versus');
    await b.page.getByRole('button', { name: 'Buscar rival' }).click();
    await b.page.waitForURL(/\/match\//);
    await a.page.waitForURL(/\/match\//, { timeout: 10_000 });
    expect(a.page.url().split('/').pop()).toBe(b.page.url().split('/').pop());
    await a.ctx.close();
    await b.ctx.close();
  });

  test('FR-VRS-08.AC1 · si uno no vuelve en 60 segundos, la partida queda abandonada y gana el otro', async ({ browser }) => {
    const { a, b, id } = await pair(browser);
    await a.ctx.close(); // se va sin avisar
    await rest(`/rest/v1/matches?id=eq.${id}`, { method: 'PATCH', body: { host_seen: new Date(Date.now() - 61_000).toISOString() }, service: true });
    const v = (await fn('match', { action: 'view', id }, b.token)).data;
    expect(v).toMatchObject({ status: 'abandoned', winner: 'me' });
    await expect(b.page.getByText(/^Ganó /)).toBeVisible({ timeout: 15_000 });
    await b.ctx.close();
  });
});
