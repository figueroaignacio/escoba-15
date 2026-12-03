// Un valor de la marca vive en brand.tokens.json; brand.css es su vista en CSS y packages/ui lo
// referencia. Este test falla si alguna de las tres cosas se separa (Brand Guidelines, Color).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(fileURLToPath(import.meta.resolve(path)), 'utf8');
const tokens = JSON.parse(read('../tokens/brand.tokens.json'));
const css = read('../tokens/brand.css');
const theme = read('../../ui/src/theme.css');
const brand = Object.entries(tokens.color.brand).filter(([k]) => !k.startsWith('$'));

describe('los colores de la marca', () => {
  it.each(brand)('%s es el mismo en brand.css', (name, token) => {
    expect(css).toMatch(new RegExp(`--brand-${name}:\\s*${token.$value.hex};`, 'i'));
  });

  it.each(brand)('%s es un paso de la UI, por referencia y sin copiar el valor', (name, token) => {
    const step = token.$extensions['org.openpedd'].uiStep;
    expect(theme).toMatch(new RegExp(`${step}:\\s*var\\(--brand-${name}\\);`));
    expect(theme.toLowerCase()).not.toContain(token.$value.hex.toLowerCase());
  });

  it('la marca es un rol propio, aparte de la acción, el foco y la selección', () => {
    expect(theme).toMatch(/--color-brand:\s*var\(--brand-felt\);/);
    expect(theme).toMatch(/--color-on-brand:\s*var\(--brand-paper\);/);
  });
});
