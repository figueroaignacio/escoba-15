---
title: Open questions
description: What is still to be decided. Each closes only with a DEC
owner: Nacho
version: "1.1"
updated: "2026-12-01"
source: spec/open/questions.md
---

Each question closes only with a new `DEC` that names it ([`RULE-08`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-08)).

| # | Question | Proposal | Blocks |
|---|---|---|---|
| `Q-01` | ¿Dónde se publica el juego, y con qué dominio? | Lo decide Nacho; por ahora el deploy es suyo, a mano | Nada hasta `publish` |
| `Q-02` | ¿Cuánto dura una invitación a una partida antes de vencer ([`ENT-12`](../foundations/domain/invitation.md))? | 24 horas | El PRD de `versus` |
| `Q-03` | ¿Quién calcula el puntaje que entra al ranking, para que no se pueda inventar uno? | El servidor vuelve a jugar el juego desde la semilla y las jugadas ([`NFR-GAM-01`](../modules/game/prd.md)) y guarda solo ese puntaje | El PRD de `ranking` |
