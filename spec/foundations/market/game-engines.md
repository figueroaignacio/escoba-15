---
title: Motores de juegos por turnos
description: MKT-02 · Cómo resuelven otros el azar reproducible, las cartas ocultas y el puntaje verificable. Surveyed 2026-12-01
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# MKT-02 · Motores de juegos por turnos

**Relevado:** 2026-12-01. Para decidir cómo se arma el motor de `game` ([`ADR-03`](../../decisions/ADR-03-deterministic-engine.md)).

| Referencia | Qué hace | Dónde se rompe | Qué tomamos |
|---|---|---|---|
| **boardgame.io** 0.50.2, leído en su código (commit `47adef2`, 2026-10-26) | Motor abierto de juegos por turnos: las jugadas son funciones puras del estado. El azar sale de un Alea con semilla, y guarda el estado del generador en el contexto "para que las jugadas sigan siendo puras" (`src/plugins/random/random.ts`). `PlayerView.STRIP_SECRETS` borra del estado las manos de los demás antes de mandarlo a cada cliente (`src/core/player-view.ts`) | El cliente no tiene la semilla: corre la jugada con una semilla temporal `'0'` y descarta el resultado (`random.ts`, constructor), así que una jugada con azar no se puede anticipar en el cliente. Arrastra redux 4, immer 9, svelte 3, koa 2 y socket.io, con su propio servidor de tiempo real | El patrón: estado = f(semilla, jugadas); el generador con su estado guardado; la vista de cada jugador sin las cartas ajenas. **No** la librería: su servidor duplica lo que Supabase ya da ([`INT-01`](../integrations/README.md)) |
| **seedrandom** (Alea de David Bau) | Generadores con semilla para JavaScript; con `state: true` el generador se guarda y se reconstruye en el mismo punto | Es una dependencia para unas 30 líneas que boardgame.io ya copió adentro | El algoritmo Alea, copiado con su licencia MIT, sin dependencia |
| **Desafíos diarios con semilla pública** (artículo en DEV, marzo de 2026) | La semilla es la fecha más el nombre del juego: todos juegan lo mismo y el servidor puede verificar un puntaje rehaciendo la partida | Con la semilla pública, el jugador puede precalcular la partida; para un récord por corrida conviene una semilla secreta que da el servidor | Semilla pública para el desafío del día; semilla secreta del servidor cuando el puntaje entra al ranking ([`DEC-02`](../../decisions/DEC-02-server-recomputes-scores.md)) |
| **Azar en el servidor y commit-reveal** (Tech Insider, 2026) | Si el cliente decide el azar y reporta el resultado, el servidor confía en quien tiene motivo para mentir. El servidor tira el azar, o publica el hash de su semilla antes de jugar y la revela después | Más idas y vueltas por jugada | Para `versus` y `ranking`: el servidor tiene la semilla y vuelve a jugar las jugadas para validar |

Fuentes: [boardgame.io](https://github.com/boardgameio/boardgame.io) · [seedrandom](https://github.com/davidbau/seedrandom) ·
[One seed, same puzzle for everyone](https://dev.to/gowtham_r_2002/one-seed-same-puzzle-for-everyone-seeded-rng-for-a-fair-daily-challenge-1h7d) ·
[Client-side vs server-side RNG](https://tech-insider.org/client-side-vs-server-side-rng-game-outcomes/).
