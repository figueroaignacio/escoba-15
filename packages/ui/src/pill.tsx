import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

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

/** La misma píldora, como link: para ir a otra pantalla en vez de hacer una acción. */
export function PillLink({ tone = 'ink', className = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { tone?: PillTone }) {
  return (
    <a className={`${base} active:translate-y-0.5 ${tones[tone]} ${className}`} {...rest}>
      {children}
    </a>
  );
}
