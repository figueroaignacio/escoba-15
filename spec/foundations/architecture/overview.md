---
title: Panorama del sistema
description: ARCH-01 · El sistema en su contexto y sus contenedores, como C4 los dibuja
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# ARCH-01 · Panorama del sistema

Escoba 15 es una app web que corre entera en el navegador mientras se juega contra la máquina. El
servidor llega con la cuenta, el ranking y el online, y es Supabase ([`INT-01`](../integrations/README.md)).

## Contenedores

```mermaid
flowchart LR
  P([Jugador: guest o player]) --> APP[apps/app<br>SPA de Vite y React]
  APP --> GAME[packages/game<br>el motor, TypeScript puro]
  APP --> UI[packages/ui<br>naipes, islas, pills]
  APP --> I18N[packages/i18n<br>textos en y es]
  APP --> SB[(Supabase local<br>auth, Postgres, Realtime)]
  APP --> FN[Edge Functions<br>run-seed, submit-score, match]
  FN --> GAME
  FN --> SB
```

| Contenedor | Qué es | Desde |
|---|---|---|
| `apps/app` | La app: rutas, pantallas y el estado de la sesión; dibuja lo que el motor devuelve ([`ADR-01`](../../decisions/ADR-01-vite-react-spa.md)) | `CHG-001` |
| `packages/game` | Las reglas, el reparto, el rival de la máquina y las ayudas ([`ARCH-02`](game-engine.md)) | `CHG-001` |
| `packages/ui` | Las piezas del [Brand System](../brand/README.md), el naipe entre ellas ([`ADR-02`](../../decisions/ADR-02-dom-table.md)) | El cambio de marca |
| `packages/i18n` | Las claves de cada texto, en inglés y español | `CHG-001` |
| Supabase | Login con link por mail, Postgres con políticas por fila, Realtime; local en Docker, con su stack propio ([`ADR-06`](../../decisions/ADR-06-supabase-local.md)) | `CHG-002` |
| Edge Functions | Rehacen los puntajes del ranking y juegan las partidas online con el mismo motor ([`ADR-07`](../../decisions/ADR-07-edge-functions-engine.md), [`ADR-08`](../../decisions/ADR-08-realtime-match.md)) | `CHG-002` |

## Entornos

| Entorno | Dónde | Qué corre |
|---|---|---|
| Local | La máquina de Nacho: `pnpm dev`, y `pnpm supabase:start` para la cuenta, el ranking y el online | Todo |
| Producción | Sin decidir ([`Q-01`](../../open/questions.md)) | — |

## Decisiones

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | Sin servidor propio en `CHG-001`: contra la máquina todo corre en el navegador | Un servidor desde el principio: nada lo necesita hasta `account` | accepted | 2026-12-01 |
| 2 | El progreso del invitado se guarda en `localStorage`, con versión de formato | IndexedDB: el progreso es chico y `localStorage` alcanza | accepted | 2026-12-01 |
| 3 | El servidor, cuando llegue, valida con el mismo `packages/game` | Reglas escritas dos veces, en el cliente y en SQL: se desincronizan | accepted | 2026-12-01 |
