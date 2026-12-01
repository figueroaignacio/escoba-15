// Los criterios del PRD de game sobre la mesa real: la costura con el motor, en las posiciones del PRD.
import { expect, test, type Page } from '@playwright/test';

const hand = (page: Page) => page.getByRole('group', { name: 'Tu mano' });
const table = (page: Page) => page.getByRole('group', { name: 'La mesa' });
const card = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const status = (page: Page) => page.locator('[aria-live="polite"]');
const KING = 'Rey de bastos, vale 10';

async function open(page: Page, scenario: string) {
  await page.goto(`/?scenario=${scenario}`);
  await expect(table(page)).toBeVisible();
}

test('FR-GAM-02.AC1 · rey de bastos y 3 de oros: la barra dice 13 · seguí sumando', async ({ page }) => {
  await open(page, 'pick');
  await card(page, KING).click();
  await card(page, '3 de oros, vale 3').click();
  await expect(status(page)).toContainText('13 · seguí sumando');
});

test('FR-GAM-03.AC1 · rey, 3 de oros y 2 de espadas: Levantar se habilita', async ({ page }) => {
  await open(page, 'pick');
  await expect(page.getByRole('button', { name: 'Levantar' })).toBeDisabled();
  await card(page, KING).click();
  await card(page, '3 de oros, vale 3').click();
  await card(page, '2 de espadas, vale 2').click();
  await expect(page.getByRole('button', { name: 'Levantar' })).toBeEnabled();
});

test('FR-GAM-03.AC2 · rey y sota de oros: Levantar sigue deshabilitado y dice 18 · te pasaste', async ({ page }) => {
  await open(page, 'pick');
  await card(page, KING).click();
  await card(page, 'Sota de oros, vale 8').click();
  await expect(status(page)).toContainText('18 · te pasaste');
  await expect(page.getByRole('button', { name: 'Levantar' })).toBeDisabled();
});

test('FR-GAM-04.AC1 · levanta las tres y en la mesa quedan el 6 de copas y la sota de oros, sin escoba', async ({ page }) => {
  await open(page, 'pick');
  await card(page, KING).click();
  await card(page, '3 de oros, vale 3').click();
  await card(page, '2 de espadas, vale 2').click();
  await page.getByRole('button', { name: 'Levantar' }).click();
  await expect(table(page).getByRole('button')).toHaveText(['', '']);
  await expect(table(page).getByRole('button', { name: '6 de copas, vale 6' })).toBeVisible();
  await expect(table(page).getByRole('button', { name: 'Sota de oros, vale 8' })).toBeVisible();
  await expect(page.getByText('¡ESCOBA!')).toHaveCount(0);
});

test('FR-GAM-04.AC2 · 5 de copas y 3 de bastos con el 7 de oros: escoba y ¡ESCOBA!', async ({ page }) => {
  await open(page, 'sweepable');
  await card(page, '7 de oros, vale 7').click();
  await card(page, '5 de copas, vale 5').click();
  await card(page, '3 de bastos, vale 3').click();
  await page.getByRole('button', { name: 'Levantar' }).click();
  await expect(page.getByText('¡ESCOBA!')).toBeVisible();
  await expect(page.getByLabel(/Escobas: Vos 1/)).toBeVisible();
});

test('FR-GAM-05.AC1 · la sota de copas queda en la mesa y el turno pasa al rival', async ({ page }) => {
  await open(page, 'pick');
  await card(page, 'Sota de copas, vale 8').click();
  await expect(status(page)).toContainText('Con esta no levantás nada');
  await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
  await expect(table(page).getByRole('button', { name: 'Sota de copas, vale 8' })).toBeVisible();
  await expect(status(page)).toContainText('Tano Ricci está pensando…');
});

test('FR-GAM-07.AC1 · la jugada del rival se ve al menos 700 ms antes de aplicarse', async ({ page }) => {
  await open(page, 'pick');
  await page.evaluate(() => {
    const w = window as unknown as { marks: { text: string; at: number }[] };
    w.marks = [];
    const live = document.querySelector('[aria-live="polite"]')!;
    new MutationObserver(() => w.marks.push({ text: live.textContent ?? '', at: performance.now() })).observe(live, { childList: true, characterData: true, subtree: true });
  });
  await card(page, 'Sota de copas, vale 8').click();
  await page.getByRole('button', { name: 'Tirar a la mesa' }).click();
  await expect(status(page)).toContainText('pensando');
  await expect(status(page)).not.toContainText('pensando', { timeout: 5000 });
  const marks = await page.evaluate(() => (window as unknown as { marks: { text: string; at: number }[] }).marks);
  const shown = marks.find((m) => m.text.includes('pensando'))!;
  const applied = marks.find((m) => m.at > shown.at && !m.text.includes('pensando'))!;
  expect(applied.at - shown.at).toBeGreaterThanOrEqual(700);
});

test('FR-GAM-09.AC1 · toca 1, elige mesa y toca Enter: levanta igual que con el mouse', async ({ page }) => {
  await open(page, 'pick');
  await page.keyboard.press('1');
  await expect(card(page, KING)).toHaveAttribute('aria-pressed', 'true');
  await card(page, '3 de oros, vale 3').click();
  await card(page, '2 de espadas, vale 2').click();
  await page.keyboard.press('Enter');
  await expect(table(page).getByRole('button', { name: '3 de oros, vale 3' })).toHaveCount(0);
  await expect(table(page).getByRole('button', { name: '6 de copas, vale 6' })).toBeVisible();
  await expect(hand(page).getByRole('button', { name: KING })).toHaveCount(0);
});

test('FR-GAM-10.AC1 · se reparte contra Tano Ricci y al terminar se ven cartas, oros, sietes y escobas', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/?seed=prueba-01');
  await page.getByRole('button', { name: 'Jugar una mano' }).click();
  await expect(page.getByText('Tano Ricci').first()).toBeVisible();
  const end = page.getByRole('heading', { name: 'Fin de la mano' });
  const drop = page.getByRole('button', { name: 'Tirar a la mesa' });
  for (let turn = 0; turn < 30 && !(await end.isVisible()); turn++) {
    const first = hand(page).getByRole('button').first();
    await expect(first.or(end)).toBeVisible();
    if (await end.isVisible()) break;
    await expect(first).toBeEnabled({ timeout: 5000 });
    await first.click();
    await drop.click();
    await expect(drop.or(end)).toBeVisible();
    await expect(hand(page).getByRole('button').first().or(end)).toBeEnabled({ timeout: 5000 }).catch(() => undefined);
  }
  await expect(end).toBeVisible({ timeout: 10_000 });
  for (const row of ['Cartas', 'Oros', 'Sietes', 'Escobas']) await expect(page.getByRole('rowheader', { name: row })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Tano Ricci' })).toBeVisible();
});
