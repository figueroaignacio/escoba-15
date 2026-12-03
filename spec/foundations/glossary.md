---
title: Glossary
description: What each thing is called, and the names no longer used
owner: Nacho
version: "1.3"
updated: "2026-12-02"
source: spec/foundations/glossary.md
---

Every name used in the product, with the one way to write it, in code and on screen. Definitions live
in the domain; this page only names ([`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01)).

`Name` is the name in code, in English. Each locale of `locales` in `workspace.yaml` has a column,
headed by its code, with what a person reads on screen; one left empty shows the name
([`DEC-33`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-33-names-per-locale.md)).
Add a column when you add a locale, for example `es`.

| Name | Is | Defined in | en | es |
|---|---|---|---|---|
| Escoba 15 | El nombre del producto, con mayúscula y un espacio | [Brand Guidelines](brand/identity.md#name) | Escoba 15 | Escoba 15 |
| `Card` | Entidad | [`ENT-01`](domain/card.md) | Card | Carta |
| `Deck` | Entidad | [`ENT-02`](domain/deck.md) | Deck | Baraja |
| `Player` | Entidad | [`ENT-03`](domain/player.md) | Player | Jugador |
| `DeckUnlock` | Entidad | [`ENT-04`](domain/deck-unlock.md) | Unlocked deck | Baraja desbloqueada |
| `Run` | Entidad | [`ENT-05`](domain/run.md) | Run | Corrida |
| `Round` | Entidad | [`ENT-06`](domain/round.md) | Round | Ronda |
| `Rival` | Entidad | [`ENT-07`](domain/rival.md) | Rival | Rival |
| `Charm` | Entidad | [`ENT-08`](domain/charm.md) | Charm | Cábala |
| `RunCharm` | Entidad | [`ENT-09`](domain/run-charm.md) | Charm in a run | Cábala de la corrida |
| `Game` | Entidad | [`ENT-10`](domain/game.md) | Game | Juego |
| `Match` | Entidad | [`ENT-11`](domain/match.md) | Match | Partida |
| `Invitation` | Entidad | [`ENT-12`](domain/invitation.md) | Invitation | Invitación |
| `DailyChallenge` | Entidad | [`ENT-13`](domain/daily-challenge.md) | Daily challenge | Desafío del día |
| `RankingEntry` | Entidad | [`ENT-14`](domain/ranking-entry.md) | Ranking entry | Puesto en el ranking |
| `guest` | Rol | [Roles & Permissions](roles/README.md) | Guest | Invitado |
| `player` | Rol | [Roles & Permissions](roles/README.md) | Player | Jugador con cuenta |
| `active` | Estado de `Player` | ENT-03 | Active | Activa |
| `deleted` | Estado de `Player` | ENT-03 | Deleted | Borrada |
| `erased` | Estado de `Player` | ENT-03 | Erased | Eliminada |
| `locked` | Estado de `DeckUnlock` | ENT-04 | Locked | Bloqueada |
| `unlocked` | Estado de `DeckUnlock` | ENT-04 | Unlocked | Desbloqueada |
| `in_progress` | Estado de `Run` | ENT-05 | In progress | En curso |
| `won` | Estado de `Run` | ENT-05 | Won | Ganada |
| `lost` | Estado de `Run` | ENT-05 | Lost | Perdida |
| `abandoned` | Estado de `Run`, `Game` y `Match` | ENT-05 · ENT-10 · ENT-11 | Abandoned | Abandonada |
| `playing` | Estado de `Round`, `Game` y `Match` | ENT-06 · ENT-10 · ENT-11 | Playing | En juego |
| `target_reached` | Estado de `Round` | ENT-06 | Target reached | Meta superada |
| `deck_exhausted` | Estado de `Round` | ENT-06 | Out of cards | Mazo terminado |
| `offered` | Estado de `RunCharm` | ENT-09 | At the fair | En la feria |
| `bought` | Estado de `RunCharm` | ENT-09 | Bought | Comprada |
| `sold` | Estado de `RunCharm` | ENT-09 | Sold | Vendida |
| `finished` | Estado de `Game` y `Match` | ENT-10 · ENT-11 | Finished | Terminada |
| `waiting_for_opponent` | Estado de `Match` | ENT-11 | Waiting for opponent | Esperando rival |
| `pending` | Estado de `Invitation` | ENT-12 | Pending | Pendiente |
| `accepted` | Estado de `Invitation` | ENT-12 | Accepted | Aceptada |
| `expired` | Estado de `Invitation` | ENT-12 | Expired | Vencida |
| `escoba` | Levantar dejando la mesa vacía | [`RULE-03`](rules/game.md#rule-03) | Sweep | Escoba |
| `chips` | Lo que da cada carta levantada | [`RULE-08`](rules/game.md#rule-08) | Chips | Fichas |
| `mult` | Lo que multiplica las fichas | [`RULE-08`](rules/game.md#rule-08) | Mult | Multi |
| `money` | La plata de una corrida | ENT-05 | Money | Plata |
| `fair` | Donde se compran cábalas entre rondas | ENT-09 | Fair | Feria |
| `table` | Las cartas a la vista, para levantar | ENT-10 | Table | Mesa |
| `hand` | Las cartas de un lado | ENT-10 | Hand | Mano |
| `stock` | Lo que queda por repartir | ENT-10 | Stock | Mazo |
| `capture` | Llevarse cartas que suman 15 | [`RULE-02`](rules/game.md#rule-02) | Capture | Levantar |
| `drop` | Dejar una carta en la mesa sin levantar | [`RULE-02`](rules/game.md#rule-02) | Drop | Tirar |
| `gold` | Palo de `Card` | [`ENT-01`](domain/card.md) | Coins | Oros |
| `cup` | Palo de `Card` | [`ENT-01`](domain/card.md) | Cups | Copas |
| `sword` | Palo de `Card` | [`ENT-01`](domain/card.md) | Swords | Espadas |
| `club` | Palo de `Card` | [`ENT-01`](domain/card.md) | Clubs | Bastos |
| `jack` | Figura, el 10 de `Card` | [`ENT-01`](domain/card.md) | Jack | Sota |
| `knight` | Figura, el 11 de `Card` | [`ENT-01`](domain/card.md) | Knight | Caballo |
| `king` | Figura, el 12 de `Card` | [`ENT-01`](domain/card.md) | King | Rey |

## Names no longer used

| Old name | Now |
|---|---|
