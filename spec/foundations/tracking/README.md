---
title: Tracking Plan
description: Los eventos con que se mide cada métrica
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

Cada métrica se mide con un evento de esta tabla. Ningún evento lleva datos personales: el jugador va
por su `id` ([`Privacy`](../privacy/README.md)). La herramienta de analítica la elige `architect`.

## EVT-01 · run_finished [#evt-01]

Una corrida llega a `won` o `lost` ([`ENT-05`](../domain/run.md)). Mide la métrica norte
([`BIZ-04`](../business/north-star.md)).

| Propiedad | Qué lleva |
|---|---|
| `outcome` | `won` o `lost` |
| `rounds_won` | 0 a 4 |
| `deck` | La baraja |

## EVT-02 · game_started [#evt-02]

Empieza un juego ([`ENT-10`](../domain/game.md)).

| Propiedad | Qué lleva |
|---|---|
| `mode` | `tutorial`, `round`, `daily`, `match_classic` o `match_charms` |

## EVT-03 · game_finished [#evt-03]

Un juego llega a `finished` o `abandoned`.

| Propiedad | Qué lleva |
|---|---|
| `mode` | Como en `EVT-02` |
| `outcome` | `finished` o `abandoned` |
| `turns` | Cuántas cartas jugó el jugador |

## EVT-04 · settings_changed [#evt-04]

Un jugador cambia un ajuste ([`settings`](../../modules/settings/prd.md)).

| Propiedad | Qué lleva |
|---|---|
| `setting` | El ajuste, por ejemplo `music_volume` |

## EVT-05 · account_created [#evt-05]

Un invitado crea su cuenta ([`ENT-03`](../domain/player.md)).

| Propiedad | Qué lleva |
|---|---|
| `runs_finished` | Cuántas corridas había terminado como invitado |

## EVT-06 · ranking_entered [#evt-06]

Un puntaje entra a un ranking ([`ENT-14`](../domain/ranking-entry.md)).

| Propiedad | Qué lleva |
|---|---|
| `board` | `daily` o `weekly` |
| `rank` | El puesto |
