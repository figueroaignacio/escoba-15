// Los criterios de CHG-002 que corren sin servidor: tutorial, corrida, desafío, ajustes, barajas y
// dos personas en el mismo dispositivo. Contra la app real, con el progreso armado con el motor.
import { expect, test, type Page } from '@playwright/test';
import { runApply, runStart } from '@escoba15/game/run';
import { KEY, labelOf, openWith, progress, runAtFair, runLost, runWithCapture } from './helpers.ts';

const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
/** El texto de la barra de 15: la última región que se anuncia de la mesa. */
const status = (page: Page) => page.locator('section [aria-live="polite"]').last();
/** El cartel del paso del tutorial. */
const step = (page: Page) => page.locator('section [aria-live="polite"]').first();
const runOf = (r: { seed: string; actions: unknown[] }) => progress({ run: { seed: r.seed, deck: 'classic', actions: r.actions, ranked: false } });

test.describe('tutorial', () => {
  test('FR-TUT-01.AC1 · la primera vez ofrece aprender a jugar y saltear', async ({ page }) => {
    await openWith(page, '/', null);
    await expect(page.getByRole('dialog', { name: '¿Primera vez?' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Aprender a jugar' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Saltear' })).toBeVisible();
  });

  test('FR-TUT-02.AC1 · FR-TUT-03.AC1 · FR-TUT-03.AC2 · FR-TUT-04.AC1 · NFR-TUT-01.AC1 · los ocho pasos, con teclado, hasta el final', async ({ page }) => {
    await openWith(page, '/tutorial', progress({ tutorialDone: false }));
    await expect(page.getByText('Paso 1 de 8')).toBeVisible();
    // FR-TUT-02: las mismas cartas para todos: la mesa de prueba del PRD.
    for (const c of ['3 de oros, vale 3', '2 de espadas, vale 2', '6 de copas, vale 6', 'Sota de oros, vale 8']) await expect(page.getByRole('button', { name: c, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Seguir' }).click();
    await expect(page.getByText('Paso 2 de 8')).toBeVisible();
    // FR-TUT-03.AC2: otra carta no se elige y el mensaje lo repite.
    await page.getByRole('button', { name: '7 de oros, vale 7', exact: true }).click();
    await expect(step(page)).toContainText('Esa no.');
    await expect(page.getByRole('button', { name: '7 de oros, vale 7', exact: true })).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('1'); // NFR-TUT-01: con el teclado
    await expect(page.getByText('Paso 3 de 8')).toBeVisible();
    await page.getByRole('button', { name: '3 de oros, vale 3', exact: true }).click();
    await page.getByRole('button', { name: '2 de espadas, vale 2', exact: true }).click();
    await expect(page.getByText('Paso 4 de 8')).toBeVisible(); // FR-TUT-03.AC1
    await page.keyboard.press('Enter');
    await expect(page.getByText('Paso 5 de 8')).toBeVisible();
    await page.getByRole('button', { name: 'Sota de copas, vale 8', exact: true }).click();
    await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
    await expect(page.getByText('Paso 6 de 8')).toBeVisible();
    await expect(page.getByText('Paso 7 de 8')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: '7 de oros, vale 7', exact: true }).click();
    await page.getByRole('button', { name: '5 de copas, vale 5', exact: true }).click();
    await page.getByRole('button', { name: '3 de bastos, vale 3', exact: true }).click();
    await page.getByRole('button', { name: 'Levantar' }).click();
    await expect(page.getByText('¡ESCOBA!')).toBeVisible();
    await expect(page.getByText('Paso 8 de 8')).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: '1 de espadas, vale 1', exact: true }).click();
    await page.keyboard.press('t');
    // FR-TUT-04.AC1: queda hecho y ofrece la corrida y la mano libre.
    await expect(page.getByRole('heading', { name: '¡Ya sabés jugar!' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Jugar una corrida' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Jugar una mano libre' })).toBeVisible();
    expect((await stored(page)).tutorialDone).toBe(true);
  });

  test('FR-TUT-05.AC1 · con el tutorial hecho, desde el inicio empieza en el paso 1', async ({ page }) => {
    await openWith(page, '/', progress({ tutorialDone: true }));
    await page.getByRole('link', { name: /Aprender a jugar/ }).click();
    await expect(page.getByText('Paso 1 de 8')).toBeVisible();
  });
});

test.describe('corrida', () => {
  test('FR-RUN-01.AC1 · empieza con $ 4 contra Tano Ricci en Boedo, meta 250', async ({ page }) => {
    await openWith(page, '/new-run');
    await page.getByRole('button', { name: 'Arrancar la corrida' }).click();
    await expect(page.getByRole('heading', { name: 'El recorrido' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Tano Ricci' })).toBeVisible();
    await expect(page.getByText('250')).toBeVisible();
    await expect(page.getByText('Tu plata: $ 4')).toBeVisible();
    const p = await stored(page);
    expect(p.run.actions).toEqual([]);
  });

  test('FR-RUN-02.AC1 · con Boedo ganado, el próximo es La Negra Funes, meta 450, con su regla y su premio', async ({ page }) => {
    const f = runAtFair();
    await openWith(page, '/run', runOf({ seed: f.seed, actions: [...f.actions, { type: 'next' }] }));
    await expect(page.getByRole('heading', { name: 'La Negra Funes' })).toBeVisible();
    await expect(page.getByText('450')).toBeVisible();
    await expect(page.getByText(/Feria de los domingos/)).toBeVisible();
    await expect(page.getByText(/\$ 5, más \$ 1 por escoba/)).toBeVisible();
    await expect(page.locator('li', { hasText: 'Boedo' }).getByText('ganado')).toBeAttached();
  });

  test('FR-RUN-04.AC1 · FR-RUN-03 · si lo elegido suma 15 se ve cuánto suma la levantada, y después fichas × multi', async ({ page }) => {
    const r = runWithCapture();
    await openWith(page, '/run', runOf({ seed: r.seed, actions: [{ type: 'play' }] }));
    await page.getByRole('button', { name: labelOf(r.hand), exact: true }).click();
    for (const c of r.table) await page.getByRole('button', { name: labelOf(c), exact: true }).click();
    await expect(status(page)).toContainText('Si levantás: +');
    const promised = Number((await status(page).innerText()).match(/\+(\d+)/)![1]);
    await page.getByRole('button', { name: 'Levantar' }).click();
    await expect(page.getByText(`Levantaste: +${promised}`)).toBeVisible();
  });

  test('FR-RUN-07.AC1 · AC2 · AC3 · comprar, vender a la mitad y renovar por $ 2', async ({ page }) => {
    const f = runAtFair();
    await openWith(page, '/run', runOf(f));
    await expect(page.getByRole('heading', { name: 'La feria' })).toBeVisible();
    const money = () => page.locator('text=/^\\$ \\d+$/').first().innerText().then((x) => Number(x.replace(/\D/g, '')));
    const before = await money();
    const buy = page.getByRole('button', { name: /^Comprar · \$ \d+$/ }).first();
    const price = Number((await buy.innerText()).replace(/\D/g, ''));
    await buy.click();
    await expect.poll(money).toBe(before - price);
    const sell = page.getByRole('button', { name: /^Vender .* por \$ \d+$/ });
    await expect(sell).toHaveCount(1);
    await sell.click();
    await expect.poll(money).toBe(before - price + Math.floor(price / 2));
    const now = await money();
    await page.getByRole('button', { name: 'Renovar puestos · $ 2' }).click();
    await expect.poll(money).toBe(now - 2);
    // FR-RUN-07.AC1: sin plata, comprar queda deshabilitado y dice por qué.
    await openWith(page, '/run', runOf({ seed: f.seed, actions: [...f.actions, ...Array.from({ length: Math.floor(f.state.money / 2) }, () => ({ type: 'renew' }))] }));
    await page.reload();
    await expect(page.getByRole('heading', { name: 'La feria' })).toBeVisible();
    await expect(page.getByText('Te falta plata').first()).toBeVisible();
  });

  test('FR-RUN-09.AC1 · al perder dice cuántos puntos faltaron y da un consejo', async ({ page }) => {
    const l = runLost();
    await openWith(page, '/run', runOf(l));
    await expect(page.getByRole('heading', { name: 'Te barrieron' })).toBeVisible();
    await expect(page.getByText('Te faltaron')).toBeVisible();
    await expect(page.getByText(`${250 - l.state.rounds[0]!.score} puntos`)).toBeVisible();
    await expect(page.getByText('Un consejo para la próxima')).toBeVisible();
  });

  test('FR-RUN-10.AC1 · al volver a abrir, la corrida sigue en la misma mano con la misma mesa', async ({ page }) => {
    const s = runApply(runStart('r1', 'classic'), { type: 'play' });
    if (!s.ok) throw new Error(s.error);
    await openWith(page, '/run', runOf({ seed: 'r1', actions: [{ type: 'play' }] }));
    const hand = page.getByRole('group', { name: 'Tu mano' }).getByRole('button');
    const names = await hand.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(names).toEqual(s.state.game!.hands.player.map(labelOf));
    await page.reload();
    await expect(hand).toHaveCount(3);
    expect(await hand.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).toEqual(names);
  });

  test('FR-RUN-11.AC1 · abandonar con confirmación la deja abandonada y el inicio ofrece una nueva', async ({ page }) => {
    await openWith(page, '/', progress({ run: { seed: 'r1', deck: 'classic', actions: [{ type: 'play' }], ranked: false } }));
    await page.getByRole('button', { name: 'Abandonar corrida' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Abandonar corrida' }).click();
    await expect(page.getByRole('heading', { name: 'Cuatro barrios, un mazo' })).toBeVisible();
    expect((await stored(page)).run).toBeNull();
  });

  test('FR-RUN-13.AC1 · el inicio muestra corridas ganadas, mejor puntaje, escobas y racha', async ({ page }) => {
    await openWith(page, '/', progress({ stats: { runsWon: 12, runsFinished: 20, bestRun: 2340, escobas: 87, streak: 3, level: 21 } }));
    for (const [k, v] of [['Corridas ganadas', '12'], ['Mejor puntaje', '2.340'], ['Escobas', '87'], ['Racha', '3']] as const) {
      await expect(page.locator('dl div', { hasText: k })).toContainText(v);
    }
  });
});

test.describe('desafío', () => {
  test('FR-DLY-04.AC1 · FR-DLY-05.AC1 · al terminar se ve el puntaje, el mejor de hoy y cuánto falta; el mejor se queda', async ({ page }) => {
    const today = await page.evaluate(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date()));
    await openWith(page, '/daily', progress({ daily: { date: today, best: 99999 } }));
    await expect(page.getByText(/Regla de hoy:/)).toBeVisible();
    const done = page.getByRole('heading', { name: /^Hiciste/ });
    for (let i = 0; i < 30 && !(await done.isVisible()); i++) {
      const first = page.getByRole('group', { name: 'Tu mano' }).getByRole('button').first();
      await expect(first.or(done)).toBeVisible();
      if (await done.isVisible()) break;
      await expect(first).toBeEnabled({ timeout: 5000 });
      await first.click();
      await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
    }
    await expect(done).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/Tu mejor de hoy: 99999/)).toBeVisible();
    await expect(page.getByText(/El próximo en \d+ h/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Creá tu cuenta para entrar al ranking' })).toBeVisible();
  });
});

test.describe('ajustes', () => {
  test('FR-SET-01.AC1 · con el puntito apagado, ninguna carta de la mano lo tiene', async ({ page }) => {
    await openWith(page, '/?scenario=pick', progress());
    await expect(page.getByRole('button', { name: 'Rey de bastos, vale 10', exact: true })).toHaveAccessibleDescription('Puede levantar algo');
    await openWith(page, '/settings', progress());
    await page.getByRole('switch', { name: 'Puntito dorado' }).click();
    await page.goto('/?scenario=pick');
    await expect(page.getByRole('button', { name: 'Rey de bastos, vale 10', exact: true })).toHaveAccessibleDescription('');
  });

  test('FR-SET-02.AC1 · en rápida, la jugada del rival se ve 350 ms', async ({ page }) => {
    await openWith(page, '/?scenario=pick', progress({ settings: { ...progress().settings, speed: 'fast' } }));
    await page.evaluate(() => {
      const w = window as unknown as { marks: { text: string; at: number }[] };
      w.marks = [];
      const live = document.querySelector('[aria-live="polite"]')!;
      new MutationObserver(() => w.marks.push({ text: live.textContent ?? '', at: performance.now() })).observe(live, { childList: true, characterData: true, subtree: true });
    });
    await page.getByRole('button', { name: 'Sota de copas, vale 8', exact: true }).click();
    await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
    await expect(status(page)).not.toContainText('pensando', { timeout: 5000 });
    const marks = await page.evaluate(() => (window as unknown as { marks: { text: string; at: number }[] }).marks);
    const shown = marks.find((m) => m.text.includes('pensando'))!;
    const applied = marks.find((m) => m.at > shown.at && !m.text.includes('pensando'))!;
    expect(applied.at - shown.at).toBeGreaterThanOrEqual(340);
    expect(applied.at - shown.at).toBeLessThan(650);
  });

  test('NFR-SET-01.AC1 · FR-SET-03.AC1 · FR-SET-03.AC2 · FR-SET-04.AC1 · sin tocar no suena nada; con música suena al primer toque', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { audioLog: string[] };
      w.audioLog = [];
      const Real = window.AudioContext;
      window.AudioContext = class extends Real {
        constructor() {
          super();
          w.audioLog.push('context');
          const osc = this.createOscillator.bind(this);
          this.createOscillator = () => (w.audioLog.push('osc'), osc());
        }
      } as typeof AudioContext;
    });
    const log = () => page.evaluate(() => (window as unknown as { audioLog: string[] }).audioLog);
    await openWith(page, '/?scenario=sweepable', progress({ settings: { ...progress().settings, muted: false, music: 60, sfx: 85 } }));
    await page.waitForTimeout(800);
    expect(await log()).toEqual([]); // NFR-SET-01
    await page.getByRole('button', { name: '7 de oros, vale 7', exact: true }).click();
    await expect.poll(async () => (await log()).filter((x) => x === 'osc').length, { timeout: 3000 }).toBeGreaterThan(3); // FR-SET-03.AC1
    const before = (await log()).length;
    await page.getByRole('button', { name: '5 de copas, vale 5', exact: true }).click();
    await page.getByRole('button', { name: '3 de bastos, vale 3', exact: true }).click();
    await page.getByRole('button', { name: 'Levantar' }).click();
    await expect.poll(async () => (await log()).length).toBeGreaterThan(before + 4); // FR-SET-04.AC1: el efecto de escoba
    // FR-SET-03.AC2: con música y efectos en 0 no se arma ningún sonido.
    await openWith(page, '/?scenario=pick', progress({ settings: { ...progress().settings, muted: false, music: 0, sfx: 0 } }));
    await page.reload();
    await expect(page.getByRole('button', { name: 'Música: sí' })).toBeVisible();
    await page.getByRole('button', { name: 'Rey de bastos, vale 10', exact: true }).click();
    await page.waitForTimeout(600);
    expect((await log()).filter((x) => x === 'osc')).toEqual([]);
  });

  test('FR-SET-04.AC2 · FR-SET-05.AC1 · con la música apagada los efectos suenan igual; con Efectos en 0, nada', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { tones: number };
      w.tones = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (at?: number) {
        if (this.context.state === 'running') w.tones++;
        return start.call(this, at);
      };
    });
    const tones = () => page.evaluate(() => (window as unknown as { tones: number }).tones);
    const button = page.getByRole('button', { name: 'Música: no' });
    const card = page.getByRole('button', { name: 'Rey de bastos, vale 10', exact: true });
    for (const off of [{ muted: true, music: 60 }, { muted: false, music: 0 }]) {
      await openWith(page, '/?scenario=pick', progress({ settings: { ...progress().settings, ...off, sfx: 85 } }));
      await expect(card).toBeVisible();
      await page.mouse.click(2, 2); // el primer toque, en el fondo: desbloquea el audio
      await page.waitForTimeout(700);
      expect(await tones()).toBe(0); // la música no suena
      await card.hover();
      await expect.poll(tones).toBeGreaterThan(0);
      const hovered = await tones();
      await card.click(); // la carta suena al elegirla
      await expect.poll(tones).toBeGreaterThan(hovered);
    }
    await openWith(page, '/?scenario=pick', progress({ settings: { ...progress().settings, muted: true, music: 60, sfx: 0 } }));
    await expect(button).toBeVisible();
    await page.mouse.click(2, 2);
    await card.hover();
    await card.click();
    await page.waitForTimeout(300);
    expect(await tones()).toBe(0);
  });

  test('FR-SET-05.AC1 · el botón de la mesa apaga la música y vuelve como estaba', async ({ page }) => {
    await openWith(page, '/?scenario=pick', progress({ settings: { ...progress().settings, muted: false } }));
    const button = page.getByRole('button', { name: 'Música: sí' });
    await button.click();
    await expect(page.getByRole('button', { name: 'Música: no' })).toHaveAttribute('aria-pressed', 'true');
    expect((await stored(page)).settings.muted).toBe(true);
    await page.getByRole('button', { name: 'Música: no' }).click();
    expect((await stored(page)).settings.muted).toBe(false);
  });

  test('FR-SET-06.AC2 · sin el efecto de tele vieja no hay líneas de barrido', async ({ page }) => {
    await openWith(page, '/', progress({ settings: { ...progress().settings, crt: true } }));
    await expect(page.locator('[data-crt]')).toHaveCount(1);
    await page.goto('/settings');
    await page.getByRole('switch', { name: 'Efecto de tele vieja' }).click();
    await expect(page.locator('[data-crt]')).toHaveCount(0);
  });

  test('FR-SET-08.AC1 · la velocidad elegida queda para la próxima visita', async ({ page }) => {
    await openWith(page, '/settings', progress());
    await page.getByRole('radio', { name: 'Lenta' }).click();
    await page.reload();
    await expect(page.getByRole('radio', { name: 'Lenta' })).toHaveAttribute('aria-checked', 'true');
  });
});

test.describe('primera vez', () => {
  test.use({ locale: 'en-US', reducedMotion: 'reduce' });
  test('FR-SET-07.AC1 · FR-SET-06.AC1 · un navegador en inglés que pide menos movimiento: todo en inglés y sin movimiento', async ({ page }) => {
    await openWith(page, '/', null);
    await expect(page.getByRole('button', { name: 'Skip' })).toBeVisible();
    await expect(page.getByText('Four neighborhoods, one deck')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/less-motion/);
  });
});

test.describe('barajas', () => {
  test('FR-DCK-01.AC1 · un jugador nuevo: Clásica elegida, Fileteado y Bodegón dicen qué falta', async ({ page }) => {
    await openWith(page, '/decks', progress());
    await expect(page.getByRole('button', { name: 'Elegida' })).toBeVisible();
    await expect(page.getByText('Ganá una corrida')).toBeVisible();
    await expect(page.getByText('Ganá tres corridas')).toBeVisible();
  });

  test('FR-DCK-02.AC1 · AC2 · elegir Fileteado desbloqueada; Bodegón bloqueada no se puede', async ({ page }) => {
    await openWith(page, '/decks', progress({ decks: ['classic', 'fileteado'] }));
    await page.getByRole('button', { name: 'Elegir' }).click();
    expect((await stored(page)).deck).toBe('fileteado');
    await expect(page.getByRole('button', { name: 'Elegir' })).toHaveCount(1);
    await expect(page.getByRole('note').filter({ hasText: 'Ganá tres corridas' })).toBeVisible();
  });

  test('FR-DCK-04.AC1 · con Mate amargo y Fernet vistos: esas dos y "Descubriste 2 de 11"', async ({ page }) => {
    await openWith(page, '/charms', progress({ charmsSeen: ['mate', 'fernet'] }));
    await expect(page.getByText('Descubriste 2 de 11')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Mate amargo' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fernet' })).toBeVisible();
    await expect(page.getByLabel('Cábala sin descubrir')).toHaveCount(9);
  });
});

test.describe('dos personas aquí', () => {
  test('FR-VRS-01.AC1 · las manos se tapan entre turnos hasta que el otro toca Listo', async ({ page }) => {
    await openWith(page, '/versus/local', progress());
    await page.getByRole('button', { name: 'Repartir' }).click();
    const first = await page.getByText(/Pasale el celu a (Ana|Beto)/).first().innerText();
    await expect(page.getByRole('group', { name: 'Tu mano' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Listo' }).click();
    const hand = page.getByRole('group', { name: 'Tu mano' }).getByRole('button');
    await expect(hand).toHaveCount(3);
    await hand.first().click();
    await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
    const next = first.includes('Ana') ? 'Beto' : 'Ana';
    await expect(page.getByText(`Pasale el celu a ${next}`).first()).toBeVisible();
    await expect(page.getByRole('group', { name: 'Tu mano' })).toHaveCount(0);
  });

  test('FR-VRS-07.AC1 · con cábalas, cada uno elige dos de seis antes de repartir', async ({ page }) => {
    await openWith(page, '/versus/local', progress());
    await page.getByRole('radio', { name: 'Con cábalas' }).click();
    await page.getByRole('button', { name: 'Repartir' }).click();
    await expect(page.getByRole('heading', { name: 'Elegí tus cábalas' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Elegir' })).toHaveCount(6);
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Elegir' }).first().click();
    await expect(page.getByRole('button', { name: 'Listo' })).toBeVisible();
  });
});
