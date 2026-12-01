---
title: Security Policy
description: Las reglas de seguridad que valen siempre
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

Hasta `account` no hay base de datos ni datos personales: todo corre en el navegador. Las tablas, con
la política que protege cada una, se suman cuando llegan.

## Tables

| Table | Protected by | Roles | Rule |
|---|---|---|---|

## SEC-01 · El servidor nunca cree un puntaje que manda el cliente [#sec-01]

Un puntaje que entra al ranking o decide una partida online se recalcula en el servidor con
`packages/game`, desde la semilla y las jugadas ([`ARCH-01`](../architecture/overview.md)). Para el
ranking, la semilla la da el servidor y no se conoce antes de jugar ([`MKT-02`](../market/game-engines.md)).

## SEC-02 · Ninguna clave secreta llega al navegador [#sec-02]

El cliente usa solo la clave pública de Supabase; las variables con secretos no llevan el prefijo
`VITE_` y no entran al build.

## SEC-03 · Cada jugador ve solo sus cartas [#sec-03]

En una partida online, el servidor manda a cada lado la vista sin la mano del otro ni el mazo
(`@escoba15/game/view`, [`ARCH-02`](../architecture/game-engine.md)).
