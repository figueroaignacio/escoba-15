---
title: Brand System
description: NachUI en pixel: colores, tipografía, piezas y las tres barajas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

La marca es **NachUI en pixel**: las reglas de NachUI (islas, pills sin borde, pozos para lo que se
completa) con esquinas escalonadas de 4 px y sombras duras, sobre paño verde. Está dibujada en el
canvas [Escoba 15: pantallas y barajas pixel](https://claude.ai/artifact/V9dGFiNP9kuedsp6NMrXn1),
con diez pantallas, el componente de naipe y las tres barajas ([`ENT-02`](../domain/deck.md)). Pasa
a `packages/ui` en el cambio de marca ([roadmap](../../open/roadmap.md)).

## Tokens

| Token | Valor | Para |
|---|---|---|
| `ink` | `#141414` | Texto y pills principales |
| `island` | `#F4ECD8` | Superficies que flotan sobre el paño |
| `card` | `#FFFAF0` | Tarjetas dentro de una isla |
| `well` | `#E6D9BB` | Campos y zonas hundidas |
| `felt` | `#0F4A2E` | El fondo, el paño |
| `chips` | `#4FB3E8` | Fichas |
| `mult` | `#E2483D` | Multi y acciones peligrosas |
| `gold` | `#F2C14E` | Plata, escoba y la meta |
| `link` | `#706D00` | Enlaces |

| Tipografía | Uso |
|---|---|
| Pixelify Sans 400 a 700 | Títulos y texto; nunca menos de 13 px |
| Silkscreen 12 | Etiquetas |

## Reglas

| Regla | Por qué |
|---|---|
| Ninguna caja tiene borde; la profundidad la da el escalón y la sombra dura | Como NachUI |
| Celeste es fichas y rojo es multi, en todas las pantallas | El jugador aprende a leer el puntaje |
| Cada objetivo táctil mide al menos 44 px | Se juega en el celular |
| Con "menos movimiento", ni rebotes ni cartas flotando | Accesibilidad |
