---
title: Brand System
description: NachUI en pixel: colores, tipografía, piezas y las tres barajas
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

La marca es **NachUI en pixel**: las reglas de NachUI (islas, pills sin borde, pozos para lo que se
completa) con esquinas escalonadas de 4 px y sombras duras, sobre paño verde. Vive en `packages/ui`,
con su Storybook ([`ADR-05`](../../decisions/ADR-05-tailwind.md)). El canvas
[Escoba 15: pantallas y barajas pixel](https://claude.ai/artifact/V9dGFiNP9kuedsp6NMrXn1) queda como
referencia de las diez pantallas y las tres barajas ([`ENT-02`](../domain/deck.md)).

## Tokens

Los tokens son el tema de Tailwind en `packages/ui/src/theme.css`: colores, tipografías y las
utilidades de pixel (isla, pozo, píldora, paño). Lo que fija la marca:

| Token | Para |
|---|---|
| `ink` | Texto y pills principales |
| `island` · `card` · `well` | Lo que flota sobre el paño, las tarjetas dentro de una isla y lo hundido |
| `felt` | El fondo, el paño |
| `chips` | Fichas |
| `mult` | Multi y acciones peligrosas |
| `mult-deep` | El rojo con texto blanco encima: 5,8:1 |
| `gold` | Plata, escoba y la meta |
| `link` | Enlaces |

| Tipografía | Uso |
|---|---|
| Pixelify Sans 400 a 700 | Títulos y texto; nunca menos de 13 px |
| Silkscreen 12 | Etiquetas |

## Catálogo

Cada pieza está en `packages/ui`, con sus stories y un docblock que dice cuándo usarla.

| Pieza | Qué es | Cuándo |
|---|---|---|
| `Card` | El naipe, en las tres barajas; marcas de elegida, de ayuda y del rival; boca abajo | Cada carta, en la mano, la mesa o la del rival. Con `onClick` es un botón |
| `Island` | La superficie clara sobre el paño | Agrupar lo que se lee junto: el marcador, un panel, un diálogo. Nunca anidada |
| `Well` | Lo hundido dentro de una isla | Un dato, un campo o una barra que se completa |
| `Pill` | El botón, en cinco tonos: `chips`, `mult`, `gold`, `quiet` e `ink` | Levantar es `chips`; tirar o lo que no se deshace, `mult`; seguir adelante, `gold`, una por pantalla |
| `SumBar` | La barra de 15, celeste, dorada en 15 y roja si se pasa | Solo la suma de una levantada ([`FR-GAM-02`](../../modules/game/prd.md)) |
| `Banner` | El cartel grande, "¡ESCOBA!" | Un momento que se festeja, uno a la vez |

## Reglas

| Regla | Por qué |
|---|---|
| Ninguna caja tiene borde; la profundidad la da el escalón y la sombra dura | Como NachUI |
| Celeste es fichas y rojo es multi, en todas las pantallas | El jugador aprende a leer el puntaje |
| Cada objetivo táctil mide al menos 44 px | Se juega en el celular |
| Con "menos movimiento", ni rebotes ni cartas flotando | Accesibilidad |
