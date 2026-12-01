---
title: RunCharm
description: ENT-09 · Una cábala en una corrida: ofrecida, comprada o vendida
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-09 · RunCharm

Une una cábala ([`ENT-08`](charm.md)) con una corrida ([`ENT-05`](run.md)): la feria la ofrece, el
jugador la compra y la puede vender. Una corrida tiene a lo sumo cuatro compradas a la vez.

**Kind:** associative, of ENT-05 and ENT-08 · **Key:** `run`, `charm`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `run` | ENT-05 | La corrida |
| `charm` | ENT-08 | La cábala |
| `paid` | int? | Lo que pagó, para devolver la mitad al vender |

## States

| State | Means |
|---|---|
| `offered` | Está en un puesto de la feria |
| `bought` | La tiene el jugador y se aplica en cada levantada |
| `sold` | La vendió; le devolvieron la mitad |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `offered` | `bought` | `buy_charm` [plata ≥ precio y menos de cuatro compradas] | Player |
| `bought` | `sold` | `sell_charm` | Player |
