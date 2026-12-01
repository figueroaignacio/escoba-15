import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, type Rank, type Suit } from './card';

const meta: Meta<typeof Card> = {
  title: 'Mesa/Card',
  component: Card,
  args: { suit: 'club', rank: 12, deck: 'classic', unit: 3, label: 'Rey de bastos, vale 10' },
  parameters: { backgrounds: { default: 'felt' } },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Classic: Story = {};
export const Selected: Story = { args: { mark: 'selected', onClick: () => {} } };
export const Hint: Story = { args: { suit: 'gold', rank: 3, mark: 'hint', label: '3 de oros, vale 3', onClick: () => {} } };
export const Rival: Story = { args: { suit: 'cup', rank: 11, mark: 'rival', label: 'Caballo de copas, vale 9' } };
export const CanCapture: Story = { args: { suit: 'gold', rank: 7, dot: true, label: '7 de oros, vale 7', onClick: () => {} } };
export const FaceDown: Story = { args: { faceDown: true, unit: 2, label: 'Carta del rival' } };

const suits: Suit[] = ['gold', 'cup', 'sword', 'club'];
const ranks: Rank[] = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

/** Las 40 cartas de una baraja, para revisar el dibujo de todas juntas. */
export const WholeDeck: Story = {
  render: (args) => (
    <div className="grid gap-3">
      {suits.map((suit) => (
        <div key={suit} className="flex flex-wrap gap-2.5">
          {ranks.map((rank) => (
            <Card key={rank} {...args} suit={suit} rank={rank} unit={2} label={`${rank} ${suit}`} />
          ))}
        </div>
      ))}
    </div>
  ),
};
export const WholeDeckFileteado: Story = { ...WholeDeck, args: { deck: 'fileteado' } };
export const WholeDeckBodegon: Story = { ...WholeDeck, args: { deck: 'bodegon' } };
