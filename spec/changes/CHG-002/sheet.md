---
title: Hoja · CHG-002
description: Las decisiones que los ocho PRD dejan abiertas, con una propuesta cada una, para contestar de una vez
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Hoja · CHG-002

Cada fila es una decisión que los borradores tomaron con una propuesta. Contestá "todo ok" o el
número y lo que cambia. Las metas de las métricas también son propuestas.

| # | Decisión | Propuesta | Dónde queda |
|---|---|---|---|
| 1 | El login | Link por mail, sin contraseña, como dice la definición; el login del canvas, que dibuja una contraseña, se adapta | [`account`](../../modules/account/prd.md) |
| 2 | Las reglas de Boedo, La Boca y San Telmo (la de Mataderos sale del canvas) | Siete +10 fichas · figuras sin fichas · levantada de dos cartas a la mitad | [`ENT-07`](../../foundations/domain/rival.md#catalog) |
| 3 | Cuánto se cobra al ganar una ronda | $ 5, más $ 1 por escoba y $ 1 cada seis cartas que quedan en el mazo, como el canvas (el prototipo daba $ 4 de base) | `FR-RUN-06` |
| 4 | Cuántas cábalas | Las 11 del prototipo; el canvas dice "14 de 32", las que faltan van en otro cambio | [`ENT-08`](../../foundations/domain/charm.md#catalog) |
| 5 | Lo que el jugador se lleva al final de la ronda | Suma puntos como una levantada, sin escoba | [`run`](../../modules/run/prd.md) F2 |
| 6 | Renovar la feria | Sí, a $ 2, como el canvas | `FR-RUN-07` |
| 7 | Cómo sube el nivel | 1 por corrida terminada, ganada o perdida | `FR-RUN-08` |
| 8 | El consejo al perder | El primero que aplique: "tiraste N cartas que dejaban 15 servido", "no compraste cábalas", o uno general sobre escobas | `FR-RUN-09` |
| 9 | Las reglas del desafío | Las siete del PRD, una por día, en orden | [`daily`](../../modules/daily/prd.md) |
| 10 | El desafío se puede repetir | Sí; cuenta el mejor puntaje del día | `FR-DLY-05` |
| 11 | La partida con cábalas entre dos | Cada uno elige dos de seis; tres juegos, cada uno con la regla de un barrio; gana el mayor total | `FR-VRS-07` |
| 12 | La velocidad | Lenta 1 000 ms, normal 700, rápida 350 para la jugada del rival | `FR-SET-02` |
| 13 | La música | Un loop chiptune original con aire de milonga, sintetizado; los efectos, también sintetizados | `FR-SET-03` · `FR-SET-04` |
| 14 | Al salir de la cuenta | El dispositivo queda como invitado nuevo, sin el progreso de la cuenta | `FR-ACC-05` |
| 15 | La primera vez que se abre la app | Ofrece el tutorial, que se puede saltear | `FR-TUT-01` |
| 16 | El inicio | Los cuatro números del canvas: corridas ganadas, mejor puntaje, escobas y racha | `FR-RUN-13` |

**Lo técnico lo decide `architect`**, salvo que digas otra cosa: Supabase local en Docker con un stack
propio, funciones del servidor que corren el mismo motor para el ranking y el online, y Realtime para
las partidas.
