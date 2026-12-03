/**
 * El cartel grande de un momento: "¡ESCOBA!" (FR-GAM-04).
 *
 * Solo para los momentos que se festejan, uno a la vez, y se va solo. No lo uses para avisos ni
 * errores: eso va en el texto de la barra de 15. Oro con un escalón de sombra en tinta, sin rojo: el rojo es
 * el multi (Brand Guidelines).
 */
export function Banner({ text }: { text: string }) {
  return (
    <p
      className="m-0 -rotate-5 animate-banner font-pixel text-[clamp(48px,10vw,104px)] leading-none font-bold text-gold [text-shadow:6px_6px_0_var(--color-ink)]"
      role="status"
    >
      {text}
    </p>
  );
}
