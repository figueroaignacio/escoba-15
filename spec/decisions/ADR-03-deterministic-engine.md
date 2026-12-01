---
title: "ADR-03 · El motor es un paquete puro y determinista, con su propio generador con semilla"
description: Las reglas viven en packages/game como funciones puras de la semilla y las jugadas
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-03 · El motor es un paquete puro y determinista, con su propio generador con semilla

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-GAM-01` · `NFR-GAM-02`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **`packages/game`: TypeScript puro, el estado es f(semilla, jugadas), Alea copiado adentro** | Bajo: unas 30 líneas de generador ([`MKT-02`](../foundations/market/game-engines.md)) y un reductor | Que alguien llame a `Math.random` o `Date.now` adentro: lo frena el lint ([`ARCH-02`](../foundations/architecture/game-engine.md)) | `NFR-GAM-01` por construcción; `NFR-GAM-02` sin React de por medio; el mismo motor corre en el servidor cuando `versus` y `ranking` validen |
| Adoptar boardgame.io | Medio: trae redux 4, immer 9, svelte 3, koa y socket.io, y su servidor | Duplica el tiempo real de Supabase ([`INT-01`](../foundations/integrations/README.md)); su cliente no anticipa jugadas con azar | Lo mismo, con un servidor que no vamos a usar |
| Las reglas dentro de los componentes, con `Math.random` | Bajo hoy | No se puede repetir un juego: el desafío del día y el online quedan imposibles | Ninguno de los dos |

**Decision:** `packages/game`, interno, leído desde su fuente ([`ADR-04`](ADR-04-monorepo-tooling.md)).
De boardgame.io se toma el patrón, no la librería. **Consequences:** `game` no importa React, ni la
pantalla, ni el reloj; `apps/app` le pasa jugadas y dibuja lo que devuelve.
