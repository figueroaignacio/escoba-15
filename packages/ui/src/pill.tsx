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
 * `chips` para levantar, `mult` para tirar o lo que no se deshace, `gold` para seguir adelante,
 * `quiet` para lo secundario, `ink` para el resto. Una pantalla tiene a lo sumo una acción `gold`.
 */
export function Pill({ tone = 'ink', className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: PillTone }) {
  return (
    <button
      type={type}
      className={`pixel-pill inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 border-0 px-6 font-pixel text-lg leading-none font-medium focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white enabled:active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#b9b1a0] disabled:text-[#3d3a30] disabled:shadow-none ${tones[tone]} ${className}`}
      {...rest}
    />
  );
}
