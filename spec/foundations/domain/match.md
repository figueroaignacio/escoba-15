---
title: Match
description: ENT-11 · Una partida entre dos personas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-11 · Match

Una partida entre dos personas: online, cada una en su dispositivo, o en el mismo dispositivo
pasándolo. Se arma clásica, a 15 puntos ([`RULE-07`](../rules/game.md#rule-07)), o con cábalas
([`RULE-08`](../rules/game.md#rule-08)). Juega uno o más juegos ([`ENT-10`](game.md)) hasta que hay
ganador.

**Kind:** strong · **Key:** `id`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `id` | uuid | Su identificador |
| `mode` | text | `classic` o `charms` |
| `place` | text | `online` o `same_device` |
| `host` | ENT-03 | Quien la armó |
| `guest_player` | ENT-03? | El otro jugador; vacío en el mismo dispositivo |
| `score_host` · `score_guest` | int | Los puntos de cada lado |
| `winner` | text? | `host` o `guest` |
| `games` | ENT-10[] | Sus juegos |
| `invitation` | ENT-12? | La invitación, si se armó por link o código |

## States

| State | Means |
|---|---|
| `waiting_for_opponent` | Online, falta el segundo jugador |
| `playing` | Se está jugando |
| `finished` | Hay ganador |
| `abandoned` | Alguien la dejó o no volvió a tiempo; gana el otro |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `waiting_for_opponent` | `playing` | `join_match` | Player |
| `playing` | `finished` | `game_finished` [un lado llegó a la meta] | Sistema |
| `playing` | `abandoned` | `leave_match`, o desconexión [no volvió en 60 segundos] | Player · Sistema |
| `waiting_for_opponent` | `abandoned` | `cancel_match` | Player |
