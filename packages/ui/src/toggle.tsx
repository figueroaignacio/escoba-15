/**
 * Un interruptor: prende o apaga un ajuste (settings).
 *
 * Usalo para lo que vale al instante, sin botón de guardar. Celeste es prendido; el pozo, apagado.
 * Lleva siempre su nombre y, si hace falta, una línea que dice qué hace. Al pasar el mouse la perilla asoma
 * hacia donde iría; al apretar suena prender o apagar (ui-sound de la app lo lee del role switch).
 */
export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 border-t-4 border-well py-3 text-base">
      <span className="flex flex-col gap-0.5">
        <span>{label}</span>
        {hint && <span className="text-[13px] text-muted">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`group flex h-8 w-15 flex-none cursor-pointer border-0 p-1 shadow-[inset_4px_4px_0_0_#00000033] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink ${checked ? 'justify-end bg-chips' : 'justify-start bg-well-deep'}`}
      >
        <span className={`size-6 bg-card pixel-outline-2 ${checked ? 'motion-ok:group-hover:-translate-x-1' : 'motion-ok:group-hover:translate-x-1'}`} />
      </button>
    </label>
  );
}
