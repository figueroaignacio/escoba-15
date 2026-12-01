---
title: "ADR-04 · El monorepo usa el tooling de OpenPEDD de la PR #44, con Vite y Node 22"
description: pnpm, Turborepo, catálogo y configs compartidas, tomados antes de que se mergeen
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-04 · El monorepo usa el tooling de OpenPEDD de la PR #44, con Vite y Node 22

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-GAM-01`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Traer ahora el tooling de la PR #44 (`openpedd:CHG-053`, commit `737dd38`, con [`DEC-41`](https://github.com/openpedd/openpedd/blob/feat/chg-053-monorepo-conventions/spec/decisions/DEC-41-pnpm-turborepo.md))** | Bajo: se copia y se adapta | La PR puede cambiar antes de mergearse; se compara cuando se mergee | El mismo monorepo que tendrá el template |
| Seguir con el template local, sin tooling | Nada hoy | Rehacer la configuración cuando llegue el código | — |

**Decision:** se trae, con tres diferencias, decididas por Nacho:

| Diferencia con la PR | Por qué |
|---|---|
| Sin `next.js` ni `nextjs.json`; se agrega `vite-app.json` y el catálogo suma `vite`, `@vitejs/plugin-react`, `vitest` y `@playwright/test` | [`ADR-01`](ADR-01-vite-react-spa.md) |
| `packageManager` `pnpm@11.10.0` y Node 22.18 o más, en vez de pnpm 12 y Node 24 | Es lo que ya corre OpenPEDD en esta máquina |
| `locales` `['en', 'es']` y `messages/es.json` | `workspace.yaml` declara los dos |

**Consequences:** `pnpm check` suma `check:workspace`, que hace cumplir las capas de [`ARCH-03`](../foundations/architecture/rules.md) y los contenedores de [`ARCH-01`](../foundations/architecture/overview.md). Probado en una copia: instala, y `lint` y
`check-types` pasan en `ui` e `i18n`.
