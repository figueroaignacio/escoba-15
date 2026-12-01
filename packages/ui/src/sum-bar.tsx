export interface SumBarProps {
  /** La suma de lo elegido, 0 sin nada elegido. */
  total: number;
  /** El texto debajo, ya traducido: "13 · seguí sumando". Se anuncia a lectores de pantalla. */
  text: string;
}

/**
 * La barra de 15: quince segmentos que se llenan con la suma de lo elegido (FR-GAM-02).
 *
 * Celeste mientras suma, dorada en 15 justo, roja si se pasa. Usala solo para la suma de una
 * levantada; para el progreso hacia una meta, una barra en un `Well`.
 */
export function SumBar({ total, text }: SumBarProps) {
  const fill = total === 15 ? 'bg-gold' : total > 15 ? 'bg-mult' : 'bg-chips';
  const on = Math.min(total, 15);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="grid w-full max-w-[420px] grid-cols-15 gap-1 p-0.5" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i} className={`pixel-outline-2 h-3.5 ${i < on ? fill : 'bg-black/35'}`} />
        ))}
      </div>
      <p className="m-0 text-center text-[17px] text-on-felt [text-shadow:2px_2px_0_var(--color-ink)]" aria-live="polite">
        {text}
      </p>
    </div>
  );
}
