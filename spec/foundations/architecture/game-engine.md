---
title: El motor del juego
description: ARCH-02 · Cómo está hecho packages/game, cómo se prueba y cómo falla
owner: Nacho
version: "1.2"
updated: "2026-12-01"
---

# ARCH-02 · El motor del juego

`packages/game` implementa las reglas ([`RULE-01`](../rules/game.md#rule-01) a
[`RULE-06`](../rules/game.md#rule-06)) y el PRD de [`game`](../../modules/game/prd.md) como
funciones puras ([`ADR-03`](../../decisions/ADR-03-deterministic-engine.md)). Es un paquete interno:
la app lo lee desde su fuente, por subpath.

## Las piezas

| Export | Qué hace | Requisitos |
|---|---|---|
| `@escoba15/game/rng` | Alea con semilla, copiado de seedrandom con su licencia; devuelve su estado para seguir después ([`MKT-02`](../market/game-engines.md)) | `NFR-GAM-01` |
| `@escoba15/game/deck` | Las 40 cartas ([`ENT-01`](../domain/card.md)) y el mezclado Fisher-Yates con el generador | `NFR-GAM-01` |
| `@escoba15/game/state` | `start(seed, sides)` y `apply(state, move)`: el estado de [`ENT-10`](../domain/game.md) y las jugadas `capture` y `drop`; los errores del contrato | `FR-GAM-03` a `FR-GAM-05`, `FR-GAM-08` |
| `@escoba15/game/hints` | Las combinaciones que suman 15: búsqueda con poda, que corta una rama apenas la suma pasa de 15, filtrada por lo ya elegido | `FR-GAM-01`, `FR-GAM-02`, `FR-GAM-06` |
| `@escoba15/game/rival` | La jugada del rival de F2: arma las levantadas posibles y elige por escoba, 7 de oros, sietes, oros y cantidad | `FR-GAM-07`, `NFR-GAM-02` |
| `@escoba15/game/view` | Lo que ve cada lado: el estado sin la mano del otro ni el mazo | — |
| `@escoba15/game/score` | El puntaje de una levantada por [`RULE-08`](../rules/game.md#rule-08): fichas × multi con la regla del barrio o del día y las cábalas | `FR-RUN-03`, `FR-DLY-03`, `FR-VRS-07` |
| `@escoba15/game/run` | La corrida: rondas, metas, cobro, feria, compras y el resultado, como acciones sobre un estado que se rehace desde `{ seed, deck, actions[] }` | `FR-RUN-01` a `FR-RUN-11`, `NFR-RUN-01` |
| `@escoba15/game/daily` | La semilla y la regla del día, y el juego del desafío con su puntaje | `FR-DLY-01` a `FR-DLY-05` |
| `@escoba15/game/calendar` | El día y la semana en Buenos Aires, con aritmética pura: lo usan la app, el servidor y los tests | `FR-DLY-01`, `FR-RNK-01` |
| `@escoba15/game/match` | La partida entre dos: juegos sucesivos, el que reparte alternado, los puntos de `RULE-07` o las cábalas elegidas | `FR-VRS-06`, `FR-VRS-07` |

El estado es serializable a JSON y se guarda como `{ seed, moves[] }`: con eso se rehace entero.

## Cómo falla, y qué lo frena

| Falla | La frena | Cuándo |
|---|---|---|
| Algo en el motor usa `Math.random`, `Date.now` o el DOM | `no-restricted-globals` y `no-restricted-properties` en el lint de `packages/game` | Lint, en CI |
| La app importa una ruta interna del motor | `check:workspace` | CI |
| Una jugada inválida llega al motor | `apply` devuelve el error del contrato y no cambia el estado | Runtime |
| Un `{ seed, moves[] }` guardado con otra versión de las reglas | El estado guarda `rules_version`; si no coincide, la partida no se retoma y se avisa | Runtime |

No hay operaciones con más de una escritura: el motor no escribe en ningún lado.

## Fitness functions

| ID | Mide | Pasa cuando | Requisito |
|---|---|---|---|
| `FF-01` | Prueba por propiedades: 1 000 semillas al azar, se juegan con el rival en los dos lados, dos veces | Los dos juegos son iguales carta por carta, y las 40 cartas aparecen una vez | `NFR-GAM-01` |
| `FF-02` | Benchmark de `rival` y `hints` sobre mesas de 4 a 20 cartas, en Node | El peor caso tarda menos de 10 ms (un celular de gama media es unas diez veces más lento) | `NFR-GAM-02` |
| `FF-03` | Playwright a 360 × 740 sobre la mesa de prueba | Sin scroll horizontal; cada carta y botón mide 44 px o más | `NFR-GAM-03` |

## Un caso, de punta a punta

La mano y la mesa de prueba del PRD. El jugador toca el rey de bastos: `hints` devuelve `{3 de oros,
2 de espadas}`; la app los marca. Toca el 3 de oros: `hints` filtra y queda el 2. Toca el 2: la suma
da 15 y la app pide al modo el puntaje de la vista previa. Confirma: `apply(capture)` devuelve el
estado nuevo, sin escoba porque quedan dos cartas; la app pasa el turno y llama a `rival`, que tarda
microsegundos; la app muestra su jugada 700 ms y recién después la aplica. **El caso deja un hueco:
nada empieza un juego en `CHG-001`**, porque los modos llegan después ([`DLT-0001`](../../changes/CHG-001/deltas/DLT-0001.md)).

## Decisiones

| # | Decision | Discarded, and why | Status | Date |
|---|---|---|---|---|
| 1 | Búsqueda con poda por suma para las ayudas | Recorrer todos los subconjuntos: la mesa no tiene tope y con 20 cartas son más de un millón | accepted | 2026-12-01 |
| 2 | El rival es una regla de prioridades, no una búsqueda | Minimax con información oculta: el PRD deja la dificultad fuera de alcance | accepted | 2026-12-01 |
| 3 | La pausa de 700 ms la pone la app, no el motor | El motor con tiempos: deja de ser puro | accepted | 2026-12-01 |
| 4 | Alea copiado, no `seedrandom` como dependencia | Una dependencia por 30 líneas | accepted | 2026-12-01 |
