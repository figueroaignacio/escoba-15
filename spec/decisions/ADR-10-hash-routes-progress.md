---
title: "ADR-10 · Las pantallas se eligen por el hash, y el progreso es un documento con versión"
description: Navegación sin librería, con rutas en el hash; el progreso del jugador en localStorage y en la nube
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# ADR-10 · Las pantallas se eligen por el hash, y el progreso es un documento con versión

**Status:** accepted; las rutas, superseded by [`ADR-11`](ADR-11-react-router.md) · **Date:** 2026-12-01 · **Answers:** `FR-RUN-10` · `FR-ACC-03` · `NFR-SYS-02`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Rutas en el hash (`#/feria`, `#/join/ABC123`) con un `switch`; un `Progress` con versión en `localStorage`, que se sube a `progress` si hay cuenta** | Bajo: sin dependencias | Pocas pantallas, todas conocidas | `NFR-SYS-02`; el link de una invitación funciona sin servidor de rutas |
| React Router | Bajo | 20 KB más por algo que el `switch` ya resuelve | Lo mismo, más pesado |

**Decision:** el hash. **Consequences:** el link del mail vuelve con `?code=` (PKCE) y no choca con
el hash; la corrida en curso se guarda como su semilla, su baraja y sus acciones, y se rehace con el
motor al abrir ([`FR-RUN-10`](../modules/run/prd.md)).
