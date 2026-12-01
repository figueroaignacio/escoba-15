---
title: "DEC-01 · Una invitación a una partida vence a las 24 horas"
description: Cierra Q-02: cuánto dura una invitación online
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# DEC-01 · Una invitación a una partida vence a las 24 horas

**Closes:** `Q-02` · **Date:** 2026-12-01

El link y el código de una partida online ([`ENT-12`](../foundations/domain/invitation.md)) valen 24
horas desde que se arma; después pasan a `expired` ([`FR-VRS-02`](../modules/versus/prd.md)).

**Why:** alcanza para mandarlo y que el otro lo abra cuando pueda, sin dejar partidas colgadas.
