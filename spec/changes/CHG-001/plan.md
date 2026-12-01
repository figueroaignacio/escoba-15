---
title: Plan · CHG-001, la mesa
description: Las tareas de game en orden, la matriz de trazabilidad y los tests que las prueban
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Plan · CHG-001, la mesa

Las tareas salen del [PRD de game](../../modules/game/prd.md) y de [`ARCH-02`](../../foundations/architecture/game-engine.md).
Van en `impl/escoba15`, un commit por tarea. Los tests están en `tests.lock` desde el primer commit,
en rojo: `packages/game/test` con Vitest y `apps/app/e2e` con Playwright, sobre el Chromium de
Playwright (no hay Google Chrome en la máquina). Los de la mesa corren contra la costura real, con
las posiciones del PRD armadas como estados del motor (`?scenario=`, solo en desarrollo).

## Tareas

| # | Tarea | IDs | Tests | La bloquea |
|---|---|---|---|---|
| T1 | El azar y el mazo: Alea copiado con su licencia, las 40 cartas, Fisher-Yates | `NFR-GAM-01` | `rng`, `deck` | — |
| T2 | El estado: `start`, `apply` con `capture` y `drop`, el reparto, el final, guardar y retomar | `FR-GAM-03` a `FR-GAM-05`, `FR-GAM-08`, `NFR-GAM-01` | `state`, `FF-01` | T1 |
| T3 | Las ayudas, con búsqueda podada por suma | `FR-GAM-01`, `FR-GAM-02`, `FR-GAM-06` | `hints` | T1 |
| T4 | El rival por prioridades | `FR-GAM-07`, `NFR-GAM-02` | `rival`, `FF-01`, `FF-02` | T2, T3 |
| T5 | La vista de cada lado | — (`ARCH-02`) | `view` | T2 |
| T6 | La app sobre el motor: la costura real, la pausa de 700 ms, la semilla y las posiciones por URL | `FR-GAM-01` a `FR-GAM-10`, `NFR-GAM-02`, `NFR-GAM-03` | `e2e/table`, `e2e/fitness` (`FF-03`) | T1 a T5 |

T1 y T3 no dependen entre sí. Ninguna toca permisos, datos personales ni migraciones: todas son `small`.

## Matriz de trazabilidad

| ID | Tarea | Test | Pantalla | Código |
|---|---|---|---|---|
| `FR-GAM-01` | T3, T6 | `hints.test.ts` AC1 · AC2 | Sin carta elegida, Sumando | `game/src/hints.ts` |
| `FR-GAM-02` | T3, T6 | `hints.test.ts`, `table.spec.ts` AC1 | Sumando | `game/src/hints.ts`, `ui/src/sum-bar.tsx` |
| `FR-GAM-03` | T2, T6 | `state.test.ts`, `table.spec.ts` AC1 · AC2 | Quince, Te pasaste | `game/src/state.ts` |
| `FR-GAM-04` | T2, T6 | `state.test.ts`, `table.spec.ts` AC1 · AC2 | Escoba | `game/src/state.ts`, `app/src/seam.ts` |
| `FR-GAM-05` | T2, T6 | `state.test.ts`, `table.spec.ts` AC1 | No levanta nada | `game/src/state.ts` |
| `FR-GAM-06` | T3 | `hints.test.ts` AC1 | Sin carta elegida | `game/src/hints.ts` |
| `FR-GAM-07` | T4, T6 | `rival.test.ts` AC1 · AC2, `table.spec.ts` AC1 | Turno del rival | `game/src/rival.ts`, `app/src/app.tsx` |
| `FR-GAM-08` | T2 | `state.test.ts` AC1 · AC2 · AC3 | Fin de la mano | `game/src/state.ts` |
| `FR-GAM-09` | T6 | `table.spec.ts` AC1 | Todas | `app/src/table.tsx` |
| `FR-GAM-10` | T6 | `table.spec.ts` AC1 | Inicio, Fin de la mano | `app/src/seam.ts` |
| `NFR-GAM-01` | T1, T2 | `state.test.ts` AC1, `FF-01` | — | `game/src/rng.ts`, `game/src/deck.ts` |
| `NFR-GAM-02` | T4 | `FF-02`, `fitness.spec.ts` AC1 | — | `game/src/rival.ts` |
| `NFR-GAM-03` | T6 | `fitness.spec.ts` AC1 (`FF-03`) | Todas, a 360 px | `app/src/table.tsx` |

Los permisos de `play_game` son `yes` para `guest` y `player`, y en este cambio no hay cuentas ni
servidor que los aplique: no hay celda que probar todavía. Los contratos tienen un test por error.

## Supuestos

| Delta | Qué se supuso |
|---|---|
| [`DLT-0005`](deltas/DLT-0005.md) | Quien se lleva la mesa inicial que suma 15 cuenta como el último que levantó |
| [`DLT-0006`](deltas/DLT-0006.md) | Los empates del rival se deshacen por el orden de la mano y de la mesa |
| [`DLT-0007`](deltas/DLT-0007.md) | El cartel de escoba dura 1,2 s y solo sale con las escobas del jugador |

## Fuera de este plan

| Qué | Por qué |
|---|---|
| Los eventos `game_started` y `game_finished` de la métrica | No hay herramienta de analítica elegida ([Tracking](../../foundations/tracking/README.md)) |
| La mutación de `NFR-SYS-06` | Se corre en `verify` con Stryker, si instala; la cobertura de líneas la mide Vitest |
