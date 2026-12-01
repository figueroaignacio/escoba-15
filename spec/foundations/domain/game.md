---
title: Game
description: ENT-10 · Un juego de Escoba: una pasada del mazo de 40 cartas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-10 · Game

Un juego es **una pasada del mazo**: se reparte, se juega hasta que no quedan cartas y se cuenta
lo levantado ([`RULE-06`](../rules/game.md#rule-06)). Lo usan todos los modos: una ronda
([`ENT-06`](round.md)), una partida entre dos personas ([`ENT-11`](match.md)), el tutorial y el
desafío del día ([`ENT-13`](daily-challenge.md)). La semilla ordena el mazo, así que el mismo juego
se puede repetir igual.

**Kind:** strong · **Key:** `id`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `id` | uuid | Su identificador |
| `seed` | text | La semilla con que se mezcló el mazo |
| `stock` | ENT-01[] | El mazo que queda por repartir |
| `table` | ENT-01[] | Las cartas en la mesa |
| `hands` | ENT-01[] | Las cartas en la mano de cada lado |
| `captured` | ENT-01[] | Lo levantado por cada lado |
| `escobas` | int | Las escobas de cada lado |
| `turn` | text | De quién es el turno |
| `last_capturer` | text? | Quién levantó último, que se lleva lo que quede |
| `round` | ENT-06? | La ronda que lo juega, si es de una corrida |
| `match` | ENT-11? | La partida que lo juega, si es entre dos personas |

## States

| State | Means |
|---|---|
| `playing` | Hay cartas por jugar |
| `finished` | No quedan cartas en el mazo ni en las manos |
| `abandoned` | Lo que lo jugaba terminó antes |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `playing` | `finished` | `play_card` [mazo y manos vacíos] | Sistema |
| `playing` | `abandoned` | la ronda o la partida que lo juega termina | Sistema |
