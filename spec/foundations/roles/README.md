---
title: Roles & Permissions
description: Quién puede hacer qué en Escoba 15
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

Hay dos roles, y los dos son el mismo jugador ([`ENT-03`](../domain/player.md)) en dos momentos. **No
hay administrador**: el desafío del día se genera solo y el ranking se arma solo.

| Role | Quién es |
|---|---|
| `guest` | Juega sin cuenta; su progreso queda en el navegador |
| `player` | Tiene cuenta; su progreso está en la nube |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_game` | yes | yes |
| `play_tutorial` | yes | yes |
| `play_run` | own | own |
| `buy_charm` · `sell_charm` | own | own |
| `play_daily` | yes | yes |
| `change_settings` | own | own |
| `choose_deck` | own | own |
| `play_same_device` | yes | yes |
| `sign_up` | yes | no |
| `sign_in` · `sign_out` | no | own |
| `sync_progress` | no | own |
| `see_ranking` | yes | yes |
| `enter_ranking` | no | own |
| `create_match` · `join_match` · `find_match` | no | yes |
| `delete_account` | no | own |
