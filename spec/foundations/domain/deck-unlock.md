---
title: DeckUnlock
description: ENT-04 · Qué baraja tiene desbloqueada cada jugador
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-04 · DeckUnlock

Une a un jugador ([`ENT-03`](player.md)) con una baraja ([`ENT-02`](deck.md)) y dice si ya la puede
usar. Es el premio a largo plazo de la corrida: le da un motivo a seguir jugando.

**Kind:** associative, of ENT-03 and ENT-02 · **Key:** `player`, `deck`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `player` | ENT-03 | El jugador |
| `deck` | ENT-02 | La baraja |
| `unlocked_at` | date? | Cuándo se desbloqueó |

## States

| State | Means |
|---|---|
| `locked` | Todavía no la puede elegir |
| `unlocked` | La puede elegir al empezar una corrida |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `locked` | `unlocked` | `run_won` [la regla de desbloqueo de la baraja se cumple] | Sistema |
