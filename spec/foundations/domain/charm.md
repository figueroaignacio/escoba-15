---
title: Charm
description: ENT-08 · Una cábala, un modificador del puntaje que se compra en la feria
owner: Nacho
version: "1.1"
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

## Catalog

Las once del prototipo. Las que suman van antes de la escoba; las que multiplican, después
([`RULE-08`](../rules/game.md#rule-08)).

| `slug` | `name` | `effect` | `price` |
|---|---|---|---|
| `mate` | Mate amargo | +1 multi por cada copa levantada | 4 |
| `bandoneon` | Bandoneón | +1 multi por cada espada levantada | 4 |
| `asado` | Asado | +1 multi por cada basto levantado | 4 |
| `colectivo_60` | Colectivo 60 | +25 fichas por levantada | 4 |
| `choripan` | Choripán | +8 fichas por carta levantada | 5 |
| `siete_bravo` | Siete bravo | +4 multi si levantás un siete | 5 |
| `medialunas` | Medialunas | +3 multi si levantás una figura | 5 |
| `dulce_de_leche` | Dulce de leche | +4 multi si levantás cuatro cartas o más | 5 |
| `fernet` | Fernet | La escoba da ×4 en vez de ×2 | 6 |
| `obelisco` | El Obelisco | ×1,5 multi en cada levantada | 7 |
| `alfajor` | Alfajor | +$ 3 al ganar cada ronda | 3 |
