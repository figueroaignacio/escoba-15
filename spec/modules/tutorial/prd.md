---
title: tutorial
description: Aprender a jugar jugando: una mano guiada, paso a paso, con posiciones fijas
owner: Nacho
version: "1.2"
updated: "2026-12-01"
status: in_review
---

# tutorial · Aprender a jugar

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), que nunca jugó a
la Escoba o no se acuerda. La app se lo ofrece la primera vez que entra, y siempre desde el inicio.
Juega una mano guiada contra Tano Ricci, con la mesa de [`game`](../game/prd.md) y posiciones fijas:
cada paso pide una jugada y la explica. Termina cuando hizo todos los pasos, o cuando lo saltea.
**El trabajo: aprender las reglas sin leerlas.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Tutoriales terminados sobre empezados | Sin dato: producto nuevo | 70 % | 2027-03-01 | [`EVT-02`](../../foundations/tracking/README.md#evt-02) · [`EVT-03`](../../foundations/tracking/README.md#evt-03), `mode` `tutorial` |

## Appetite and out of scope

**Apetito:** una semana. **Fuera de alcance:** varias lecciones, enseñar las cábalas (las explica la
feria la primera vez), videos y textos largos.

## Flows

### F1 · Aprender jugando

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Aprender a jugar", o acepta la oferta de la primera vez |
| 2 | — | Arma la posición del paso y muestra su mensaje |
| 3 | guest · player | Hace la jugada que pide el paso |
| 4 | — | Si es la jugada, explica qué pasó y sigue con el próximo paso: F1.2 |
| 5 | — | Al terminar el último, lo marca hecho y ofrece "Jugar una corrida" o "Jugar una mano libre" |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · saltear | F1.3 | Toca "Saltear": vuelve al inicio, sin marcarlo hecho | El inicio |
| Exception · otra jugada | F1.3 | Hace algo que el paso no pide: no se aplica y el mensaje lo vuelve a explicar | F1.3 |

**Los pasos:** 1 · las figuras valen 8, 9 y 10; 2 · elegí el rey: el puntito dorado; 3 · sumá 15 con
la mesa: la barra; 4 · levantá; 5 · con esta no levantás nada: tirala; 6 · el rival juega; 7 · hacé
escoba; 8 · lo que queda es de quien levantó último.

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-TUT-01` | When the player opens the app for the first time, the system shall offer the tutorial, which can be skipped | Quien no sabe jugar no se pierde | guest · player | `AC1` | F1 | `in_review` |
| `FR-TUT-02` | The system shall set each step's position from fixed cards, the same for everyone | Cada paso enseña una sola cosa | guest · player | `AC1` | F1 | `in_review` |
| `FR-TUT-03` | While a step is active, the system shall show its message and apply only the play it asks for, explaining it again otherwise | Se aprende haciendo, sin perderse | guest · player | `AC1` · `AC2` | F1 | `in_review` |
| `FR-TUT-04` | When the player finishes the last step, the system shall mark the tutorial done and offer a run or a free game | Del tutorial se pasa a jugar | guest · player | `AC1` | F1 | `in_review` |
| `FR-TUT-05` | The system shall let the player start the tutorial again from the home screen | Se puede repasar | guest · player | `AC1` | F1 | `in_review` |
| `NFR-TUT-01` | The system shall announce every step's message to screen readers and let every step be done with the keyboard | [`NFR-SYS-03`](../../foundations/quality/README.md) | — | `AC1` | F1 | `in_review` |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_tutorial` | yes | yes |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-10` | `playing` | `finished` | F1 |
| `ENT-10` | `playing` | `abandoned` | Alternate · saltear |

## Contracts

Ninguno propio: usa los de [`game`](../game/prd.md#contracts). Que el tutorial está hecho se guarda
con el progreso del jugador.

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-TUT-01.AC1` | La app recién instalada | Se abre | Ofrece "Aprender a jugar" y "Saltear" |
| `FR-TUT-02.AC1` | Dos jugadores | Empiezan el tutorial | Ven las mismas cartas en cada paso |
| `FR-TUT-03.AC1` | El paso 3, sumar 15 con el rey | Elige el 3 de oros y el 2 de espadas | Avanza al paso 4 |
| `FR-TUT-03.AC2` | El paso 2, elegir el rey | Elige otra carta | No se elige, y el mensaje dice cuál elegir |
| `FR-TUT-04.AC1` | El paso 8 | Lo termina | Queda hecho y se ofrecen la corrida y la mano libre |
| `FR-TUT-05.AC1` | El tutorial hecho | Toca "Aprender a jugar" en el inicio | Empieza desde el paso 1 |
| `NFR-TUT-01.AC1` | Un lector de pantalla | Hace el tutorial con el teclado | Oye cada mensaje y llega al final |

## Screens and copy

| State | es | en |
|---|---|---|
| Oferta | ¿Primera vez? Aprendé jugando una mano · Aprender a jugar · Saltear | First time? Learn by playing a hand · Learn to play · Skip |
| Paso 1 | Las cartas valen su número. La sota vale 8, el caballo 9 y el rey 10 | Cards are worth their number. Jack is 8, Knight 9, King 10 |
| Paso 2 | Elegí el rey de bastos: el puntito dorado dice que con él podés levantar | Pick the King of clubs: the gold dot says it can capture |
| Paso 3 | Sumá 15: el rey vale 10, elegí cartas de la mesa que sumen 5 | Make 15: the King is 10, pick table cards that add 5 |
| Paso 4 | ¡Quince! Tocá Levantar | Fifteen! Tap Capture |
| Paso 5 | Con esta no levantás nada: tirala a la mesa | This one can't capture: drop it on the table |
| Paso 6 | Ahora juega el rival. Mirá qué se lleva | Now the rival plays. Watch what they take |
| Paso 7 | Si dejás la mesa vacía es escoba. Probá | Leaving the table empty is a sweep. Try it |
| Paso 8 | Al final, lo que queda en la mesa es de quien levantó último | At the end, what's left goes to whoever captured last |
| Fin | ¡Ya sabés jugar! · Jugar una corrida · Jugar una mano libre | You know how to play! · Play a run · Play a free hand |

## Test data

Las posiciones de cada paso salen de la mesa y la mano de prueba de [`game`](../game/prd.md#test-data).

## Variations

Ninguna.
