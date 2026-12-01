---
title: Delta Report · CHG-001, diseño
description: La mesa en código, sus estados y lo que el diseño propone cambiar, para design-merge
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Delta Report · CHG-001, diseño

La mesa está en código: `apps/app` (Vite, React, Tailwind) con las piezas de `packages/ui` y su
Storybook. **Todo dato entra por `apps/app/src/seam.ts`**, con los datos de prueba del PRD; `build`
reemplaza ese archivo por el motor. Baraja por defecto: Clásica.

## Para decidir

| # | Qué se propone | Por qué | Si decís que no | Decisión |
|---|---|---|---|---|
| 1 | Sumar al PRD los textos de carga, ayuda de teclado, nombre de cada naipe y dorso del rival, y al Glossary los palos y las figuras (`DLT-0003`) | Aparecieron al diseñar cada estado, y los naipes necesitan nombre para lectores de pantalla | Quedan en el código sin estar en el spec | Sí, se queda |
| 2 | Que el Brand System apunte a `packages/ui/src/theme.css`, sume `mult-deep` para texto blanco y liste las seis piezas (`DLT-0004`) | El código gana sobre una copia; el botón de tirar fallaba contraste AA | Dos fuentes de tokens, y el botón falla AA | Sí, se queda |

## Inventario: cada estado, a un clic del menú de diseño

| Estado | Qué se ve | Requisito |
|---|---|---|
| Inicio | "Jugar una mano" contra Tano Ricci | Partida libre, que se abre desde la app |
| Sin carta elegida | Punto dorado en el rey de bastos y el 7 de oros, no en la sota de copas | Marca de las cartas que pueden levantar |
| Sumando | Rey y 3 de oros: queda marcado solo el 2 de espadas; "10 + 3 = 13 · seguí sumando" | Ayudas y barra de 15 |
| Quince | La barra dorada, Levantar habilitado | Confirmar solo con 15 |
| Te pasaste | Rey y sota de oros: barra roja, "18 · te pasaste" | Confirmar solo con 15 |
| No levanta nada | Sota de copas: "Con esta no levantás nada: tirala" | Tirar |
| Turno del rival | Su caballo de copas boca arriba y el 6 que se lleva, marcados en rojo | La jugada del rival se ve antes de aplicarse |
| Escoba | "¡ESCOBA!" sobre la mesa vacía | Escoba |
| Fin de la mano | Cartas, oros, sietes y escobas de cada lado; "Jugar otra mano" | Partida libre |
| Cargando | Esqueleto con la misma forma de la mesa | — |
| Error | "No pudimos repartir. Probá de nuevo" y reintentar | — |

La mesa lleva el marcador al costado, como el canvas: Nacho eligió la disposición A sobre la B, todo en
columna, el 2026-12-01. Por debajo de 768 px es una columna.

## Pasadas de cierre

| Pasada | Resultado |
|---|---|
| Celular | A 360 × 740: sin scroll horizontal en los 11 estados; cada botón mide 44 px o más; la mano baja a unidad 2 por debajo de 480 px |
| Esqueletos | El de carga dibuja el dorso del rival, cuatro cartas de mesa y tres de mano, en su lugar |
| Escrituras | No hay: la mesa no escribe en ningún lado hasta `run`. El interruptor que hace fallar las escrituras queda para cuando haya una |
| Refactor | Una sola costura; nada duplicado entre la app y `ui`; los textos, todos en `packages/i18n` |
| Accesibilidad | axe sin violaciones en los 20 estados (11 en escritorio y 9 en celular, sin contar el inicio); se corrigieron el contraste del botón de tirar, los nombres de los naipes, los grupos y el título de la página |
| Tipografías | Con Pixelify Sans y Silkscreen cargadas, en Chromium 1280 y 360 px, en es y en (44 estados): cada texto lo pinta una de las dos, sin respaldo; axe sin violaciones; cada botón de 44 px o más. Se arregló el scroll horizontal que hacía "¡ESCOBA!" a 360 px: la mesa recorta lo que se sale |
| Terceros | Las fuentes se sirven desde `packages/ui/src/fonts.css` (Fontsource, OFL 1.1), ya no desde Google Fonts: la mesa no hace ningún pedido fuera de la app, como pide la [política de privacidad](../../../foundations/privacy/README.md) |

**No corrió:** el `design-judge` independiente y la pasada con un pseudo-idioma de textos largos.

**Para mirar:** a densidad 1, el "2" de Pixelify se confunde con un "8" en las esquinas de los naipes
(el rey se lee "18") y en el marcador; a 2× y 3× se lee bien.

## Visto de paso

El error del canvas, el 4 de bastos marcado con el rey elegido, no está: la mesa de prueba del PRD
ya no lo tiene, y las ayudas salen de las combinaciones reales.
