import type { ButtonHTMLAttributes } from 'react';

export type PillTone = 'ink' | 'chips' | 'mult' | 'gold' | 'quiet';

// El color en reposo, al pasar el mouse y al apretar. Dos mapas porque el botón protege con `enabled:` y
// un link no lo tiene; las clases van enteras para que Tailwind las encuentre.
const tones: Record<PillTone, string> = {
  ink: 'bg-ink text-island enabled:hover:bg-ink-raised enabled:active:bg-black',
  chips: 'bg-chips text-chips-ink enabled:hover:bg-chips-light enabled:active:bg-chips-press',
  mult: 'bg-mult-deep text-white enabled:hover:bg-mult-raised enabled:active:bg-mult-press',
  gold: 'bg-gold text-ink enabled:hover:bg-gold-light enabled:active:bg-gold-press',
  quiet: 'bg-well text-ink enabled:hover:bg-island enabled:active:bg-well-deep',
};
const linkTones: Record<PillTone, string> = {
  ink: 'bg-ink text-island hover:bg-ink-raised active:bg-black',
  chips: 'bg-chips text-chips-ink hover:bg-chips-light active:bg-chips-press',
  mult: 'bg-mult-deep text-white hover:bg-mult-raised active:bg-mult-press',
  gold: 'bg-gold text-ink hover:bg-gold-light active:bg-gold-press',
  quiet: 'bg-well text-ink hover:bg-island active:bg-well-deep',
};

/**
 * Un botón píldora, con escalones en las puntas.
 *
 * `ink` para la acción principal de la mesa (levantar, buscar rival), `quiet` para tirar y lo secundario,
 * `gold` para seguir adelante, `mult` solo para lo que no se deshace. Una pantalla tiene a lo sumo una
 * acción `gold`. `chips` queda para lo que habla de fichas: celeste y rojo no son la cara de las acciones.
 *
 * Al pasar el mouse sube 2 px y al apretar baja 2 px, de a escalones; suena según el tono (data-sfx, que
 * lee ui-sound de la app). Una acción que ya suena con su jugada pasa `data-sfx-press="off"`.
 */
const base =
  'pixel-pill transition-[translate,box-shadow,background-color] duration-60 ease-[steps(2)] inline-flex min-h-12 items-center justify-center gap-2.5 border-0 px-6 py-2 text-center font-pixel text-lg leading-none font-medium no-underline focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_#ffffff,inset_0_0_0_6px_var(--color-ink)]';
// El foco va adentro: el clip-path de pixel-pill recorta cualquier contorno de afuera.

export function Pill({ tone = 'ink', className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: PillTone }) {
  return (
    <button
      type={type}
      data-sfx={tone}
      className={`${base} cursor-pointer motion-ok:enabled:hover:-translate-y-0.5 enabled:hover:shadow-[inset_0_-8px_0_0_#00000059] motion-ok:enabled:active:translate-y-0.5 enabled:active:shadow-[inset_0_-2px_0_0_#00000059] disabled:cursor-not-allowed disabled:bg-[#b9b1a0] disabled:text-[#3d3a30] disabled:shadow-none ${tones[tone]} ${className}`}
      {...rest}
    />
  );
}

/** Las clases de la píldora, para un link de la app que se vea igual (el router vive en la app, ARCH-03). */
export const pillClass = (tone: PillTone = 'ink') =>
  `${base} motion-ok:hover:-translate-y-0.5 hover:shadow-[inset_0_-8px_0_0_#00000059] motion-ok:active:translate-y-0.5 active:shadow-[inset_0_-2px_0_0_#00000059] ${linkTones[tone]}`;
