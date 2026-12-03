import type { ButtonHTMLAttributes } from 'react';

export type PillTone = 'ink' | 'chips' | 'mult' | 'gold' | 'quiet';

const tones: Record<PillTone, string> = {
  ink: 'bg-ink text-island',
  chips: 'bg-chips text-chips-ink',
  mult: 'bg-mult-deep text-white',
  gold: 'bg-gold text-ink',
  quiet: 'bg-well text-ink',
};

/**
 * Un botón píldora, con escalones en las puntas.
 *
 * `ink` para la acción principal de la mesa (levantar, buscar rival), `quiet` para tirar y lo secundario,
 * `gold` para seguir adelante, `mult` solo para lo que no se deshace. Una pantalla tiene a lo sumo una
 * acción `gold`. `chips` queda para lo que habla de fichas: celeste y rojo no son la cara de las acciones.
 */
const base =
  'pixel-pill inline-flex min-h-12 items-center justify-center gap-2.5 border-0 px-6 py-2 text-center font-pixel text-lg leading-none font-medium no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white';

export function Pill({ tone = 'ink', className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: PillTone }) {
  return (
    <button
      type={type}
      className={`${base} cursor-pointer enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#b9b1a0] disabled:text-[#3d3a30] disabled:shadow-none ${tones[tone]} ${className}`}
      {...rest}
    />
  );
}

/** Las clases de la píldora, para un link de la app que se vea igual (el router vive en la app, ARCH-03). */
export const pillClass = (tone: PillTone = 'ink') => `${base} active:translate-y-0.5 ${tones[tone]}`;
