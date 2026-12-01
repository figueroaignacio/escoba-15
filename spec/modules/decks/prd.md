---
title: decks
description: Las tres barajas, cuándo se desbloquean, cuál se usa y la colección de cábalas
owner: Nacho
version: "1.1"
updated: "2026-12-01"
status: specified
---

# decks · Barajas y colección

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), abre "Barajas"
desde el inicio, o elige una al empezar una corrida ([`run`](../run/prd.md)). Ve las tres barajas
([`ENT-02`](../../foundations/domain/deck.md)), cuáles tiene ([`ENT-04`](../../foundations/domain/deck-unlock.md))
y qué falta para las otras (las tres dibujan las mismas 40 cartas de [`ENT-01`](../../foundations/domain/card.md)), y las cábalas ([`ENT-08`](../../foundations/domain/charm.md)) que ya
descubrió. **El trabajo: un premio a largo plazo que se ve, y elegir cómo se ven las cartas.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Jugadores con Fileteado desbloqueado | Sin dato: producto nuevo | 25 % | 2027-03-01 | [`EVT-01`](../../foundations/tracking/README.md#evt-01) |

## Appetite and out of scope

**Apetito:** tres días. **Fuera de alcance:** barajas nuevas, comprar barajas y cábalas fuera de la
feria.

## Flows

### F1 · Ver las barajas y la colección

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Barajas" o "Cábalas" en el inicio |
| 2 | — | Muestra las tres barajas con su muestra, la elegida, y las bloqueadas con lo que falta |
| 3 | — | Muestra la colección: las cábalas descubiertas con su efecto, y las otras como "?" |

### F2 · Elegir una baraja

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Elegir" en una baraja desbloqueada |
| 2 | — | La marca como elegida y la usa en todas las mesas desde ese momento |

### F3 · Desbloquear

| Step | Role | Does |
|---|---|---|
| 1 | — | Al ganar una corrida, revisa la regla de cada baraja bloqueada |
| 2 | — | Si se cumple, la desbloquea |
| 3 | guest · player | Ve el anuncio en el resultado de la corrida |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Exception · bloqueada | F2.1 | Toca una bloqueada: dice qué falta | F1.2 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-DCK-01` | The system shall show the three decks with a sample, the chosen one, and for each locked one what it takes to unlock it | [`ENT-02`](../../foundations/domain/deck.md) | guest · player | `AC1` | F1 | `specified` |
| `FR-DCK-02` | When the player chooses an unlocked deck, the system shall draw every table with it from then on | Las tres juegan igual; cambia cómo se ven | guest · player | `AC1` · `AC2` | F2 | `specified` |
| `FR-DCK-03` | When a run is won, the system shall unlock Fileteado on the first win and Bodegón on the third, and announce it | [`ENT-04`](../../foundations/domain/deck-unlock.md) | guest · player | `AC1` · `AC2` | F3 | `specified` |
| `FR-DCK-04` | The system shall show every charm the player has seen at a fair with its effect, the rest hidden, and how many of the total were discovered | Coleccionar da otra razón para volver | guest · player | `AC1` | F1 | `specified` |

## Permissions

| Action | guest | player |
|---|---|---|
| `choose_deck` | own | own |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-04` | `locked` | `unlocked` | F3 |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `choose_deck` | `deck` | La baraja elegida | `DECK_LOCKED` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-DCK-01.AC1` | Un jugador nuevo | Abre Barajas | Clásica elegida; Fileteado dice "Ganá una corrida" y Bodegón "Ganá tres corridas" |
| `FR-DCK-02.AC1` | Fileteado desbloqueada | La elige | La mesa de la próxima mano se dibuja con Fileteado |
| `FR-DCK-02.AC2` | Bodegón bloqueada | Toca Elegir | No cambia y dice qué falta |
| `FR-DCK-03.AC1` | Ninguna corrida ganada | Gana una | Se desbloquea Fileteado y el resultado lo anuncia |
| `FR-DCK-03.AC2` | Dos corridas ganadas | Gana la tercera | Se desbloquea Bodegón |
| `FR-DCK-04.AC1` | Vio Mate amargo y Fernet en la feria | Abre Cábalas | Ve esas dos con su efecto, el resto como "?", y "Descubriste 2 de 11" |

## Screens and copy

| State | es | en |
|---|---|---|
| Barajas | Elegí tu baraja · Las tres juegan igual. Cambia cómo se ven las cartas y la mesa · Elegir · Elegida | Pick your deck · All three play the same. Only the look changes · Choose · Chosen |
| Bloqueada | Ganá una corrida · Ganá tres corridas | Win a run · Win three runs |
| Desbloqueo | Desbloqueaste la baraja {baraja} | You unlocked the {baraja} deck |
| Colección | Cábalas · Descubriste {n} de {total} | Charms · You found {n} of {total} |

## Test data

Las tres barajas de [`ENT-02`](../../foundations/domain/deck.md) y las cábalas de
[`ENT-08`](../../foundations/domain/charm.md).

## Variations

Ninguna.
