---
title: Acceptance Report · CHG-002, el resto del producto
description: Los ocho módulos con sus criterios y sus tests; supuestos, desvíos y lo que quedó abierto
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Acceptance Report · CHG-002, el resto del producto

**La app está entera**: los ocho módulos andan sobre el motor y sobre el Supabase local. Los 77 criterios
de los ocho PRD tienen su test. Pasan los 74 tests del motor y los 109 de Playwright: los 33 de la
mesa de `CHG-001` sin cambios, 24 de los modos, 15 contra el servidor, 5 de desbloqueos, compartir y
audio, y 32 de accesibilidad. Los de servidor
pasan también sobre el build de producción. Navegador: el Chromium de Playwright.

## Módulos

| Lo que hace | Criterios | Cómo se probó | Resultado |
|---|---|---|---|
| El tutorial: una mano guiada en ocho pasos, la primera vez y desde el inicio (`tutorial`) | 7 de 7 | Los ocho pasos de punta a punta, con teclado, y la jugada que no corresponde | Pasa |
| La corrida: recorrido, puntaje con cábalas y regla del barrio, cobro, feria, resultado, seguir y abandonar (`run`) | 18 de 18 | El motor rehace corridas enteras; la app juega, compra, vende, renueva, pierde y comparte | Pasa |
| El desafío del día: misma semilla y regla para todos, el mejor del día (`daily`) | 5 de 5 | Motor por fecha; la app lo juega entero | Pasa |
| Los ajustes: ayudas, velocidad, música y efectos sintetizados, menos movimiento, idioma (`settings`) | 12 de 12 | Interruptores, pausa del rival en rápida, audio contado sobre `AudioContext`, inglés y menos movimiento desde el navegador | Pasa |
| Las barajas, su desbloqueo y la colección de cábalas (`decks`) | 6 de 6 | Elegir, bloqueadas, colección y desbloqueos al ganar | Pasa |
| La cuenta: link por mail, apodo, progreso en la nube, salir, borrar y volver (`account`) | 11 de 11 | El link real que llega a Mailpit, dos dispositivos, el borrado a los 30 días y RLS entre jugadores | Pasa |
| El ranking: del día y de la semana, rehecho en el servidor (`ranking`) | 7 de 7 | Puntaje del cliente ignorado, juego a medias rechazado, los 50 y la fila propia, sin conexión | Pasa |
| Dos personas: en el mismo dispositivo y online, clásica o con cábalas (`versus`) | 11 de 11 | Manos tapadas, código, emparejamiento, fuera de turno, vista sin la mano del otro, desconexión | Pasa |

## Calidad del sistema

| Lo que pide | Resultado |
|---|---|
| Menos de 200 KB de JavaScript comprimido (`NFR-SYS-02`) | 177 KB, con `supabase-js` y React Router ([`ADR-11`](../../../decisions/ADR-11-react-router.md)) |
| WCAG 2.2 AA (`NFR-SYS-03`) | axe sin violaciones en las 16 pantallas nuevas a 1280 y 360 px, y en los 22 estados de la mesa |
| Sin claves faltantes en `en` ni `es` (`NFR-SYS-04`) | 360 claves en los dos |
| 90 % de cobertura y mutación sobre 70 % en el motor (`NFR-SYS-06`) | 97,3 % de líneas; mutación 70,9 % con Stryker, justo arriba del piso: lo más flojo es `daily` (53,7 %) y `match` (66 %) |
| Ninguna clave secreta en el navegador ([`SEC-02`](../../../foundations/security/README.md)) | El build no tiene la clave de servicio |
| Cada jugada online se ve en menos de 500 ms (`NFR-VRS-01`) | ~120 ms, con el aviso broadcast de [`ADR-08`](../../../decisions/ADR-08-realtime-match.md); sin él, ~850 ms |

## Supuestos y desvíos, del más pesado al más liviano

| Qué | Dónde |
|---|---|
| Los eventos de tracking no se envían: no hay herramienta de analítica elegida, así que ninguna métrica se mide todavía | [Tracking](../../../foundations/tracking/README.md) |
| El diseño no tuvo rama ni pasada propia: las pantallas se hicieron desde el canvas aprobado; los tests, con el código | [Plan](../plan.md) |
| La regla del día "solo los oros suman multi" no cambiaba nada (ya es así): quedó "cada oro suma 2 de multi" | [`daily`](../../../modules/daily/prd.md) |
| La velocidad cambia la pausa del rival, no la velocidad de las animaciones | `FR-SET-02` |
| La partida online muestra la jugada del otro ya aplicada, con un aviso de qué jugó, en vez de una pausa antes | `FR-VRS-05` |
| El login del canvas tenía contraseña; quedó solo el link por mail, como dice la definición | Hoja, 1 |
| Las 11 cábalas del prototipo; el canvas hablaba de 32 | Hoja, 4 |

## Abierto

| Qué | Quién |
|---|---|
| En pantallas de densidad 1, el "2" de Pixelify se lee "8" en los naipes y el marcador | `design` |
| La revancha online: el botón está solo en el mismo dispositivo | `versus` |
| Más tests de mutación para el desafío y la partida, que están por debajo del 70 % cada uno | `daily`, `versus` |
| SELinux de Fedora: `scripts/sync-engine.mjs` reetiqueta `supabase/functions` para que el contenedor lo lea | Local |

**No corrió:** el LCP en Lighthouse, la pasada de accesibilidad a mano, un celular real, la revisión
independiente del diseño y la pasada con un pseudo-idioma.
