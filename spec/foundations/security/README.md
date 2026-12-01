---
title: Security Policy
description: Las reglas de seguridad que valen siempre
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

Las tablas de Supabase ([`ADR-06`](../../decisions/ADR-06-supabase-local.md)), con la política que
protege cada una.

## Tables

| Table | Protected by | Roles | Rule |
|---|---|---|---|
| `profiles` | RLS | player | Lee y cambia solo la suya |
| `progress` | RLS | player | Lee y escribe solo la suya |
| `ranking_entries` | RLS, sin escritura desde el navegador | guest · player | Se lee por la vista `ranking_board`: apodo y puntaje; escribe solo `submit-score` |
| `run_seeds` | Sin acceso desde el navegador | — | Las da y las marca usadas `run-seed` y `submit-score` |
| `matches` | RLS | player | Ven la fila los dos jugadores: estado, turno, versión y puntos, sin cartas |
| `match_states` · `invitations` · `match_queue` | Sin acceso desde el navegador | — | Las maneja solo `match` |

## SEC-01 · El servidor nunca cree un puntaje que manda el cliente [#sec-01]

Un puntaje que entra al ranking o decide una partida online se recalcula en el servidor con
`packages/game`, desde la semilla y las jugadas ([`ARCH-01`](../architecture/overview.md)). Para el
ranking, la semilla la da el servidor y no se conoce antes de jugar ([`MKT-02`](../market/game-engines.md)).

## SEC-02 · Ninguna clave secreta llega al navegador [#sec-02]

El cliente usa solo la clave pública de Supabase; las variables con secretos no llevan el prefijo
`VITE_` y no entran al build.

## SEC-03 · Cada jugador ve solo sus cartas [#sec-03]

En una partida online, el servidor manda a cada lado la vista sin la mano del otro ni el mazo
(`@escoba15/game/view`, [`ARCH-02`](../architecture/game-engine.md)).
