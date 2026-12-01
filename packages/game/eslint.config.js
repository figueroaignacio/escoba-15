// El lint del motor (ARCH-02, ARCH-03): además del compartido, nada de azar sin semilla, reloj, DOM,
// red ni otro paquete del workspace en src/. Los tests sí pueden medir tiempos.
import { config } from '@escoba15/eslint-config/base';

const impure = 'El motor es puro y determinista (ADR-03): recibilo como dato o usá @escoba15/game/rng.';

export default [
  ...config,
  { ignores: ['.stryker-tmp/**', 'reports/**'] },
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-globals': ['error', ...['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'fetch', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'performance', 'crypto', 'process'].map((name) => ({ name, message: impure }))],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random', message: impure }, { object: 'Date', property: 'now', message: impure }],
      'no-restricted-syntax': ['error', { selector: "NewExpression[callee.name='Date']", message: impure }],
      'no-restricted-imports': ['error', { patterns: [{ group: ['react', 'react-dom', '@escoba15/*', 'node:*'], message: impure }] }],
    },
  },
];
