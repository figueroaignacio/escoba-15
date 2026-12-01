import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner } from './banner';
import { Island, Well } from './island';
import { Pill } from './pill';
import { SumBar } from './sum-bar';

const meta: Meta = { title: 'Piezas', parameters: { backgrounds: { default: 'felt' } } };
export default meta;

export const Pills: StoryObj = {
  render: () => (
    <div className="flex flex-wrap gap-3.5">
      <Pill tone="chips">Levantar</Pill>
      <Pill tone="mult">Tirar a la mesa</Pill>
      <Pill tone="gold">Jugar una mano</Pill>
      <Pill tone="quiet">Volver</Pill>
      <Pill disabled>Levantar</Pill>
    </div>
  ),
};

export const IslandWithWell: StoryObj = {
  render: () => (
    <Island className="max-w-80 p-6">
      <p className="m-0 font-label text-xs tracking-wide text-muted">Rival</p>
      <h2 className="mt-1.5 mb-3.5 text-2xl">Tano Ricci</h2>
      <Well className="p-3">Mazo: 22 cartas</Well>
    </Island>
  ),
};

export const SumBarStates: StoryObj = {
  render: () => (
    <div className="grid gap-6">
      <SumBar total={0} text="Elegí una carta de tu mano" />
      <SumBar total={13} text="10 + 3 = 13 · seguí sumando" />
      <SumBar total={15} text="10 + 3 + 2 = 15 · ¡Quince! Levantá" />
      <SumBar total={18} text="10 + 8 = 18 · te pasaste" />
    </div>
  ),
};

export const Sweep: StoryObj = { render: () => <Banner text="¡ESCOBA!" /> };
