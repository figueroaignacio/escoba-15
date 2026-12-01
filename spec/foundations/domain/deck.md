---
title: Deck
description: ENT-02 · Una de las tres barajas, el aspecto con que se dibujan las cartas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-02 · Deck

Una baraja es el **aspecto** con que se dibujan las 40 cartas ([`ENT-01`](card.md)) y la mesa:
Clásica, Fileteado o Bodegón. No cambia las reglas. Es un catálogo fijo; cada jugador las va
desbloqueando ([`ENT-04`](deck-unlock.md)).

**Kind:** strong · **Key:** `slug`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `slug` | text | `classic`, `fileteado` o `bodegon` |
| `name` | text | El nombre que se muestra, por idioma, del Glossary |
| `unlock_rule` | text | Cuándo se desbloquea: `classic` desde el principio, `fileteado` al ganar la primera corrida, `bodegon` al ganar tres |
