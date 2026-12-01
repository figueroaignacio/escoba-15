---
title: Panorama del sistema
description: ARCH-01 · El sistema en su contexto y sus contenedores, como C4 los dibuja
owner: Nacho
version: "1.0"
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
  APP -. desde account .-> SB[(Supabase<br>login, base, tiempo real)]
  SB -. desde versus y ranking .-> GAME
```

| Contenedor | Qué es | Desde |
|---|---|---|
| `apps/app` | La app: rutas, pantallas y el estado de la sesión; dibuja lo que el motor devuelve ([`ADR-01`](../../decisions/ADR-01-vite-react-spa.md)) | `CHG-001` |
| `packages/game` | Las reglas, el reparto, el rival de la máquina y las ayudas ([`ARCH-02`](game-engine.md)) | `CHG-001` |
| `packages/ui` | Las piezas del [Brand System](../brand/README.md), el naipe entre ellas ([`ADR-02`](../../decisions/ADR-02-dom-table.md)) | El cambio de marca |
| `packages/i18n` | Las claves de cada texto, en inglés y español | `CHG-001` |
| Supabase | Login con link por mail, Postgres con políticas por fila, Realtime; local en Docker | `account` |

## Entornos

| Entorno | Dónde | Qué corre |
|---|---|---|
| Local | La máquina de Nacho: `pnpm dev`, y `supabase start` desde `account` | Todo |
| Producción | Sin decidir ([`Q-01`](../../open/questions.md)) | — |

## Decisiones

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | Sin servidor propio en `CHG-001`: contra la máquina todo corre en el navegador | Un servidor desde el principio: nada lo necesita hasta `account` | accepted | 2026-12-01 |
| 2 | El progreso del invitado se guarda en `localStorage`, con versión de formato | IndexedDB: el progreso es chico y `localStorage` alcanza | accepted | 2026-12-01 |
| 3 | El servidor, cuando llegue, valida con el mismo `packages/game` | Reglas escritas dos veces, en el cliente y en SQL: se desincronizan | accepted | 2026-12-01 |
