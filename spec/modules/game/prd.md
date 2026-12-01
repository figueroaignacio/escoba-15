---
title: game
description: La mesa de la Escoba de 15, la base de todos los modos
owner: Nacho
version: "1.3"
updated: "2026-12-01"
status: specified
---

# game · La mesa

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), juega un juego
de Escoba ([`ENT-10`](../../foundations/domain/game.md)) contra un rival de la máquina o contra otra
persona. Lo empieza el modo que lo usa, o la partida libre (F4): una ronda ([`ENT-06`](../../foundations/domain/round.md)), una
partida ([`ENT-11`](../../foundations/domain/match.md)), el tutorial o el desafío del día. Termina
cuando el mazo y las manos se vacían, y le devuelve al modo lo que levantó cada lado. **El trabajo:
jugar la Escoba de siempre sin hacer cuentas de memoria y entendiendo cada jugada.** Este módulo no
puntúa: cada modo puntúa con [`RULE-07`](../../foundations/rules/game.md#rule-07) o
[`RULE-08`](../../foundations/rules/game.md#rule-08).

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Juegos terminados sobre juegos empezados | Sin dato: producto nuevo | 80 % | 2027-03-01 | [`EVT-02`](../../foundations/tracking/README.md#evt-02) · [`EVT-03`](../../foundations/tracking/README.md#evt-03) |

## Appetite and out of scope

**Apetito:** dos semanas. **Fuera de alcance:** el puntaje y la meta (los ponen `run` y `versus`), la
feria y las cábalas, el juego online (lo sincroniza `versus`), las ayudas que se apagan (las apaga
`settings`) y niveles de dificultad del rival.

## Flows

### F1 · Jugar un turno

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Elige una carta de la mano |
| 2 | — | Marca en la mesa las cartas que pueden sumar 15 con ella, y en la mano las cartas que pueden levantar algo |
| 3 | guest · player | Elige cartas de la mesa |
| 4 | — | Muestra la suma en la barra de 15 y, si da 15, lo que sumaría la levantada según el modo |
| 5 | guest · player | Confirma la levantada |
| 6 | — | Se lleva las cartas, marca escoba si la mesa quedó vacía ([`RULE-03`](../../foundations/rules/game.md#rule-03)) y anota quién levantó último |
| 7 | — | Pasa el turno al rival: F2 |

### F2 · Turno del rival de la máquina

| Step | Role | Does |
|---|---|---|
| 1 | — | Elige la jugada: la escoba primero, después el 7 de oros, los sietes, los oros y más cartas; si no puede levantar, tira su carta de menor valor |
| 2 | — | Muestra la carta del rival y las de la mesa que se lleva |
| 3 | guest · player | Ve la jugada del rival antes de que se aplique |
| 4 | — | Hace la jugada y devuelve el turno: F1, o F3 si las dos manos quedaron vacías |

### F3 · Repartir y terminar

| Step | Role | Does |
|---|---|---|
| 1 | — | Al empezar, reparte cuatro a la mesa y tres a cada lado; aplica [`RULE-05`](../../foundations/rules/game.md#rule-05) |
| 2 | — | Cuando las dos manos se vacían y queda mazo, reparte tres a cada lado ([`RULE-06`](../../foundations/rules/game.md#rule-06)) |
| 3 | — | Cuando no queda mazo, da lo de la mesa a quien levantó último ([`RULE-04`](../../foundations/rules/game.md#rule-04)) y termina el juego |
| 4 | guest · player | Ve el cierre del juego y vuelve al modo que lo empezó |

### F4 · Partida libre

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Abre la app y toca "Jugar una mano" |
| 2 | — | Empieza un juego contra el primer rival, sin puntaje ni meta: F3, F1 y F2 |
| 3 | guest · player | Ve, al terminar, las cartas, los oros, los sietes y las escobas de cada lado |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · tirar | F1.5 | El jugador tira la carta elegida a la mesa en vez de levantar | F2 |
| Alternate · cambiar de carta | F1.3 | El jugador elige otra carta de la mano o suelta la elegida; se borra lo elegido en la mesa | F1.1 |
| Exception · suma distinta de 15 | F1.4 | La suma no da 15: no se puede confirmar, se dice cuánto falta o que se pasó | F1.3 |
| Exception · el modo termina | F1.1 | La ronda llega a la meta, o la partida se abandona | El juego `abandoned` |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-GAM-01` | When the player picks a hand card, the system shall highlight every table card that belongs to some combination summing 15 with it, narrowing as table cards are picked | Nadie hace la cuenta de memoria | guest · player | `AC1` · `AC2` | F1 | `specified` |
| `FR-GAM-02` | While a hand card is picked, the system shall show the sum in a 15-segment bar, with the cards added and how far it is from 15 | Se lee en un vistazo | guest · player | `AC1` | F1 | `specified` |
| `FR-GAM-03` | When the picked cards sum exactly 15, the system shall enable the capture and, if the mode scores, show what it would add; otherwise it shall keep the capture disabled | [`RULE-02`](../../foundations/rules/game.md#rule-02); cada jugada se entiende antes de hacerla. El puntaje lo dan `run` y `versus`; la partida libre no puntúa | guest · player | `AC1` · `AC2` | F1 | `specified` |
| `FR-GAM-04` | When the player confirms a capture, the system shall move the cards to their captured pile and, if the table is left empty, mark an escoba with a banner | [`RULE-03`](../../foundations/rules/game.md#rule-03) | guest · player | `AC1` · `AC2` | F1 | `specified` |
| `FR-GAM-05` | When the player drops a hand card, the system shall place it on the table and pass the turn | [`RULE-02`](../../foundations/rules/game.md#rule-02) | guest · player | `AC1` | F1 | `specified` |
| `FR-GAM-06` | The system shall mark each hand card that can capture something | Enseña sin decir qué jugar. `settings` la puede apagar | guest · player | `AC1` | F1 | `specified` |
| `FR-GAM-07` | When it is the rival's turn, the system shall play by F2 and show its card and the table cards it takes for at least 700 ms before applying it | Se ve qué hizo el rival | guest · player | `AC1` · `AC2` | F2 | `specified` |
| `FR-GAM-08` | The system shall deal and end the game by [`RULE-04`](../../foundations/rules/game.md#rule-04), [`RULE-05`](../../foundations/rules/game.md#rule-05) and [`RULE-06`](../../foundations/rules/game.md#rule-06), and return each side's captured cards and escobas to the mode | Todos los modos juegan igual | guest · player | `AC1` · `AC2` · `AC3` | F3 | `specified` |
| `FR-GAM-09` | The system shall let the player pick cards, capture, drop and release with the keyboard: 1 to 3, Enter, T and Esc | Se juega sin mouse | guest · player | `AC1` | F1 | `specified` |
| `FR-GAM-10` | When the player opens the app, the system shall offer a free game against the first rival, with no score and no target, that ends showing what each side captured | Se puede jugar desde el primer cambio, antes que los modos | guest · player | `AC1` | F4 | `specified` |
| `NFR-GAM-01` | The system shall derive every deal from the game's seed alone, so the same seed and the same plays give the same game | El desafío del día y el online necesitan el mismo juego para todos | — | `AC1` | F3 | `specified` |
| `NFR-GAM-02` | The system shall decide the rival's play in under 100 ms with Chrome's CPU throttled six times, and under 10 ms in Node on CI | Su pausa la pone `FR-GAM-07`, no el cálculo | — | `AC1` | F2 | `specified` |
| `NFR-GAM-03` | The system shall fit the table, both hands and the actions in a 360 px wide screen, with 44 px touch targets | Se juega en el celular | — | `AC1` | F1 | `specified` |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_game` | yes | yes |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-10` | `playing` | `finished` | F3 |
| `ENT-10` | `playing` | `abandoned` | Exception · el modo termina |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `start_game` | `seed`, `mode`, `sides` | El juego en `playing`, con la mesa y las manos | `INVALID_SEED` |
| `capture` | `game_id`, `hand_card`, `table_cards[]` | El juego después de la levantada, `escoba` | `NOT_YOUR_TURN` · `CARD_NOT_IN_HAND` · `CARD_NOT_ON_TABLE` · `SUM_NOT_15` · `GAME_OVER` |
| `drop` | `game_id`, `hand_card` | El juego después de tirar | `NOT_YOUR_TURN` · `CARD_NOT_IN_HAND` · `GAME_OVER` |

Roles: `guest` · `player`, sobre su propio juego. Requirements: `FR-GAM-03` a `FR-GAM-05`, `FR-GAM-08`.

## Screens and copy

| State | es | en |
|---|---|---|
| Sin carta elegida | Elegí una carta de tu mano | Pick a card from your hand |
| Sumando | {suma} · seguí sumando | {sum} · keep adding |
| Da 15 | ¡Quince! Levantá | Fifteen! Capture |
| Se pasó | {suma} · te pasaste | {sum} · too much |
| No levanta nada | Con esta no levantás nada: tirala | Nothing to capture: drop it |
| Turno del rival | {rival} está pensando… | {rival} is thinking… |
| Escoba | ¡ESCOBA! | SWEEP! |
| Fin | Te llevaste lo que quedaba en la mesa | You took what was left on the table |
| Fin de la partida libre | Vos: {cartas} cartas, {oros} oros, {sietes} sietes, {escobas} escobas | You: {cards} cards, {golds} golds, {sevens} sevens, {sweeps} sweeps |
| Error al cargar | No pudimos repartir. Probá de nuevo | We couldn't deal. Try again |
| Cargando | Repartiendo… | Dealing… |
| Ayuda de teclado | Teclado: 1 · 2 · 3 elegís · Enter levantás · T tirás · Esc soltás | Keys: 1 · 2 · 3 pick · Enter captures · T drops · Esc lets go |
| Nombre de un naipe | {número} de {palo}, vale {valor} | {rank} of {suit}, worth {value} |
| Dorso del rival | Carta de {rival}, boca abajo | {rival}'s card, face down |

Los botones: **Levantar** (`chips`) y **Tirar a la mesa** (`mult`), del [Brand System](../../foundations/brand/README.md).

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-GAM-01.AC1` | La mesa y la mano de prueba | El jugador elige el rey de bastos | Se marcan el 3 de oros y el 2 de espadas, y nada más |
| `FR-GAM-01.AC2` | El rey de bastos elegido | Elige el 3 de oros | Queda marcado solo el 2 de espadas |
| `FR-GAM-02.AC1` | El rey de bastos y el 3 de oros elegidos | — | La barra muestra 13 de 15 y "13 · seguí sumando" |
| `FR-GAM-03.AC1` | Rey de bastos, 3 de oros y 2 de espadas elegidos | — | Levantar se habilita |
| `FR-GAM-03.AC2` | Rey de bastos y sota de oros elegidos | — | Levantar sigue deshabilitado y dice "18 · te pasaste" |
| `FR-GAM-04.AC1` | Rey de bastos, 3 de oros y 2 de espadas elegidos | Levanta | Las tres pasan a lo levantado y en la mesa quedan el 6 de copas y la sota de oros, sin escoba |
| `FR-GAM-04.AC2` | Mesa con 5 de copas y 3 de bastos; en la mano, 7 de oros | Levanta las tres | Se marca escoba y aparece "¡ESCOBA!" |
| `FR-GAM-05.AC1` | La sota de copas elegida | La tira | Queda en la mesa y el turno pasa al rival |
| `FR-GAM-06.AC1` | La mano de prueba | — | El rey de bastos y el 7 de oros tienen la marca; la sota de copas, no |
| `FR-GAM-07.AC1` | Turno del rival, que puede hacer escoba | Juega | Hace la escoba, y su jugada se ve al menos 700 ms antes de aplicarse |
| `FR-GAM-07.AC2` | Turno del rival, que no puede levantar | Juega | Tira su carta de menor valor |
| `FR-GAM-08.AC1` | Una mesa inicial que suma 15 | Se reparte | El que reparte se la lleva con una escoba |
| `FR-GAM-08.AC2` | Las dos manos vacías y mazo con cartas | Termina el turno | Se reparten tres a cada lado |
| `FR-GAM-08.AC3` | Sin mazo ni manos, dos cartas en la mesa, el jugador levantó último | Termina el juego | Las dos van al jugador, sin escoba, y el modo recibe lo levantado |
| `FR-GAM-10.AC1` | La app recién abierta | El jugador toca "Jugar una mano" | Se reparte contra Tano Ricci y, al terminar, se ven las cartas, los oros, los sietes y las escobas de cada lado |
| `FR-GAM-09.AC1` | La mano de prueba | Toca 1, elige mesa y toca Enter | Levanta igual que con el mouse |
| `NFR-GAM-01.AC1` | La semilla `prueba-01` | Se juega dos veces con las mismas jugadas | Los dos juegos son iguales carta por carta |
| `NFR-GAM-02.AC1` | Una mesa de diez cartas | El rival decide | Tarda menos de 100 ms con la CPU limitada seis veces, y menos de 10 ms en Node |
| `NFR-GAM-03.AC1` | Una pantalla de 360 px | Se abre la mesa | No hay scroll horizontal y cada carta y botón mide al menos 44 px |

## Test data

| Dato | Valor |
|---|---|
| Mesa de prueba | 3 de oros, 2 de espadas, 6 de copas, sota de oros |
| Mano de prueba | Rey de bastos, 7 de oros, sota de copas (esta no levanta nada) |
| Semilla | `prueba-01` |
| Rival | Tano Ricci, Boedo ([`ENT-07`](../../foundations/domain/rival.md)) |

## Variations

Ninguna en este módulo. La marca de `FR-GAM-06` y la barra de `FR-GAM-02` se apagan desde `settings`;
la velocidad del rival de `FR-GAM-07`, también.
