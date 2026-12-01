---
title: Métrica norte
description: BIZ-04 · Corridas terminadas por semana
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# BIZ-04 · Métrica norte

| Métrica | Qué cuenta | Evento |
|---|---|---|
| **Corridas terminadas por semana** | Corridas que llegan a ganada o perdida, de lunes a domingo; las abandonadas no cuentan | [`EVT-01`](../tracking/README.md#evt-01) `run_finished` |

**Por qué:** mide que la gente juega hasta el final, que es lo que el diseño busca; una corrida
abandonada es una señal de que algo aburre o confunde. La métrica de cada módulo cuelga de esta.
