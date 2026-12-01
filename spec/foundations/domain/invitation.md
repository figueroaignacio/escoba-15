---
title: Invitation
description: ENT-12 · Una invitación a una partida, por link o código
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-12 · Invitation

Una invitación lleva a otra persona a una partida online ([`ENT-11`](match.md)): un link para
mandar, o un código corto para dictar.

**Kind:** weak, of ENT-11 · **Key:** `match`, `code`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `match` | ENT-11 | La partida |
| `code` | text | El código corto, también parte del link |
| `expires_at` | date | Cuándo vence |

## States

| State | Means |
|---|---|
| `pending` | Nadie la usó todavía |
| `accepted` | Alguien entró con ella |
| `expired` | Venció sin usarse |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `pending` | `accepted` | `join_match` [antes de `expires_at`] | Player |
| `pending` | `expired` | pasa `expires_at` | Sistema |
