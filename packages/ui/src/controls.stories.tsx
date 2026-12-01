import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Island } from './island';
import { Range } from './range';
import { Toggle } from './toggle';

/** Los controles de los ajustes: el interruptor y el volumen, dentro de una isla. */
const meta: Meta = { title: 'Piezas/Controles' };
export default meta;

function Controls() {
  const [on, setOn] = useState(true);
  const [vol, setVol] = useState(60);
  return (
    <Island className="flex w-96 flex-col gap-4 p-6">
      <Toggle label="Puntito dorado" hint="Marca las cartas con las que podés levantar" checked={on} onChange={setOn} />
      <Range label="Música de bodegón" value={vol} onChange={setVol} />
    </Island>
  );
}

export const Ajustes: StoryObj = { render: () => <Controls /> };
