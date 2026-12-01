---
title: Card
description: ENT-01 · Un naipe de la baraja española de 40 cartas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-01 · Card

Un naipe de la baraja española de 40 cartas, sin ochos ni nueves: cuatro palos y diez números.
Es la pieza con la que se juega todo; su valor decide qué se puede levantar
([`RULE-01`](../rules/game.md#rule-01)). No se guarda: el mazo es siempre el mismo y cada juego lo
ordena con su semilla ([`ENT-10`](game.md)).

**Kind:** strong · **Key:** `suit`, `rank`

## Fields

| Field | What it holds |
|---|---|
| `suit` | El palo: `gold` (oros), `cup` (copas), `sword` (espadas), `club` (bastos) |
| `rank` | El número impreso: 1 a 7, 10 (sota), 11 (caballo), 12 (rey) |
| `value` | Lo que vale para sumar 15: el número hasta 7, sota 8, caballo 9, rey 10 |
