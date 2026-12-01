---
title: Architecture Rules
description: ARCH-03 · Las capas, quién puede importar a quién y por qué
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ARCH-03 · Architecture Rules

| Capa | Puede importar | No toca | Por qué |
|---|---|---|---|
| `packages/game` | Nada del workspace | React, el DOM, el reloj, el azar sin semilla, la red | Tiene que correr igual en el navegador, en los tests y en el servidor ([`ADR-03`](../../decisions/ADR-03-deterministic-engine.md)) |
| `packages/ui` | `react` | El motor, la red, el estado de la app | Las piezas se ven en Storybook solas, con datos de prueba |
| `packages/i18n` | Nada | — | Lo leen la app y, si hace falta, el servidor |
| `apps/app` | `game`, `ui`, `i18n` | Las rutas internas de otro paquete | Junta todo: es el único lugar con estado de sesión |

| Regla | Por qué |
|---|---|
| Todo texto que ve una persona es una clave de `packages/i18n`, en `en` y `es` | [`DEC-21`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-21-i18n-from-day-one.md) |
| Un componente de la mesa recibe la vista del motor y devuelve jugadas; no calcula reglas | Las reglas viven una sola vez |
| Las animaciones son CSS y respetan `prefers-reduced-motion` | [`ADR-02`](../../decisions/ADR-02-dom-table.md) |
| Lo guardado lleva su versión de formato | Un guardado viejo no rompe la app |
