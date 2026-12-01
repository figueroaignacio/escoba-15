---
title: versus
description: La partida entre dos personas: en el mismo dispositivo u online, clásica o con cábalas
owner: Nacho
version: "1.2"
updated: "2026-12-01"
status: in_review
---

# versus · Dos personas

## Frame

Dos personas juegan una partida ([`ENT-11`](../../foundations/domain/match.md)) con la mesa de
[`game`](../game/prd.md). **En el mismo dispositivo** cualquiera puede, pasándose el celular. **Online**
hace falta cuenta ([`account`](../account/prd.md)): uno arma la partida y manda un link o un código
([`ENT-12`](../../foundations/domain/invitation.md)), o los dos buscan rival y el sistema los junta. Se
juega clásica, a 15 puntos ([`RULE-07`](../../foundations/rules/game.md#rule-07)), o con cábalas
([`RULE-08`](../../foundations/rules/game.md#rule-08)). Termina con un ganador, o abandonada.
**El trabajo: jugar a la Escoba con alguien, cerca o lejos.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Partidas online terminadas sobre empezadas | Sin dato: producto nuevo | 70 % | 2027-03-01 | [`EVT-02`](../../foundations/tracking/README.md#evt-02) · [`EVT-03`](../../foundations/tracking/README.md#evt-03), `mode` `match_*` |

## Appetite and out of scope

**Apetito:** tres semanas. **Fuera de alcance:** chat, más de dos personas, espectadores, apuestas y
torneos ([definición](../../changes/CHG-001/definition.md)).

## Flows

### F1 · En el mismo dispositivo

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Dos personas" y elige "En este dispositivo", el modo y los dos nombres |
| 2 | — | Reparte; el primer juego lo reparte uno sorteado con la semilla, después se alternan ([`RULE-06`](../../foundations/rules/game.md#rule-06)) |
| 3 | — | Antes de cada turno tapa las manos y dice "Pasale el celu a {nombre}" |
| 4 | guest · player | Toca "Listo": ve su mano y juega `game` F1 |
| 5 | — | Al terminar cada juego, muestra los puntos de los dos; si alguien ganó: F5, si no, otro juego: F1.2 |

### F2 · Armar una partida online

| Step | Role | Does |
|---|---|---|
| 1 | player | Elige "Online", "Armar partida" y el modo |
| 2 | — | Crea la partida `waiting_for_opponent` y una invitación con link y código de seis letras, que vence en 24 horas |
| 3 | player | Comparte el link o dicta el código, y espera |

### F3 · Entrar a una partida

| Step | Role | Does |
|---|---|---|
| 1 | player | Abre el link, o escribe el código en "Entrar con código" |
| 2 | — | Lo suma a la partida, que pasa a `playing`: F4 |

### F4 · Jugar online

| Step | Role | Does |
|---|---|---|
| 1 | — | Reparte en el servidor; cada uno ve solo su mano |
| 2 | player | Juega en su turno: `game` F1 |
| 3 | — | El servidor valida la jugada con el motor y se la muestra al otro |
| 4 | — | Al terminar cada juego, suma los puntos; si alguien ganó: F5, si no, otro juego: F4.1 |

### F5 · Terminar la partida

| Step | Role | Does |
|---|---|---|
| 1 | — | Marca la partida `finished` con el ganador |
| 2 | guest · player | Ve el resultado de cada juego y ofrece la revancha |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · buscar rival | F2.1 | Toca "Buscar rival": espera en la cola de su modo hasta que aparezca otro | F4 |
| Alternate · cancelar | F2.3 | Cancela la espera: la partida queda `abandoned` | El inicio |
| Alternate · revancha | F5.2 | Los dos aceptan: otra partida con el mismo modo | F4 · F1 |
| Exception · se desconecta | F4.2 | Tiene 60 segundos para volver; si no vuelve, la partida queda `abandoned` y gana el otro | F5.2 |
| Exception · abandona | F4.2 | Confirma "Abandonar": gana el otro | F5.2 |
| Exception · invitación vencida | F3.1 | El código venció o la partida ya empezó: lo dice | El inicio |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-VRS-01` | The system shall let two people play on one device, hiding both hands between turns until the next player confirms | Nadie ve la mano del otro | guest · player | `AC1` | F1 | `in_review` |
| `FR-VRS-02` | When a player creates an online match, the system shall give a link and a six-letter code that expire in 24 hours | [`DEC-01`](../../decisions/DEC-01-invitation-24h.md); [`ENT-12`](../../foundations/domain/invitation.md) | player | `AC1` | F2 | `in_review` |
| `FR-VRS-03` | When a player opens a valid link or code, the system shall join them to the match and start it | [`ENT-11`](../../foundations/domain/match.md) | player | `AC1` · `AC2` | F3 | `in_review` |
| `FR-VRS-04` | When two players look for a rival in the same mode, the system shall pair them in arrival order | Jugar sin conocer a nadie | player | `AC1` | F2 | `in_review` |
| `FR-VRS-05` | The system shall deal and validate every online play on the server with the engine, and send each player only their own view | El servidor manda ([`SEC-01`](../../foundations/security/README.md)) | player | `AC1` · `AC2` | F4 | `in_review` |
| `FR-VRS-06` | When a game of a classic match ends, the system shall give points by RULE-07, and end the match when a side reaches 15, the higher one winning if both do | [`RULE-07`](../../foundations/rules/game.md#rule-07) | guest · player | `AC1` | F1 · F4 | `in_review` |
| `FR-VRS-07` | In a charms match, the system shall let each player draft two charms from six at the start, score captures by RULE-08 and end after three games, the higher total winning | La partida con cábalas de la definición | guest · player | `AC1` | F1 · F4 | `in_review` |
| `FR-VRS-08` | When a player disconnects, the system shall wait 60 seconds and, if they do not return, mark the match abandoned with the other as winner | [`ENT-11`](../../foundations/domain/match.md) | player | `AC1` | F4 | `in_review` |
| `NFR-VRS-01` | The system shall show a play to the other player in under 500 ms on the same network | Se siente en vivo | — | `AC1` | F4 | `in_review` |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_same_device` | yes | yes |
| `create_match` · `join_match` · `find_match` | no | yes |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-11` | `waiting_for_opponent` | `playing` | F3 · Alternate · buscar rival |
| `ENT-11` | `playing` | `finished` | F5 |
| `ENT-11` | `playing` | `abandoned` | Exception · se desconecta · Exception · abandona |
| `ENT-11` | `waiting_for_opponent` | `abandoned` | Alternate · cancelar |
| `ENT-12` | `pending` | `accepted` | F3 |
| `ENT-12` | `pending` | `expired` | Exception · invitación vencida |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `create_match` | `mode` | La partida y la invitación | `NOT_SIGNED_IN` |
| `join_match` | `code` | La partida `playing` | `CODE_EXPIRED` · `MATCH_FULL` · `OWN_MATCH` |
| `find_match` | `mode` | La partida, cuando aparece rival | `ALREADY_QUEUED` |
| `play_move` | `match`, la jugada | La vista del jugador | Los de [`game`](../game/prd.md#contracts) · `NOT_IN_MATCH` |
| `leave_match` | `match` | La partida `abandoned` | `MATCH_OVER` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-VRS-01.AC1` | Ana y Beto en un celular | Ana termina su turno | Las manos se tapan hasta que Beto toca "Listo" |
| `FR-VRS-02.AC1` | Con cuenta | Arma una partida clásica | Recibe un link y un código de seis letras que vencen en 24 horas |
| `FR-VRS-03.AC1` | Un código válido | Otro jugador lo escribe | Los dos están en la partida y empieza |
| `FR-VRS-03.AC2` | Un código de hace 25 horas | Lo escribe | Dice que venció |
| `FR-VRS-04.AC1` | Dos jugadores buscando clásica | — | Quedan en la misma partida |
| `FR-VRS-05.AC1` | Una partida online | Un jugador juega fuera de su turno | El servidor responde `NOT_YOUR_TURN` y nada cambia |
| `FR-VRS-05.AC2` | Una partida online | Un jugador pide su vista | No recibe la mano del otro |
| `FR-VRS-06.AC1` | 13 a 12, y en el juego Ana hace 3 y Beto 2 | Termina el juego | Ana gana 16 a 14 |
| `FR-VRS-07.AC1` | Una partida con cábalas | Empieza | Cada uno elige dos de seis, y la partida termina después del tercer juego |
| `FR-VRS-08.AC1` | Beto se desconecta | Pasan 60 segundos | La partida queda `abandoned` y gana Ana |
| `NFR-VRS-01.AC1` | Dos navegadores en la misma red | Ana juega | Beto ve la jugada en menos de 500 ms |

## Screens and copy

| State | es | en |
|---|---|---|
| Elegir | Dos personas · En este dispositivo · Online · Clásica a 15 · Con cábalas | Two players · On this device · Online · Classic to 15 · With charms |
| Pasar | Pasale el celu a {nombre} · Listo | Pass the phone to {nombre} · Ready |
| Armar | Armar partida · Buscar rival · Entrar con código · Tu código: {código} · Vence en 24 h | Create match · Find a rival · Join with code · Your code: {código} · Expires in 24 h |
| Esperando | Esperando rival… · Cancelar | Waiting for a rival… · Cancel |
| Desconexión | {nombre} se desconectó. Lo esperamos {segundos} s | {nombre} disconnected. Waiting {segundos} s |
| Fin | Ganó {nombre} · {a} a {b} · Revancha | {nombre} won · {a} to {b} · Rematch |

## Test data

| Dato | Valor |
|---|---|
| Jugadores | Ana y Beto |
| Semilla | `partida-01` |

## Variations

Ninguna.
