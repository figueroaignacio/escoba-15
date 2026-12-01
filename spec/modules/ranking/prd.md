---
title: ranking
description: El ranking del desafío del día y de las corridas de la semana, con puntajes que rehace el servidor
owner: Nacho
version: "1.1"
updated: "2026-12-01"
status: specified
---

# ranking · El ranking

## Frame

Cualquiera abre el ranking desde el inicio y ve dos tablas: el desafío de hoy
([`daily`](../daily/prd.md)) y las corridas de esta semana ([`run`](../run/prd.md)). Un jugador con
cuenta ([`ENT-03`](../../foundations/domain/player.md)) entra solo, al terminar un desafío o una
corrida, con el puntaje que el servidor vuelve a calcular desde la semilla y las jugadas
([`ENT-14`](../../foundations/domain/ranking-entry.md)). **El trabajo: compararse con otros, sabiendo
que nadie hizo trampa.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Jugadores con cuenta que entran al ranking cada semana | Sin dato: producto nuevo | 40 % | 2027-03-01 | [`EVT-06`](../../foundations/tracking/README.md#evt-06) |

## Appetite and out of scope

**Apetito:** una semana. **Fuera de alcance:** ranking entre amigos, por país, histórico y premios.

## Flows

### F1 · Ver el ranking

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Ranking" en el inicio |
| 2 | — | Muestra el de hoy y el de la semana: los 50 primeros con puesto, apodo y puntaje |
| 3 | — | Si tiene cuenta y está en esa tabla, marca su fila, aunque esté más abajo de los 50 |

### F2 · Entrar al ranking

| Step | Role | Does |
|---|---|---|
| 1 | player | Termina un desafío o una corrida |
| 2 | — | Manda la semilla y las jugadas al servidor |
| 3 | — | El servidor rehace el juego con el motor y calcula el puntaje |
| 4 | — | Si es mejor que el que tenía en esa tabla, lo guarda y le dice su puesto |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · invitado | F1.3 | Ve "Creá tu cuenta para aparecer acá" | `account` F1 |
| Exception · no coincide | F2.3 | Las jugadas no son válidas: no guarda nada | F1 |
| Exception · sin conexión | F2.2 | Guarda el envío y lo manda al volver la conexión | F2.2 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-RNK-01` | The system shall keep one board per day for the daily, and one per week, Monday to Sunday in Buenos Aires, for runs | [`ENT-14`](../../foundations/domain/ranking-entry.md) | — | `AC1` | F2 | `specified` |
| `FR-RNK-02` | When a player finishes a daily or a run, the system shall recompute the score on the server from the seed and the plays, and store it if it beats their entry on that board | [`DEC-02`](../../decisions/DEC-02-server-recomputes-scores.md); [`SEC-01`](../../foundations/security/README.md) | player | `AC1` · `AC2` | F2 | `specified` |
| `FR-RNK-03` | The system shall show the top 50 of each board with position, nickname and score, and the player's own row | Se ve dónde está | guest · player | `AC1` | F1 | `specified` |
| `FR-RNK-04` | The system shall hide deleted accounts and show erased ones as "anonymous player" | [`Privacy`](../../foundations/privacy/README.md) | guest · player | `AC1` | F1 | `specified` |
| `FR-RNK-05` | While offline, the system shall keep the finished game and send it when the connection returns | Se juega en el subte | player | `AC1` | F2 | `specified` |
| `NFR-RNK-01` | The system shall never store a score sent by a client | [`SEC-01`](../../foundations/security/README.md) | — | `AC1` | F2 | `specified` |

## Permissions

| Action | guest | player |
|---|---|---|
| `see_ranking` | yes | yes |
| `enter_ranking` | no | own |

## States

Ninguna entidad cambia de estado.

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `submit_score` | `board`, `seed`, `moves`, y las compras si es una corrida | El puntaje y el puesto | `NOT_SIGNED_IN` · `INVALID_GAME` · `BOARD_CLOSED` |
| `get_board` | `board` | Los 50 primeros y la fila propia | `UNKNOWN_BOARD` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-RNK-01.AC1` | Una corrida terminada el domingo a las 23:30 en Buenos Aires | Entra al ranking | Va a la semana que termina ese domingo |
| `FR-RNK-02.AC1` | Un desafío jugado con 320 puntos | Se manda | El servidor calcula 320 y lo guarda |
| `FR-RNK-02.AC2` | Un mejor de 400 en la semana | Manda una corrida de 300 | Su entrada sigue en 400 |
| `FR-RNK-03.AC1` | 60 jugadores y él en el puesto 55 | Abre el ranking | Ve los 50 primeros y su fila, 55 |
| `FR-RNK-04.AC1` | Una cuenta borrada y otra eliminada | Se abre el ranking | La borrada no está; la eliminada dice "jugador anónimo" |
| `FR-RNK-05.AC1` | Sin conexión | Termina un desafío y vuelve la conexión | Su puntaje entra al ranking |
| `NFR-RNK-01.AC1` | Un envío que dice 9 999 puntos con jugadas que dan 120 | Se manda | Se guarda 120 |

## Screens and copy

| State | es | en |
|---|---|---|
| Ranking | Ranking · Hoy · Esta semana · Puesto · Apodo · Puntaje | Ranking · Today · This week · Rank · Nickname · Score |
| Propia | Vos, puesto {n} | You, rank {n} |
| Invitado | Creá tu cuenta para aparecer acá | Create an account to show up here |
| Anónimo | jugador anónimo | anonymous player |
| Nuevo puesto | ¡Entraste al ranking en el puesto {n}! | You're on the board at rank {n}! |

## Test data

| Dato | Valor |
|---|---|
| Desafío | El de 2026-12-02 de [`daily`](../daily/prd.md#test-data) |
| Corrida | La semilla `corrida-01` de [`run`](../run/prd.md#test-data) |

## Variations

Ninguna.
