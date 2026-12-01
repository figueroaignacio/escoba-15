import { useId } from 'react';

/**
 * Un volumen de 0 a 100, como un pozo que se llena (settings).
 *
 * Usalo para lo que se gradúa: la música, los efectos. El número se ve al lado del nombre.
 */
export function Range({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex justify-between text-base">
        <span>{label}</span>
        <span>{value}</span>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full cursor-pointer appearance-none bg-transparent accent-ink [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-ink [&::-moz-range-track]:h-4 [&::-moz-range-track]:bg-well [&::-webkit-slider-runnable-track]:h-4 [&::-webkit-slider-runnable-track]:bg-well [&::-webkit-slider-runnable-track]:shadow-[inset_4px_4px_0_0_#00000024] [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-ink"
        style={{ backgroundImage: `linear-gradient(90deg, var(--color-ink) ${value}%, transparent ${value}%)`, backgroundSize: '100% 16px', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}
      />
    </div>
  );
}
