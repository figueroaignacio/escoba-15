---
title: Nombre, logo, color y tipografía
description: Brand Guidelines · cómo se escribe Escoba 15, la chapa, la paleta de marca y las familias
owner: Nacho
version: "1.1"
updated: "2026-12-02"
---

# Nombre, logo, color y tipografía

Parte de las [Brand Guidelines](guidelines.md). Los valores viven en `packages/brand`; acá, la
decisión y su porqué.

## Nombre [#name]

**Escoba 15**, con mayúscula y un espacio. En una frase va sin artículo ("jugá a Escoba 15"). No se
escribe "Escoba15", "ESCOBA 15" en texto ni "Escoba de 15" (ese es el juego, no el producto). No se
arman nombres a partir de él. `escoba15` en el código es el prefijo de los paquetes, no la marca.

**Registros, para que decida una persona.** El agente no buscó ni declara libre el nombre. Hay que
buscar "Escoba 15" en las clases 9 y 41 en el INPI de Argentina y, si se publica afuera, en EUIPO
(TMview), USPTO y WIPO Global Brand Database. "Escoba" es el nombre genérico del juego, y eso puede
limitar lo que se registra. Decide Nacho, con un abogado si hace falta.

## Logo

**La chapa**: Escoba 15 es una dirección. El nombre va calado en la chapa de la esquina, en tinta con
filete crema, y el 15 es su altura (**De barrio**; a 16 px, **Se aprende jugando**). Está dibujado en
la grilla de pixel de la app, sin ninguna tipografía: letras de 5×7, una unidad de trazo, esquinas
escalonadas de una unidad.

| Parte | Regla | Dónde |
|---|---|---|
| Versiones | Principal (la chapa completa), símbolo (la chapa del 15), corte de 16 px (sin filete, cifras a dos unidades), palabra sola; cada una en color, en tinta y en crema | `packages/brand/logo/`, `logo.json` |
| Espacio libre | 3 unidades de la grilla del logo (el filete y su aire) alrededor | `logo.json` |
| Tamaño mínimo | La chapa completa, 26 px de alto (2 px por unidad); por debajo, el símbolo; de 16 a 25 px, el corte de 16 | `logo.json` |
| Fondos | En color, solo sobre paño. Sobre crema o blanco, en tinta; sobre tinta, en crema | `logo.json` |
| Escala | Solo por múltiplos enteros de la grilla: la chapa mide 13 unidades de alto, así que 26, 39, 52, 78 o 104 px; con `image-rendering: pixelated` | `home.tsx`, `login.tsx` |
| Mal uso | Estirada, recoloreada, rotada, con filtros, las chapas separadas, escrita en Pixelify, una chapa para algo que no es un lugar | `logo.json` |

**Cómo se eligió.** Once conceptos de una oración; tres construidos en negro y probados en gris con
`logo-sheet` contra las marcas de la competencia (`packages/brand/process/concepts-grey.png`): la chapa, los palotes (el 15 anotado en grupos de
cinco) y el siete de oro. La escoba de palotes y la carta cruzada se construyeron y se descartaron
(se leían como un castillo y como una cruz). En la v2, los palotes se leían como la señal de
prohibido; en la v3, las tres pasaron 16 px, un color y negativo. Nacho eligió la chapa, que era la
recomendación. Riesgo que queda: el "15" solo, en una caja, puede leerse como una calificación por
edad. Por eso la chapa completa va donde entra, y el símbolo solo en el ícono. **Pendiente para una
persona**: una búsqueda inversa de imagen y una mirada a que no imite el cartel oficial de calles de la
Ciudad.

## Color

| Color | Token | Rol | En una superficie de marca | Paso de la UI | Contraste |
|---|---|---|---|---|---|
| **Paño** `#0f4a2e` | `color.brand.felt` | **El color de marca**: el fondo de la app, del ícono y de la imagen para redes | 60 % | `--color-felt`, y el rol `--color-brand` | Crema encima, 8,75:1 |
| Tinta `#141414` | `color.brand.ink` | La chapa y el texto (**De barrio**: el esmalte de la chapa; **Se aprende jugando**: el texto que más contrasta) | 10 % | `--color-ink` | Crema encima, 15,65:1; **sobre paño, 1,79:1**: nunca como texto sobre paño, y la chapa lleva el filete crema para eso |
| Crema `#f4ecd8` | `color.brand.paper` | Las letras y el filete de la chapa, las islas | 30 % | `--color-island`, `--color-on-felt`, `--color-on-brand` | Tinta encima, 15,65:1 |

Los tres ya eran tokens de la UI: la marca no inventó colores. `packages/ui/src/theme.css` los
referencia por `var(--brand-…)` desde `@escoba15/brand/brand.css`, y `packages/brand/test` falla si
el valor se separa. **El oro, el celeste y el rojo no son de la marca**: son de la UI, y ninguno es la
cara de una pantalla.

| Color de la UI | Dice | Nunca |
|---|---|---|
| Oro | La plata, la escoba, la pista y la meta; seguir adelante, a lo sumo una acción por pantalla | En títulos, en el logo ni en la marca |
| Celeste | Las fichas, la suma a 15 y lo elegido: la carta seleccionada, un interruptor encendido | Como acción principal |
| Rojo | El multi, la carta del rival y lo que no se deshace | En títulos, sombras ni festejos |

`brand` es un rol aparte de la acción (tinta), el foco (contorno blanco) y la selección (celeste).
**Cómo se verifica:** `brand-check` lee solo hex literales en `--ui` y no sigue `var()`, así que con
`theme.css` solo marca los tres colores como ausentes. Se corre con
`--ui packages/ui/src/theme.css --ui packages/brand/tokens/brand.css`, y `packages/brand/test` prueba
que `theme.css` referencia cada uno. El producto no
se imprime: no hay CMYK ni Pantone.

## Tipografía

| Familia | Rol | Licencia | Fuente | Propia |
|---|---|---|---|---|
| Pixelify Sans, variable de 400 a 700 | Títulos y texto, en la app y en la landing | OFL-1.1 | Google Fonts, por `@fontsource-variable/pixelify-sans` 5.3.0 | Sí, desde la app |
| Silkscreen 400 y 700 | Etiquetas en mayúsculas; las cifras grandes y los nombres de lugar destacados (**Se aprende jugando**: se leen sin confundir) | OFL-1.1 | Google Fonts, por `@fontsource/silkscreen` 5.3.0 | Sí, desde la app |

Los detalles están en `packages/brand/fonts.json`. **En Pixelify Sans el 5 se lee S, el 2 se lee 8
y la B se lee G**: en la imagen para redes "Escoba de 15" se leía "1S" y "Buenos", "Guenos". Por eso
el nombre va siempre con la chapa, nunca en una fuente; las cifras grandes y los nombres de lugar
destacados (un barrio en un título, "Buenos Aires" en la imagen para redes) van en Silkscreen; y las
ligaduras van apagadas (`font-variant-ligatures: none`), porque "fi" se lee A. En el texto corrido el
riesgo sigue abierto ([`Q-04`](../../open/questions.md)).

**La landing no necesita una tipografía que no sea pixel.** Pixelify a 16 px o más se lee en
párrafos, sostiene **Hecho a mano** y no agrega una familia que licenciar y cargar. Se revisa si una
prueba con personas muestra lo contrario. Las dos licencias son OFL según los archivos de cada
paquete. Que el uso esté permitido lo confirma una persona: el agente no lo declara.
