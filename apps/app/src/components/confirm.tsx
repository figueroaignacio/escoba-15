// Una confirmación para lo que no se deshace: abandonar una corrida o una partida.
import { Island } from '@escoba15/ui/island';
import { Pill } from '@escoba15/ui/pill';
import { useEffect, useRef } from 'react';
import type { Translate } from '../i18n';

export function Confirm({ t, title, body, confirm, onConfirm, onCancel }: { t: Translate; title: string; body: string; confirm: string; onConfirm: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="confirm-title" onCancel={onCancel} className="m-auto max-w-md bg-transparent p-0 backdrop:bg-black/70">
      <Island className="flex flex-col gap-4 p-6">
        <h2 id="confirm-title" className="m-0 text-2xl font-bold">{title}</h2>
        <p className="m-0 text-base">{body}</p>
        <div className="flex flex-wrap justify-end gap-3">
          <Pill tone="quiet" onClick={onCancel}>{t('action.cancel')}</Pill>
          <Pill tone="mult" onClick={onConfirm}>{confirm}</Pill>
        </div>
      </Island>
    </dialog>
  );
}
