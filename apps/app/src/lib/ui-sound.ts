// Lo que se toca suena: un tic al pasar el mouse y un sonido al apretar, en toda la app, con un solo
// juego de listeners. Cada componente dice qué es con data-sfx; lo que no lo dice suena como un botón
// cualquiera. Diseño: el canvas "Escoba 15: hover y sonidos 8 bit" (Brand Guidelines, movimiento).
// @spec FR-SET-04
import { audio, type Sfx } from './audio';

/** Qué suena al pasar y al apretar, por lo que dice data-sfx. */
const KINDS: Record<string, readonly [hover: Sfx, press: Sfx]> = {
  ink: ['hover', 'pressInk'],
  quiet: ['hover', 'pressQuiet'],
  chips: ['hover', 'pressQuiet'],
  gold: ['hoverGold', 'pressGold'],
  mult: ['hoverMult', 'pressMult'],
  card: ['hoverCard', 'pick'],
  tile: ['hoverTile', 'tap'],
  plain: ['hover', 'tap'],
};
const TARGET = '[data-sfx], button, a[href], [role="switch"], summary, select, input[type="range"]';
/** Entre dos tics, como mínimo: pasar el mouse por una fila no hace ráfaga. */
const GAP_MS = 70;

const find = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>(TARGET) : null);
const isDisabled = (el: HTMLElement) => el.matches(':disabled, [aria-disabled="true"]');

function soundsOf(el: HTMLElement): { hover: Sfx; press: Sfx | null } {
  if (el.getAttribute('role') === 'switch') return { hover: 'hover', press: el.getAttribute('aria-checked') === 'true' ? 'off' : 'on' };
  const [hover, press] = KINDS[el.dataset.sfx ?? 'plain'] ?? KINDS.plain!;
  // Las acciones que ya suenan con su jugada (levantar, tirar, comprar) no apilan un segundo sonido.
  return { hover, press: el.dataset.sfxPress === 'off' ? null : press };
}

/** Engancha los listeners; devuelve cómo soltarlos. */
export function installUiSound() {
  let over: HTMLElement | null = null;
  let last = 0;
  const canHover = window.matchMedia('(hover: hover)');

  const tick = (el: HTMLElement) => {
    const now = performance.now();
    if (now - last < GAP_MS) return;
    last = now;
    audio.play(soundsOf(el).hover);
  };
  const press = (el: HTMLElement) => {
    if (isDisabled(el)) return audio.play('nope');
    const sound = soundsOf(el).press;
    if (sound) audio.play(sound);
  };

  const onOver = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const el = find(e.target);
    if (el === over) return;
    over = el;
    if (el && canHover.matches && !isDisabled(el)) tick(el);
  };
  // En window y después del desbloqueo del audio (audio.ts): el primer toque ya suena.
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const el = find(e.target);
    if (el) press(el);
  };
  // Enter o Espacio: un click sin puntero (detail 0). En captura, antes de que el interruptor cambie.
  const onClick = (e: MouseEvent) => {
    if (e.detail !== 0) return;
    const el = find(e.target);
    if (el) press(el);
  };
  const onFocus = (e: FocusEvent) => {
    const el = find(e.target);
    if (el && el.matches(':focus-visible')) tick(el);
  };

  document.addEventListener('pointerover', onOver);
  window.addEventListener('pointerdown', onDown);
  document.addEventListener('click', onClick, true);
  document.addEventListener('focusin', onFocus);
  return () => {
    document.removeEventListener('pointerover', onOver);
    window.removeEventListener('pointerdown', onDown);
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('focusin', onFocus);
  };
}
