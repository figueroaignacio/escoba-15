---
title: "ADR-06 · Supabase local, con un stack propio y el progreso como un documento por jugador"
description: El servidor de account, ranking y versus: Supabase en Docker, tablas con RLS y el progreso en JSON
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-06 · Supabase local, con un stack propio y el progreso como un documento por jugador

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-ACC-01` · `FR-ACC-03` · `FR-RNK-01`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Supabase local (`supabase start`) en puertos 554xx; el progreso como un `jsonb` por jugador; ranking, partidas e invitaciones en tablas** | Bajo: la CLI como dependencia del repo, migraciones en `supabase/migrations` | El progreso en JSON no se consulta por campo; nada lo necesita | `NFR-ACC-01` con RLS por `auth.uid()`; la sincronización es un solo `upsert` |
| Una tabla por entidad (corridas, rondas, cábalas) | Alto: diez tablas y su sincronización campo a campo | Juntar el progreso del invitado con el de la cuenta tabla por tabla | Lo mismo, con más código |

**Decision:** Supabase local con su stack propio (`project_id = escoba15`), sin tocar el de otros
proyectos. **Consequences:** el mail del link llega a Mailpit en local; el borrado a los 30 días es una
función que corre `pg_cron` cada día; un jugador lee y escribe solo su fila de `progress` y de
`profiles`; el ranking se lee por una vista que muestra solo apodo y puntaje.
