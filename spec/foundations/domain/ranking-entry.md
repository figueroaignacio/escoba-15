---
title: RankingEntry
description: ENT-14 · Un puntaje en el ranking
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-14 · RankingEntry

Un puntaje de un jugador con cuenta ([`ENT-03`](player.md)) en un ranking: el del desafío de un día
([`ENT-13`](daily-challenge.md)) o el de las corridas de una semana ([`ENT-05`](run.md)). En público
se ve solo el apodo y el puntaje; si la cuenta se borra, queda como "jugador anónimo".

**Kind:** weak, of ENT-03 · **Key:** `player`, `board`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `player` | ENT-03? | Quién lo hizo; vacío si la cuenta se borró |
| `board` | text | El ranking: `daily:<fecha>` o `weekly:<semana>` |
| `score` | int | El mejor puntaje en ese ranking |
| `achieved_at` | date | Cuándo lo hizo |
