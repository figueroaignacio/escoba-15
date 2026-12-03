---
title: Brand System
description: NachUI en pixel: colores, tipografía, piezas y las tres barajas
owner: Nacho
version: "1.3"
updated: "2026-12-02"
---

**El Brand System sale de las [Brand Guidelines](guidelines.md)**: la promesa, los rasgos, la chapa y
los colores de marca se deciden ahí y viven en `packages/brand`; este documento dice cómo se arman
las pantallas con ellos. Las pantallas son **NachUI en pixel**: las reglas de NachUI (islas, pills sin borde, pozos para lo que se
completa) con esquinas escalonadas de 4 px y sombras duras, sobre paño verde. Vive en `packages/ui`,
con su Storybook ([`ADR-05`](../../decisions/ADR-05-tailwind.md)). El canvas
[Escoba 15: pantallas y barajas pixel](https://claude.ai/artifact/V9dGFiNP9kuedsp6NMrXn1) queda como
referencia de las diez pantallas y las tres barajas ([`ENT-02`](../domain/deck.md)).

## Tokens

Los tokens son el tema de Tailwind en `packages/ui/src/theme.css`: colores, tipografías y las
utilidades de pixel (isla, pozo, píldora, paño). Paño, tinta y crema se referencian de
`@escoba15/brand/brand.css`, sin copiar el valor. Lo que fija cada uno:

| Token | Para |
|---|---|
| `brand` · `on-brand` | La marca, un rol aparte de la acción, el foco y la selección: la chapa del logo y las de los barrios. Paño y crema, de `packages/brand` |
| `ink` | Texto y la acción principal; de `packages/brand` |
| `island` · `card` · `well` | Lo que flota sobre el paño (crema, de `packages/brand`), las tarjetas dentro de una isla y lo hundido |
| `felt` | El fondo, el paño; de `packages/brand` |
| `chips` | Fichas |
| `mult` | Multi y lo que no se deshace |
| `mult-deep` | El rojo con texto blanco encima: 5,8:1 |
| `gold` | Plata, escoba y la meta |
| `link` | Enlaces |

| Tipografía | Uso |
|---|---|
| Pixelify Sans 400 a 700 | Títulos y texto; nunca menos de 13 px. Nunca el nombre del juego: ese es la chapa |
| Silkscreen 12 | Etiquetas, y las cifras grandes (en Pixelify el 5 se lee S y el 2, 8) |

## Catálogo

Cada pieza está en `packages/ui`, con sus stories y un docblock que dice cuándo usarla.

| Pieza | Qué es | Cuándo |
|---|---|---|
| `Card` | El naipe, en las tres barajas; marcas de elegida, de ayuda y del rival; boca abajo | Cada carta, en la mano, la mesa o la del rival. Con `onClick` es un botón |
| `Island` | La superficie clara sobre el paño | Agrupar lo que se lee junto: el marcador, un panel, un diálogo. Nunca anidada |
| `Well` | Lo hundido dentro de una isla | Un dato, un campo o una barra que se completa |
| `Pill` | El botón, en cinco tonos: `ink`, `quiet`, `gold`, `mult` y `chips` | Levantar y la acción principal, `ink`; tirar y lo secundario, `quiet`; seguir adelante, `gold`, una por pantalla; lo que no se deshace, `mult`. Celeste y rojo no son la cara de las acciones: es el par de Balatro ([Brand Guidelines](strategy.md)). Al pasar el mouse sube 2 px y se aclara; al apretar baja 2 px; el foco es un anillo interior blanco y tinta, porque el recorte escalonado tapa un contorno de afuera. Suena por su tono (`data-sfx`); una acción con sonido de jugada lleva `data-sfx-press="off"` |
| `SumBar` | La barra de 15, celeste, dorada en 15 y roja si se pasa | Solo la suma de una levantada ([`FR-GAM-02`](../../modules/game/prd.md)) |
| `Banner` | El cartel grande, "¡ESCOBA!" | Un momento que se festeja, uno a la vez |

## Reglas

| Regla | Por qué |
|---|---|
| Ninguna caja tiene borde; la profundidad la da el escalón y la sombra dura | Como NachUI |
| Celeste es fichas, la suma y lo elegido; rojo es multi, el rival y lo que no se deshace; ninguno es la acción principal ([Brand Guidelines](identity.md#color)) | El jugador aprende a leer el puntaje, y la marca no se lee como Balatro |
| Los títulos y el festejo llevan un escalón de sombra en tinta, sin color; nada de filtro CRT por defecto; las ligaduras apagadas | Corrección de la marca: la sombra roja y el CRT se leían como Balatro y Balatruco |
| Cada objetivo táctil mide al menos 44 px | Se juega en el celular |
| Con "menos movimiento", ni rebotes ni cartas flotando | Accesibilidad |
