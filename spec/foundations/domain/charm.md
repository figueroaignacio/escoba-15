---
title: Charm
description: ENT-08 · Una cábala, un modificador del puntaje que se compra en la feria
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-08 · Charm

Una cábala cambia cómo se puntúa una levantada ([`RULE-08`](../rules/game.md#rule-08)): suma
fichas, suma multi o lo multiplica cuando se cumple su condición. Tienen nombres porteños (Mate
amargo, Fernet, Colectivo 60). Es un catálogo fijo; en cada corrida pasan por la feria
([`ENT-09`](run-charm.md)).

**Kind:** strong · **Key:** `slug`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `slug` | text | Su identificador: `mate`, `fernet`, `colectivo_60`… |
| `name` | text | El nombre que se muestra, por idioma |
| `effect` | text | Qué hace y cuándo: "+1 multi por cada copa levantada" |
| `price` | int | Cuánto cuesta en la feria, de 3 a 7 |
