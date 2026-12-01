---
title: Acceptance Report · CHG-001, la mesa
description: Cada requisito de game con su criterio, su test y lo que se ve; supuestos, desvíos y lo que quedó abierto
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Acceptance Report · CHG-001, la mesa

**La mesa se juega entera contra Tano Ricci**: los 40 tests del motor y los 33 de la mesa pasan sobre
`impl/escoba15`, sin cambios desde `tests.lock`. Una partida jugada por la interfaz terminó con las 40
cartas repartidas y sin errores en la consola. Navegador: el Chromium de Playwright.

## Requisitos

| Lo que dice | Criterio | Test | Resultado | Se ve en |
|---|---|---|---|---|
| Al elegir una carta, se marcan las de la mesa que suman 15 con ella, y se acota al elegir (`FR-GAM-01`) | AC1 · AC2 | `hints.test.ts` | Pasa | [Sumando](acceptance/adding.png) |
| La barra de 15 muestra la suma, lo sumado y cuánto falta (`FR-GAM-02`) | AC1 | `hints.test.ts`, `table.spec.ts` | Pasa | [Sumando](acceptance/adding.png) |
| Solo con 15 justos se puede levantar (`FR-GAM-03`) | AC1 · AC2 | `state.test.ts`, `table.spec.ts` | Pasa | — |
| Levantar se lleva las cartas y, si la mesa queda vacía, marca escoba con el cartel (`FR-GAM-04`) | AC1 · AC2 | `state.test.ts`, `table.spec.ts` | Pasa | [Escoba](acceptance/sweep.png) |
| Tirar deja la carta en la mesa y pasa el turno (`FR-GAM-05`) | AC1 | `state.test.ts`, `table.spec.ts` | Pasa | — |
| Se marcan las cartas de la mano que pueden levantar algo (`FR-GAM-06`) | AC1 | `hints.test.ts` | Pasa | [Celular](acceptance/mobile-pick.png) |
| El rival juega por prioridades y su jugada se ve al menos 700 ms (`FR-GAM-07`) | AC1 · AC2 | `rival.test.ts`, `table.spec.ts` | Pasa | [Rival](acceptance/rival.png) |
| Se reparte y se termina por las reglas, y el modo recibe lo levantado (`FR-GAM-08`) | AC1 · AC2 · AC3 | `state.test.ts` | Pasa | — |
| Se juega con el teclado: 1 a 3, Enter, T y Esc (`FR-GAM-09`) | AC1 | `table.spec.ts` | Pasa | — |
| La app ofrece una partida libre que termina mostrando lo de cada lado (`FR-GAM-10`) | AC1 | `table.spec.ts` | Pasa | [Fin](acceptance/end.png) |
| La misma semilla y las mismas jugadas dan el mismo juego (`NFR-GAM-01`) | AC1, `FF-01` | `state.test.ts`, `ff-01` | Pasa: 1 000 semillas | — |
| El rival decide en menos de 100 ms con la CPU limitada seis veces, y de 10 ms en Node (`NFR-GAM-02`) | AC1, `FF-02` | `ff-02`, `fitness.spec.ts` | Pasa | — |
| La mesa entra en 360 px, con objetivos de 44 px (`NFR-GAM-03`) | AC1, `FF-03` | `fitness.spec.ts`, en 11 estados | Pasa | [Celular](acceptance/mobile-pick.png) |

## Calidad del sistema

| Lo que pide | Resultado |
|---|---|
| Menos de 200 KB de JavaScript comprimido (`NFR-SYS-02`) | 77 KB |
| WCAG 2.2 AA (`NFR-SYS-03`) | axe sin violaciones en 22 estados (11 a 1280 px y 11 a 360 px); teclado probado |
| Sin claves faltantes en `en` ni `es` (`NFR-SYS-04`) | Las 41 coinciden, comparadas con un script; no hay test que lo vigile |
| Retomar un guardado de la misma versión de reglas, y rechazar otra (`NFR-SYS-05`) | Pasa en `state.test.ts`; la app todavía no guarda |
| 90 % de cobertura y mutación sobre 70 % en el motor (`NFR-SYS-06`) | 99,3 % de líneas; mutación 82,7 % con Stryker |

## Supuestos y desvíos, del más pesado al más liviano

| Qué | Dónde |
|---|---|
| Los eventos de juego empezado y terminado no se envían: no hay herramienta de analítica elegida, así que la métrica del PRD no se puede medir todavía | [Tracking](../../../foundations/tracking/README.md) |
| Las marcas de ayuda solo se ven: un lector de pantalla no sabe qué cartas suman 15 | `FR-GAM-01`, `FR-GAM-06` |
| Quien se lleva la mesa inicial cuenta como el último que levantó | [`DLT-0005`](../deltas/DLT-0005.md) |
| Los empates del rival se deshacen por orden de mano y de mesa | [`DLT-0006`](../deltas/DLT-0006.md) |
| El cartel de escoba dura 1,2 s y no sale con las escobas del rival | [`DLT-0007`](../deltas/DLT-0007.md) |
| "Probar de nuevo" reparte un juego nuevo: es la única línea que cambió en la mesa | `apps/app/src/table.tsx` |

## Abierto

| Qué | Quién |
|---|---|
| En pantallas de densidad 1, el "2" de Pixelify se lee "8" en las esquinas de los naipes y en el marcador | `design` |
| Los permisos de jugar no tienen dónde probarse hasta que haya cuentas | `account` |

**No corrió:** el LCP en Lighthouse (`NFR-SYS-01`: no está instalado), la pasada de accesibilidad a
mano, la medida en un celular real, el `design-judge` y la pasada con un pseudo-idioma.
