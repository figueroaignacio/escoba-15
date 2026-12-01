---
title: "ADR-02 · La mesa se dibuja con HTML y CSS, no con canvas"
description: Los naipes son componentes de React con CSS; nada de canvas ni WebGL en la mesa
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-02 · La mesa se dibuja con HTML y CSS, no con canvas

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-GAM-03` · `FR-GAM-09`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **HTML y CSS: cada naipe es un `<button>` de `packages/ui`** | Bajo: el canvas de diseño ya los dibuja así (sprites en `box-shadow`, pausas del marco en CSS) | Muchas cartas animadas a la vez pueden trabar un celular viejo; se mide en `verify` | `FR-GAM-09` (teclado), lectores de pantalla y foco sin trabajo extra; `NFR-GAM-03` con CSS |
| Canvas o WebGL con PixiJS | Medio: un motor de dibujo, y la accesibilidad hecha a mano en una capa aparte | El teclado, el foco y los lectores de pantalla hay que reconstruirlos; se pierde lo del canvas | Efectos de partículas y shaders, que el diseño no pide |

**Decision:** HTML y CSS, decidido por Nacho. **Consequences:** el naipe de [Brand System](../foundations/brand/README.md)
se pasa a `packages/ui` como componente; las animaciones son CSS y se apagan con
`prefers-reduced-motion`. Un efecto que no se pueda hacer en CSS es un `proposal` de `design`, no un
cambio de motor.
