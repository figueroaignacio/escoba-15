---
title: Privacy
description: Qué datos personales guarda Escoba 15, para qué, cuánto tiempo y cómo se borran
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

Solo quien crea una cuenta deja datos personales. El invitado no deja ninguno fuera de su navegador.

| Dato | De | Para qué | Público | Cuánto se guarda |
|---|---|---|---|---|
| `email` | [`ENT-03`](../domain/player.md) | Entrar con el link por mail | No | Mientras la cuenta exista, más 30 días |
| `name` | ENT-03 | Saludar en el perfil | No | Igual |
| `nickname` | ENT-03 | Mostrarse en el ranking y el online | Sí, con el puntaje | Igual; después, "jugador anónimo" |
| Progreso del invitado | El navegador | Seguir donde dejó | No | Hasta que borre los datos del navegador |

## Cómo se borra

1. El jugador pide borrar la cuenta: pasa a `deleted` y deja de verse en el ranking y el online.
2. Si entra en los 30 días, vuelve a `active` con todo.
3. A los 30 días pasa a `erased`: se borran `email`, `name`, `nickname` y su progreso; sus puntajes
   ([`ENT-14`](../domain/ranking-entry.md)) quedan sin jugador, como "jugador anónimo".

**Procesa los datos:** Supabase ([`INT-01`](../integrations/README.md)). Por ahora corre local, en
Docker: ningún dato sale de la máquina del autor.
