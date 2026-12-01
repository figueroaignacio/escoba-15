---
title: "ADR-09 · La música y los efectos se sintetizan con Web Audio"
description: Un secuenciador chiptune y efectos generados en el navegador, sin archivos de audio
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# ADR-09 · La música y los efectos se sintetizan con Web Audio

**Status:** accepted · **Date:** 2026-12-01 · **Answers:** `NFR-SET-01` · `NFR-SET-02` · `NFR-SYS-02`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **Web Audio: osciladores de onda cuadrada y triangular, ruido para los golpes, y un secuenciador con su propio reloj** | Medio: escribir la melodía y los efectos en código | Que suene pobre: el chiptune es el estilo de la marca pixel | `NFR-SET-02` sin archivos; pocos KB de JavaScript |
| Archivos de audio con licencia | Bajo | Licencias y descargas; nadie los eligió (hoja de `CHG-002`, 13) | Rompe `NFR-SET-02` |

**Decision:** Web Audio, en `apps/app/src/audio`. **Consequences:** el contexto de audio se crea con
el primer toque del jugador (`NFR-SET-01`); la música se pausa cuando la pestaña no se ve; los
volúmenes vienen de los ajustes.
