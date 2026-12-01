---
title: Player
description: ENT-03 · Quien juega, invitado o con cuenta
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ENT-03 · Player

La persona que juega. **Empieza como invitado**: juega sin cuenta y su progreso queda en el
navegador. Si crea una cuenta, el progreso pasa a la nube y suma el ranking y el online
([`Roles & Permissions`](../roles/README.md)). Los datos personales y su borrado están en
[`Privacy`](../privacy/README.md).

**Kind:** strong · **Key:** `id`

## Fields

| Field | Type | What it holds |
|---|---|---|
| `id` | uuid | Su identificador; el invitado lo tiene solo en el navegador |
| `email` | text? | El mail con que entra, por link; solo con cuenta |
| `name` | text? | Su nombre; solo con cuenta, nunca público |
| `nickname` | text? | Su apodo, lo único que se ve en el ranking y el online; solo con cuenta |
| `level` | int | Su nivel, que sube al terminar corridas |
| `deleted_at` | date? | Cuándo pidió borrar la cuenta |

## States

| State | Means |
|---|---|
| `guest` | Juega sin cuenta |
| `active` | Tiene cuenta |
| `deleted` | Pidió borrar la cuenta; puede volver durante 30 días |
| `erased` | Sus datos se borraron; sus puntajes quedan como "jugador anónimo" |

## Transitions

| From | To | When | By |
|---|---|---|---|
| `guest` | `active` | `sign_up` [abre el link del mail] | Player |
| `active` | `deleted` | `delete_account` | Player |
| `deleted` | `active` | `sign_in` [dentro de los 30 días] | Player |
| `deleted` | `erased` | 30 días después de `deleted_at` | Sistema |
