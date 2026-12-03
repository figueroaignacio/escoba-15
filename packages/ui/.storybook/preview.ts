import type { Preview } from '@storybook/react-vite';
import tokens from '@escoba15/brand/tokens.json';
import './preview.css';

const brand = tokens.color.brand;

const preview: Preview = {
  parameters: {
    backgrounds: {
      options: { felt: { name: 'Paño', value: brand.felt.$value.hex }, island: { name: 'Isla', value: brand.paper.$value.hex } },
    },
    a11y: { test: 'error' },
  },
  initialGlobals: { backgrounds: { value: 'felt' } },
};
export default preview;
