---
title: "ADR-08 · La partida online avisa por Realtime y cada lado pide su vista"
description: postgres_changes sobre la fila pública de la partida; la vista con las cartas sale de la función match
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# ADR-08 · La partida online avisa por Realtime y cada lado pide su vista

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-VRS-01` · `FR-VRS-05` · `FR-VRS-08`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **`postgres_changes` sobre `matches` (estado, turno, versión, puntos); cada cambio dispara un pedido de la vista a `match`** | Bajo: una suscripción y un pedido por jugada | Un pedido más por jugada: en local tarda decenas de milisegundos | `NFR-VRS-01`; [`SEC-03`](../foundations/security/README.md): las cartas nunca viajan por Realtime |
| Broadcast con la vista de cada lado | Medio: un canal por jugador y la autorización del canal | Mandar una mano al canal equivocado | Lo mismo, con más riesgo |

**Decision:** `postgres_changes`, y además un aviso `broadcast` "jugué" que manda quien juega, sin cartas: con solo `postgres_changes` la jugada tardaba unos 850 ms en verse del otro lado; con el aviso, unos 120 ms. **Consequences:** la desconexión se mide con un latido cada 10
segundos a `match`; quien espera pide `check` y la función abandona la partida si el otro no late hace
60 segundos ([`FR-VRS-08`](../modules/versus/prd.md)).
