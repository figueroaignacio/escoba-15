---
title: Rival
description: ENT-07 · Un rival de la corrida, con su barrio, su meta y su regla
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# ENT-07 · Rival

Un rival es un personaje inventado de un barrio de Buenos Aires, contra el que se juega una ronda
([`ENT-06`](round.md)). Lo juega la máquina. Cada uno pide una meta más alta y trae una regla de su
barrio que cambia el puntaje. Es un catálogo fijo, en orden.

**Kind:** strong · **Key:** `order`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `order` | int | 1 a 4: Boedo, Mataderos, La Boca, San Telmo (el jefe) |
| `name` | text | Su nombre: Tano Ricci, La Negra Funes, Don Cacho, El Mago Ferreyra |
| `neighborhood` | text | Su barrio |
| `target` | int | La meta: 250, 450, 700, 1000 |
| `rule` | text | La regla del barrio, por ejemplo "cada basto levantado suma 10 fichas" |

## Catalog

| `order` | `name` | `neighborhood` | `target` | `rule` |
|---|---|---|---|---|
| 1 | Tano Ricci | Boedo | 250 | Café de la esquina: cada siete levantado suma 10 fichas |
| 2 | La Negra Funes | Mataderos | 450 | Feria de los domingos: cada basto levantado suma 10 fichas |
| 3 | Don Cacho | La Boca | 700 | Caminito: las figuras levantadas no suman fichas |
| 4 | El Mago Ferreyra | San Telmo | 1000 | Anticuario: una levantada de dos cartas vale la mitad |
