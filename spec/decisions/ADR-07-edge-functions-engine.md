---
title: "ADR-07 · Las funciones del servidor corren el mismo motor"
description: Edge Functions en Deno que importan packages/game para el ranking y la partida online
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-07 · Las funciones del servidor corren el mismo motor

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-RNK-01` · `FR-VRS-05` · `NFR-RUN-01`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Edge Functions de Supabase (Deno) que usan `packages/game` copiado a `supabase/functions/_shared/game` al servir** | Bajo: el motor ya es TypeScript puro con imports `.ts`, que Deno lee tal cual | Que la copia quede vieja: un script la rehace antes de servir y un chequeo compara los hashes | `NFR-RNK-01`, `FR-VRS-05` y [`SEC-01`](../foundations/security/README.md) |
| Las reglas en SQL | Alto | Dos motores que se desincronizan ([`ARCH-01`](../foundations/architecture/overview.md), decisión 3) | Lo mismo, si no se desincronizan |

**Decision:** tres funciones: `run-seed` da la semilla de una corrida que va al ranking, `submit-score`
rehace un desafío o una corrida y guarda el puntaje, y `match` arma, une, empareja y juega las
partidas online. **Consequences:** el cliente manda solo sus acciones; las jugadas del rival y el
puntaje los calcula el servidor; el estado entero de una partida vive en una tabla sin acceso desde el
navegador.
