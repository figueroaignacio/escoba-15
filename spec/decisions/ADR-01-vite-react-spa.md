---
title: "ADR-01 · La app es una SPA de Vite y React"
description: La app del juego se arma con Vite, React y TypeScript, sin Next
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-01 · La app es una SPA de Vite y React

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-GAM-02` · `NFR-GAM-03`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Vite, React y TypeScript, una SPA** | Bajo: el juego es casi todo cliente; sin servidor propio hasta `account` | Sin render en el servidor: la primera pantalla espera el JavaScript. Se paga en `apps/landing`, no en el juego | `NFR-GAM-02` y `NFR-GAM-03`: nada entre el motor y la pantalla |
| Next.js con React y TypeScript | Medio: rutas de servidor, cache y componentes de servidor que el juego no usa | El template de OpenPEDD trae Next ([`DEC-41`](https://github.com/openpedd/openpedd/blob/feat/chg-053-monorepo-conventions/spec/decisions/DEC-41-pnpm-turborepo.md), todavía en la PR #44), así que apartarse es mantener una configuración propia | Los mismos, con más piezas |

**Decision:** Vite, React y TypeScript en `apps/app`, decidido por Nacho en la arquitectura de
`CHG-001`. **Consequences:** el TypeScript de la app extiende `vite-app.json`, que el template no
trae, y el lint usa `react-internal` ([`ADR-04`](ADR-04-monorepo-tooling.md)). Si más adelante
`apps/landing` necesita SEO, puede ser Next o Astro por su cuenta: cada app se publica sola.
