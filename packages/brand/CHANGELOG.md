# Changelog

## 1.0.0 · 2026-12-02

### Added

- La marca de Escoba 15, desde cero: la chapa como logo (principal, símbolo, corte de 16 px y la palabra sola; en color, tinta y crema) y su `logo.json`.
- Los colores de la marca en DTCG (`tokens/brand.tokens.json`) y como variables (`tokens/brand.css`): paño, tinta y crema. `packages/ui` los referencia.
- Los íconos (`icon.svg`, `favicon.ico`, `apple-touch-icon.png`, 192, 512, la maskable aparte) y `site.webmanifest`.
- La imagen para redes de 1200×630 (`og/template.html`, en español e inglés) y el logo para email, a 1x y 2x.
- `process/concepts-grey.png`: los tres conceptos del logo en gris, como se eligieron.
- `test/`: los colores de `brand.css` y `theme.css` contra los tokens, y las copias de `apps/app/public` contra sus originales.
- `fonts.json` con las licencias de Pixelify Sans y Silkscreen, y los ejemplos de imagen en `examples/`.
- `DESIGN.md` en el formato de Google, escrito desde los tokens.

Entra en vigor con el merge de `brand/identity`; el juego no tiene usuarios en producción, así que no hay opt-in.
