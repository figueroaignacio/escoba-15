---
title: Plan · CHG-002, el resto del producto
description: Las tareas de los ocho módulos en orden, y dónde se prueba cada uno
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Plan · CHG-002, el resto del producto

Las tareas salen de los ocho PRD aprobados con la [hoja](sheet.md) y de `ADR-06` a `ADR-10`. Van en
`impl/producto`, un commit por tarea. Los tests están en `tests.lock`.

## Tareas

| # | Tarea | Módulos | Tests |
|---|---|---|---|
| T1 | El motor: puntaje con cábalas y reglas, la corrida, el desafío, la partida entre dos y el calendario de Buenos Aires | `run`, `daily`, `versus`, `ranking` | `packages/game/test`: `score`, `run`, `daily`, `match`, `calendar` |
| T2 | El servidor: tablas con su política, borrado a los 30 días y tres funciones con el mismo motor | `account`, `ranking`, `versus` | `apps/app/e2e/online.spec.ts` |
| T3 | La app: una mesa para todos los modos, rutas, progreso, sonido y cada pantalla del canvas | los ocho | `apps/app/e2e/modes.spec.ts`, `extra.spec.ts`, `online.spec.ts`, y los de `CHG-001` sin cambios |

## Dónde se prueba cada módulo

| Módulo | Motor | Navegador, sin servidor | Navegador, con Supabase |
|---|---|---|---|
| `tutorial` | — | Los ocho pasos, con teclado | — |
| `run` | Puntaje, rondas, cobro, feria, final y rehacer | Recorrido, vista previa, feria, resultado, seguir y abandonar | La semilla del servidor |
| `daily` | Semilla, regla y rehacer | Jugarlo entero y el mejor del día | Entrar al ranking, también sin conexión |
| `settings` | — | Ayudas, velocidad, sonido, menos movimiento, idioma, guardado | — |
| `decks` | — | Barajas, elegir, colección, desbloqueos | La colección en la nube |
| `account` | — | — | Link, apodo, sincronización, salir, borrar, volver, borrado a los 30 días, RLS |
| `ranking` | Semana de Buenos Aires | — | Rehacer en el servidor, los 50 y la fila propia, anónimos |
| `versus` | Clásica y con cábalas | Mismo dispositivo, manos tapadas, elegir cábalas | Código, emparejamiento, turnos, vista propia, desconexión, latencia |

## Desvíos del proceso

| Qué | Por qué |
|---|---|
| Los ocho PRD se escribieron juntos, y la hoja se contestó de una vez | Lo decidió Nacho ([definición](definition.md)) |
| El diseño no tuvo rama propia: las pantallas se hicieron sobre el canvas aprobado, directo en la app | El canvas ya tenía las pantallas; se priorizó tener la app entera |
| Los tests se escribieron con el código de cada pieza, no todos en rojo antes | El mismo motivo; cada uno se vio fallar al menos por falta del módulo |
