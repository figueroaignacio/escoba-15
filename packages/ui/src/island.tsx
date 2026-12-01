import type { HTMLAttributes } from 'react';

/**
 * Una isla: la superficie clara que flota sobre el paño, con esquinas escalonadas y sombra dura.
 *
 * Usala para agrupar lo que se lee junto: el marcador, un panel, un diálogo. No la anides: adentro de
 * una isla, lo hundido es un `Well`.
 */
export function Island({ className = '', ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={`pixel-island bg-island text-ink ${className}`} {...rest} />;
}

/**
 * Un pozo: lo hundido dentro de una isla, para un dato, un campo o una barra.
 *
 * Usalo para lo que se completa o se mide. No lo uses suelto sobre el paño.
 */
export function Well({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`pixel-well bg-well text-ink ${className}`} {...rest} />;
}
