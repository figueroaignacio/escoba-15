---
title: Round
description: ENT-06 · Una ronda de la corrida, contra un rival
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-06 · Round

Una ronda es un juego ([`ENT-10`](game.md)) contra un rival ([`ENT-07`](rival.md)) con una meta de
puntos. Se gana al llegar a la meta, aunque queden cartas; se pierde si el mazo se termina antes.

**Kind:** weak, of ENT-05 · **Key:** `run`, `number`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `run` | ENT-05 | La corrida |
| `number` | int | 1 a 4 |
| `rival` | ENT-07 | El rival de ese barrio |
| `target` | int | La meta, la del rival |
| `score` | int | Los puntos hechos, en fichas × multi ([`RULE-08`](../rules/game.md#rule-08)) |
| `escobas` | int | Las escobas del jugador |
| `game` | ENT-10 | El juego que se juega |

## States

| State | Means |
|---|---|
| `playing` | Se está jugando |
| `target_reached` | Llegó a la meta |
| `deck_exhausted` | Se terminó el mazo sin llegar |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `playing` | `target_reached` | `capture` [score ≥ target] | Sistema |
| `playing` | `deck_exhausted` | `game_finished` [score < target] | Sistema |
