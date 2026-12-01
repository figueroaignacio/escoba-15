import type { Preview } from '@storybook/react-vite';
import './preview.css';

const preview: Preview = {
  parameters: {
    backgrounds: {
      options: { felt: { name: 'Paño', value: '#0f4a2e' }, island: { name: 'Isla', value: '#f4ecd8' } },
    },
    a11y: { test: 'error' },
  },
  initialGlobals: { backgrounds: { value: 'felt' } },
};
export default preview;
