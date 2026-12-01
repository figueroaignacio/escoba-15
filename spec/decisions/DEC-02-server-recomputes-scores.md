---
title: "DEC-02 · El servidor vuelve a jugar cada juego y guarda solo ese puntaje"
description: Cierra Q-03: quién calcula el puntaje que entra al ranking
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# DEC-02 · El servidor vuelve a jugar cada juego y guarda solo ese puntaje

**Closes:** `Q-03` · **Date:** 2026-12-01

El cliente manda la semilla y sus acciones; el servidor rehace el juego con el mismo motor
([`NFR-GAM-01`](../modules/game/prd.md), [`NFR-RUN-01`](../modules/run/prd.md)), juega él las jugadas
del rival y guarda el puntaje que le da ([`FR-RNK-02`](../modules/ranking/prd.md)).

**Why:** un puntaje que manda el cliente se puede inventar ([`SEC-01`](../foundations/security/README.md)).
