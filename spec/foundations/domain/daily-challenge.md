---
title: DailyChallenge
description: ENT-13 · El desafío del día, igual para todos
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-13 · DailyChallenge

El desafío del día es un juego ([`ENT-10`](game.md)) con la misma semilla y la misma regla para
todos ese día. Se genera solo; nadie lo carga.

**Kind:** strong · **Key:** `date`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `date` | date | El día, en la hora de Buenos Aires |
| `seed` | text | La semilla del mazo, derivada de la fecha |
| `twist` | text | La regla del día, por ejemplo "solo los oros suman multi" |
