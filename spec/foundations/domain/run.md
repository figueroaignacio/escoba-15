---
title: Run
description: ENT-05 · Una corrida contra la máquina, de los cuatro barrios seguidos
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-05 · Run

La corrida es el modo principal: cuatro rondas seguidas ([`ENT-06`](round.md)), una por barrio y
rival ([`ENT-07`](rival.md)), con la misma baraja. Entre ronda y ronda se cobra plata y se compran
cábalas en la feria ([`ENT-09`](run-charm.md)). Terminarla, ganada o perdida, es la métrica norte
([`BIZ-04`](../business/north-star.md)).

**Kind:** weak, of ENT-03 · **Key:** `player`, `number`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `player` | ENT-03 | Quién la juega |
| `number` | int | Su número entre las corridas del jugador |
| `deck` | ENT-02 | La baraja elegida |
| `money` | int | La plata para la feria; empieza en 4 |
| `rounds` | ENT-06[] | Sus rondas, en orden |
| `charms` | ENT-09[] | Las cábalas que pasaron por su feria |
| `started_at` | date | Cuándo empezó |

## States

| State | Means |
|---|---|
| `in_progress` | Se está jugando |
| `won` | Se superó la meta de los cuatro rivales |
| `lost` | Una ronda terminó el mazo sin llegar a la meta |
| `abandoned` | El jugador la dejó |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `in_progress` | `won` | `round_ended` [cuarta ronda, meta superada] | Sistema |
| `in_progress` | `lost` | `round_ended` [mazo terminado sin llegar] | Sistema |
| `in_progress` | `abandoned` | `abandon_run` | Player |
