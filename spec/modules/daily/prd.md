---
title: daily
description: El desafío del día: el mismo juego y la misma regla para todos, con su puntaje
owner: Nacho
version: "1.2"
updated: "2026-12-01"
status: in_review
---

# daily · El desafío del día

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), abre el desafío
del día ([`ENT-13`](../../foundations/domain/daily-challenge.md)) desde el inicio. Juega un juego con
la semilla y la regla del día, iguales para todos, contra Tano Ricci, y suma puntos por
[`RULE-08`](../../foundations/rules/game.md#rule-08) sin cábalas ni meta. Termina con su puntaje; con
cuenta, entra al ranking del día ([`ranking`](../ranking/prd.md)). **El trabajo: una razón corta para
volver cada día y compararse.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Jugadores que juegan el desafío dos días seguidos, sobre los que lo juegan | Sin dato: producto nuevo | 30 % | 2027-03-01 | [`EVT-02`](../../foundations/tracking/README.md#evt-02), `mode` `daily` |

## Appetite and out of scope

**Apetito:** una semana. **Fuera de alcance:** desafíos de días pasados, premios, cábalas y cargar
desafíos a mano.

## Flows

### F1 · Jugar el desafío

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Desafío del día" en el inicio, que muestra la regla de hoy |
| 2 | — | Reparte con la semilla del día y muestra la regla arriba de la mesa: `game` F3 |
| 3 | guest · player | Juega sus turnos, con la vista previa del puntaje: `game` F1, y el rival `game` F2 |
| 4 | — | Al terminar, muestra su puntaje, su mejor de hoy y cuánto falta para el próximo |
| 5 | player | Entra al ranking del día con su mejor puntaje: `ranking` F2 |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · invitado | F1.5 | Ve su puntaje y "Creá tu cuenta para entrar al ranking" | `account` F1 |
| Alternate · otra vez | F1.4 | Lo juega de nuevo: cuenta el mejor | F1.2 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-DLY-01` | The system shall derive the day's seed from the date in Buenos Aires time, the same for everyone | [`ENT-13`](../../foundations/domain/daily-challenge.md) | guest · player | `AC1` | F1 | `in_review` |
| `FR-DLY-02` | The system shall pick the day's rule from a fixed list, in order by date | Cada día se juega distinto | guest · player | `AC1` | F1 | `in_review` |
| `FR-DLY-03` | When the player captures in the daily, the system shall score it by RULE-08 with the day's rule and no charms | Todos con las mismas condiciones | guest · player | `AC1` | F1 | `in_review` |
| `FR-DLY-04` | When the daily ends, the system shall show the score, the best of the day and the time to the next one | Da ganas de volver mañana | guest · player | `AC1` | F1 | `in_review` |
| `FR-DLY-05` | The system shall let the player replay the day's challenge and keep the best score | [`ENT-14`](../../foundations/domain/ranking-entry.md) guarda el mejor | guest · player | `AC1` | F1 | `in_review` |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_daily` | yes | yes |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-10` | `playing` | `finished` | F1 |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `get_daily` | `date` | `date`, `seed`, `twist` | `INVALID_DATE` |

Lo que entra al ranking lo maneja [`ranking`](../ranking/prd.md#contracts).

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-DLY-01.AC1` | Dos jugadores, el 2026-12-02 en Buenos Aires | Abren el desafío | Reciben las mismas cartas |
| `FR-DLY-02.AC1` | Dos fechas seguidas | Se abre cada una | Cada una tiene la regla que le toca en la lista |
| `FR-DLY-03.AC1` | La regla "cada oro suma 2 de multi" | Levanta el 7 de copas con la sota de copas | El multi es 1; con el 2 de oros y la sota de copas, 3 |
| `FR-DLY-04.AC1` | Termina el desafío | — | Ve su puntaje, su mejor de hoy y "El próximo en {horas} h" |
| `FR-DLY-05.AC1` | Un mejor de 300 | Lo juega otra vez y hace 250 | Su mejor sigue siendo 300 |

## Screens and copy

| State | es | en |
|---|---|---|
| Inicio | Desafío del día · Hoy {regla} | Daily challenge · Today {regla} |
| Mesa | Regla de hoy: {regla} | Today's rule: {regla} |
| Fin | Hiciste {puntos} · Tu mejor de hoy: {mejor} · El próximo en {horas} h | You made {puntos} · Your best today: {mejor} · Next one in {horas} h |
| Invitado | Creá tu cuenta para entrar al ranking | Create an account to join the ranking |

**Las reglas, en orden:** cada oro suma 2 de multi · las escobas dan ×3 · cada siete suma 20 fichas
· las figuras suman 15 fichas · cada copa suma 1 de multi · levantar cuatro o más da ×2 · sin regla.

## Test data

| Dato | Valor |
|---|---|
| Fecha | 2026-12-02, Buenos Aires |

## Variations

Ninguna.
