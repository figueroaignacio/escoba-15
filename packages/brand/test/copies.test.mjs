// La app sirve copias de los íconos y de la imagen para redes desde apps/app/public: este test falla
// si una copia se separa del original de packages/brand (Brand Guidelines, Identidad digital).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const path = (p) => fileURLToPath(import.meta.resolve(p));
const pub = '../../../apps/app/public/';
const copies = [
  ...readdirSync(path('../icons/')).map((f) => [`../icons/${f}`, pub + f]),
  ['../og/default-en.png', `${pub}og.png`],
  ['../og/default-es.png', `${pub}og-es.png`],
];

describe('las copias de la marca en la app', () => {
  it.each(copies)('%s es igual a su copia', (original, copy) => {
    expect(readFileSync(path(copy)).equals(readFileSync(path(original)))).toBe(true);
  });
});
