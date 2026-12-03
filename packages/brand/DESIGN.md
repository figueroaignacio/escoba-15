---
name: Escoba 15
description: La Escoba de 15 de siempre, por cuatro barrios porteños. NachUI en pixel sobre paño, con la chapa de la esquina como logo.
colors:
  brand: "#0f4a2e"
  ink: "#141414"
  paper: "#f4ecd8"
  card: "#fffaf0"
  well: "#e6d9bb"
  felt-deep: "#0a2a1a"
  gold: "#f2c14e"
  chips: "#4fb3e8"
  mult-deep: "#b8322a"
  muted: "#5a5446"
typography:
  display:
    fontFamily: Pixelify Sans
    fontWeight: 700
  body:
    fontFamily: Pixelify Sans
    fontWeight: 400
    fontSize: 16px
  label:
    fontFamily: Silkscreen
    fontSize: 12px
    textTransform: uppercase
rounded:
  none: 0px
  step: 4px
spacing:
  unit: 4px
---

# Escoba 15

Escrito desde `tokens/brand.tokens.json` y `packages/ui/src/theme.css`, para las herramientas que leen
este formato. Es una vista: se cambian los tokens y se vuelve a escribir. Las decisiones y su porqué
están en las Brand Guidelines (`spec/foundations/brand/guidelines.md`).

## Overview

Un juego de cartas de barrio, hecho a mano en pixel. El paño verde es la mesa del bar; encima flotan
islas crema sin borde, con esquinas escalonadas de 4 px y sombra dura. El logo es la chapa de una
esquina porteña: el nombre calado en tinta con filete crema, y el 15 como su altura.

## Colors

- **brand (paño)** es el color de marca: el fondo de la app, del ícono y de la imagen para redes.
- **ink (tinta)** y **paper (crema)** son la chapa, el texto y las islas.
- **gold, chips y mult-deep** son de la UI, nunca de la marca: el oro es la plata, la escoba y la meta,
  una acción por pantalla; el celeste, las fichas, la suma y lo elegido; el rojo, el multi, el rival y
  lo que no se deshace. Ninguno en títulos, sombras ni festejos.

## Typography

Pixelify Sans para títulos y texto, nunca menos de 13 px. Silkscreen para etiquetas, las cifras
grandes y los nombres de lugar destacados, porque en Pixelify el 5 se lee S, el 2 se lee 8 y la B se lee G. El nombre se escribe siempre
con la chapa, nunca en una fuente. Ligaduras apagadas.

## Elevation

Sin desenfoque: una sombra dura de 4 px a 12 px, y el escalón de la isla en paño oscuro.

## Components

`Island`, `Well`, `Pill`, `Card`, `SumBar` y `Banner`, en `packages/ui`. La acción principal de la mesa
es una píldora en tinta; tirar, en `quiet`; seguir adelante, en oro, una por pantalla.

## Do's and Don'ts

- Do: la chapa en múltiplos enteros de su grilla, sobre paño, crema, blanco o tinta.
- Do: un barrio se nombra con su chapa (Boedo, Mataderos, La Boca, San Telmo).
- Don't: filtro CRT, sombras de color en los títulos, fichas azules y multi rojo como cara de la marca.
- Don't: naipes en abanico, fieltro con fichas de casino, un 15 gigante en un círculo, la escoba de paja.
