---
title: "ADR-05 · Los estilos se escriben con Tailwind, y la marca es su tema"
description: Tailwind 4 en la app y en packages/ui; los tokens del Brand System son el tema de Tailwind
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-05 · Los estilos se escriben con Tailwind, y la marca es su tema

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-GAM-03` · `NFR-SYS-02` · `NFR-SYS-03`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Tailwind 4, con `@tailwindcss/vite`; los tokens en `@theme` y lo escalonado como `@utility`** | Bajo: una hoja de tema en `packages/ui/src/theme.css`; las clases viven junto al componente | Clases largas en las piezas con mucho detalle (el naipe); se mantiene la geometría de los sprites en estilo en línea, calculada | `NFR-GAM-03` con las variantes `sm:` y `md:`; `NFR-SYS-02`: 5,3 KB de CSS comprimido en el build de la mesa |
| CSS plano con clases propias (como el primer corte del diseño) | Bajo | Nombres y archivos por pieza que se duplican entre la app y `ui` | Lo mismo, con más archivos |

**Decision:** Tailwind, decidido por Nacho en el diseño de `CHG-001`. **Consequences:** la app importa
`tailwindcss` y después `@escoba15/ui/theme.css`, con `@source` sobre `packages/ui/src`; Storybook
suma el plugin en `viteFinal`. Un color nuevo es un token en `@theme`, nunca un valor suelto en una
clase. Se respetan las capas de [`ARCH-03`](../foundations/architecture/rules.md).
