---
title: Integrations
description: Los servicios de afuera que usa Escoba 15
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

## Providers

| INT-nn | Provider | Used for | Used by |
|---|---|---|---|
| `INT-01` | Supabase | El login con link por mail, la base de datos del progreso y el ranking, y el tiempo real de las partidas online | `apps/app` |

**Por ahora, Supabase corre local en Docker** (`supabase start`): no hay proyecto en la nube ni
dominio. Dónde se publica lo decide el autor más adelante ([`Q-01`](../../open/questions.md)).
