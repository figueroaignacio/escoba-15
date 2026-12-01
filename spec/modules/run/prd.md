---
title: run
description: La corrida: cuatro barrios con meta, puntaje con cábalas, la feria y el resultado
owner: Nacho
version: "1.2"
updated: "2026-12-01"
status: in_review
---

# run · La corrida

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), empieza una
corrida ([`ENT-05`](../../foundations/domain/run.md)) desde el inicio, con una baraja desbloqueada.
Recorre cuatro barrios: en cada uno juega una ronda ([`ENT-06`](../../foundations/domain/round.md))
contra su rival ([`ENT-07`](../../foundations/domain/rival.md)), con la mesa de
[`game`](../game/prd.md) y el puntaje de [`RULE-08`](../../foundations/rules/game.md#rule-08). Si llega
a la meta cobra y pasa por la feria ([`ENT-09`](../../foundations/domain/run-charm.md)); si el mazo se
termina antes, pierde. Termina ganada, perdida o abandonada. **El trabajo: una partida corta con
decisiones que pesan, que dan ganas de volver a jugar.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Corridas terminadas por semana, ganadas o perdidas ([`BIZ-04`](../../foundations/business/north-star.md)) | Sin dato: producto nuevo | 50 | 2027-03-01 | [`EVT-01`](../../foundations/tracking/README.md#evt-01) |

## Appetite and out of scope

**Apetito:** tres semanas. **Fuera de alcance:** más de cuatro barrios, elegir el camino, niveles de
dificultad, cábalas nuevas que no estén en el catálogo de [`ENT-08`](../../foundations/domain/charm.md)
y guardar a mitad de una jugada.

## Flows

### F1 · Empezar una corrida

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca "Nueva corrida" en el inicio |
| 2 | guest · player | Elige una baraja desbloqueada: `decks` F2 |
| 3 | — | Crea la corrida `in_progress` con una semilla nueva, $ 4 y la ronda 1 |
| 4 | — | Muestra el recorrido: los barrios ganados, el próximo rival, su meta, la regla del barrio y el premio |
| 5 | guest · player | Toca "Jugar la mano": F2 |

### F2 · Jugar una ronda

| Step | Role | Does |
|---|---|---|
| 1 | — | Reparte el juego de la ronda con la semilla de la corrida: `game` F3 |
| 2 | guest · player | Juega sus turnos: `game` F1, y el rival `game` F2 |
| 3 | — | Mientras lo elegido suma 15, muestra fichas × multi de la levantada antes de confirmar |
| 4 | — | Al levantar, suma el puntaje a la ronda, muestra "fichas × multi = +puntos" y sacude las cábalas que se activaron |
| 5 | — | Si el puntaje llega a la meta, la ronda queda `target_reached` aunque queden cartas: F3, o F4 si era la cuarta |
| 6 | — | Si el juego termina sin llegar, la ronda queda `deck_exhausted` y la corrida `lost`: F5 |

### F3 · Cobrar y pasar por la feria

| Step | Role | Does |
|---|---|---|
| 1 | — | Cobra la ronda y muestra el detalle: base, escobas y cartas que quedaron en el mazo |
| 2 | — | Abre la feria con tres puestos de cábalas que el jugador no tiene, sacados con la semilla |
| 3 | guest · player | Compra, vende o renueva los puestos |
| 4 | guest · player | Toca "Enfrentar a {rival}": F1.4 con el barrio siguiente |

### F4 · Ganar la corrida

| Step | Role | Does |
|---|---|---|
| 1 | — | Marca la corrida `won`, sube el nivel y desbloquea las barajas que correspondan: `decks` F3 |
| 2 | guest · player | Ve el resultado: puntaje total, escobas, mejor jugada y lo desbloqueado |

### F5 · Perder la corrida

| Step | Role | Does |
|---|---|---|
| 1 | — | Marca la corrida `lost` y sube el nivel |
| 2 | guest · player | Ve cuántos puntos faltaron, un consejo, hasta qué rival llegó, sus escobas y la plata ganada |

### F6 · Seguir una corrida

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Abre la app con una corrida `in_progress` |
| 2 | — | El inicio la muestra: barrio, rival, puntos que faltan, cartas en el mazo, su mano y sus cábalas |
| 3 | guest · player | Toca "Seguir jugando" y vuelve exactamente a donde estaba |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · vender | F3.3 | Toca una cábala suya y la vende por la mitad de lo que pagó | F3.3 |
| Alternate · renovar | F3.3 | Paga $ 2 y la feria saca tres puestos nuevos | F3.3 |
| Alternate · abandonar | F6.2 | Confirma "Abandonar corrida": queda `abandoned` | El inicio |
| Alternate · abandonar en la mesa | F2.2 | Confirma "Abandonar corrida" desde el menú de la mesa: queda `abandoned` | El inicio |
| Alternate · compartir | F4.2 | Comparte el resultado como texto | F4.2 |
| Alternate · compartir la derrota | F5.2 | Comparte el resultado como texto | F5.2 |
| Exception · sin plata | F3.3 | No le alcanza o ya tiene cuatro: el botón de comprar queda deshabilitado y dice por qué | F3.3 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-RUN-01` | When the player starts a run, the system shall create it with a new seed, $4, the chosen unlocked deck and the first neighborhood | [`ENT-05`](../../foundations/domain/run.md) | guest · player | `AC1` | F1 | `in_review` |
| `FR-RUN-02` | The system shall show the route: the neighborhoods beaten, the next rival, its target, its neighborhood rule and the prize | Se decide sabiendo contra qué se juega | guest · player | `AC1` | F1 | `in_review` |
| `FR-RUN-03` | When the player captures in a round, the system shall score it by RULE-08 with the neighborhood rule and the bought charms, and show chips × multi and the charms that fired | [`RULE-08`](../../foundations/rules/game.md#rule-08) | guest · player | `AC1` · `AC2` | F2 | `in_review` |
| `FR-RUN-04` | While the picked cards sum exactly 15, the system shall show the score the capture would add | Es la vista previa de `FR-GAM-03` cuando el modo puntúa | guest · player | `AC1` | F2 | `in_review` |
| `FR-RUN-05` | When the round score reaches the target, the system shall end the round as won, even with cards left; when the game ends below it, the system shall end the run as lost | [`ENT-06`](../../foundations/domain/round.md) | guest · player | `AC1` · `AC2` | F2 | `in_review` |
| `FR-RUN-06` | When a round is won, the system shall pay $5, plus $1 per escoba and $1 per six cards left in the stock, plus what the charms add | Premia ganar rápido y con escobas | guest · player | `AC1` | F3 | `in_review` |
| `FR-RUN-07` | The system shall offer three charms the player does not own, drawn with the run's seed; buy when the money is enough and fewer than four are owned, sell for half the price paid, and renew the stalls for $2 | [`ENT-09`](../../foundations/domain/run-charm.md) | guest · player | `AC1` · `AC2` · `AC3` | F3 | `in_review` |
| `FR-RUN-08` | When the fourth round is won, the system shall mark the run won, raise the player's level, unlock decks by their rule and show the result | [`ENT-04`](../../foundations/domain/deck-unlock.md) | guest · player | `AC1` | F4 | `in_review` |
| `FR-RUN-09` | When the run is lost, the system shall show the points missing, a tip from the player's plays, the rival reached, the escobas and the money earned | Perder enseña algo | guest · player | `AC1` | F5 | `in_review` |
| `FR-RUN-10` | The system shall save the run after every play and purchase, and resume it exactly where it was | Una corrida se juega en ratos | guest · player | `AC1` | F6 | `in_review` |
| `FR-RUN-11` | When the player confirms abandoning, the system shall mark the run abandoned | [`ENT-05`](../../foundations/domain/run.md) | guest · player | `AC1` | F6 | `in_review` |
| `FR-RUN-12` | The system shall let the player share the result as text | Se muestra lo que se hizo | guest · player | `AC1` | F4 · F5 | `in_review` |
| `FR-RUN-13` | The system shall show on the home screen the runs won, the best run score, the escobas made and the current streak of runs won | El progreso se ve al entrar | guest · player | `AC1` | F6 | `in_review` |
| `NFR-RUN-01` | The system shall derive every deal and every fair from the run's seed, so the same seed, plays and purchases give the same run | El ranking la vuelve a jugar ([`DEC-02`](../../decisions/DEC-02-server-recomputes-scores.md)) | — | `AC1` | F2 · F3 | `in_review` |

## Permissions

| Action | guest | player |
|---|---|---|
| `play_run` | own | own |
| `buy_charm` · `sell_charm` | own | own |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-05` | `in_progress` | `won` | F4 |
| `ENT-05` | `in_progress` | `lost` | F5 |
| `ENT-05` | `in_progress` | `abandoned` | Alternate · abandonar · Alternate · abandonar en la mesa |
| `ENT-06` | `playing` | `target_reached` | F2 |
| `ENT-06` | `playing` | `deck_exhausted` | F2 |
| `ENT-09` | `offered` | `bought` | F3 |
| `ENT-09` | `bought` | `sold` | Alternate · vender |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `start_run` | `deck` | La corrida `in_progress` | `DECK_LOCKED` · `RUN_IN_PROGRESS` |
| `buy_charm` | `run`, `charm` | La corrida con la cábala comprada | `NOT_OFFERED` · `NOT_ENOUGH_MONEY` · `CHARMS_FULL` |
| `sell_charm` | `run`, `charm` | La corrida con la plata devuelta | `NOT_OWNED` |
| `renew_fair` | `run` | Tres puestos nuevos | `NOT_ENOUGH_MONEY` |
| `abandon_run` | `run` | La corrida `abandoned` | `RUN_OVER` |

Las jugadas son las de [`game`](../game/prd.md#contracts). Roles: `guest` · `player`, sobre su corrida.

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-RUN-01.AC1` | Ninguna corrida en curso | Empieza una con Clásica | Queda `in_progress`, con $ 4, ronda 1 contra Tano Ricci en Boedo y meta 250 |
| `FR-RUN-02.AC1` | Boedo ganado | Ve el recorrido | Boedo está tildado y el próximo es La Negra Funes, meta 450, con su regla y su premio |
| `FR-RUN-03.AC1` | Mataderos, con Mate amargo | Levanta rey de bastos, 3 de oros y 2 de espadas | Suma 80: 40 fichas (30 + 10 del basto) × 2 de multi (1 + el oro) |
| `FR-RUN-03.AC2` | Con Fernet | Hace escoba | El multi se multiplica por 4 en vez de 2, y Fernet se sacude |
| `FR-RUN-04.AC1` | Lo elegido suma 15 | — | Se ve "Si levantás: +{puntos}" antes de confirmar |
| `FR-RUN-05.AC1` | Ronda con 240 de 250 | Levanta 30 | La ronda termina ganada aunque queden cartas en el mazo |
| `FR-RUN-05.AC2` | Ronda con 100 de 250 | Se termina el mazo | La corrida queda `lost` |
| `FR-RUN-06.AC1` | Ganó con 2 escobas y 12 cartas en el mazo | Cobra | Recibe $ 9: 5 + 2 + 2 |
| `FR-RUN-07.AC1` | $ 4 y una cábala de $ 5 | — | Comprar está deshabilitado y dice que falta plata |
| `FR-RUN-07.AC2` | Compró Fernet a $ 6 | La vende | Recibe $ 3 y Fernet vuelve a estar libre |
| `FR-RUN-07.AC3` | $ 2 o más | Renueva | Paga $ 2 y ve tres puestos nuevos, sin cábalas que ya tiene |
| `FR-RUN-08.AC1` | Ganó su primera corrida | Gana San Telmo | La corrida queda `won`, el nivel sube 1 y se desbloquea Fileteado |
| `FR-RUN-09.AC1` | Perdió con 820 de 1 000 | Ve el resultado | Dice "Te faltaron 180 puntos" y un consejo |
| `FR-RUN-10.AC1` | Una corrida en la ronda 2 | Cierra y vuelve a abrir la app | "Seguir jugando" la deja en la misma mano, con la misma mesa |
| `FR-RUN-11.AC1` | Una corrida en curso | Confirma abandonar | Queda `abandoned` y el inicio ofrece una nueva |
| `FR-RUN-12.AC1` | Ganó | Toca "Compartir corrida" | Se comparte o se copia "Gané en San Telmo con 3.420 puntos y 9 escobas · Escoba 15" |
| `FR-RUN-13.AC1` | 12 corridas ganadas, las 3 últimas seguidas | Abre el inicio | Ve 12 ganadas, su mejor puntaje, sus escobas y racha 3 |
| `NFR-RUN-01.AC1` | La semilla `corrida-01` | Se juega dos veces con las mismas jugadas y compras | Las dos corridas son iguales, feria incluida |

## Screens and copy

| State | es | en |
|---|---|---|
| Inicio con corrida | Seguís en {barrio} · Rival {n} de 4: {rival}. Te faltan {puntos} puntos y quedan {cartas} cartas en el mazo | You're in {barrio} · Rival {n} of 4: {rival}. {puntos} points to go and {cartas} cards left |
| Recorrido | El recorrido · Próximo rival · Meta · Regla del barrio · Si ganás | The route · Next rival · Target · Neighborhood rule · If you win |
| Vista previa | Si levantás: +{puntos} | If you capture: +{puntos} |
| Cobro | Cobraste $ {total}: {base} base, {esc} por escobas y {mazo} por terminar con {cartas} cartas en el mazo | You earned ${total}: {base} base, {esc} for sweeps and {mazo} for {cartas} cards left |
| Feria | La feria · Tu plata · Comprar · $ {precio} · Vendido · Renovar puestos · $ 2 · Enfrentar a {rival} | The fair · Your money · Buy · ${precio} · Sold · Refresh stalls · $2 · Face {rival} |
| Ganar | ¡Ganaste el torneo! · Le ganaste a {rival} en {barrio}. La mesa es tuya | You won the tournament! · You beat {rival} in {barrio}. The table is yours |
| Perder | Te barrieron · {rival} te ganó en {barrio}. Hiciste {puntos} de {meta} | Swept! · {rival} beat you in {barrio}. You made {puntos} of {meta} |
| Abandonar | ¿Abandonás la corrida? Se pierde lo que llevás | Abandon the run? You lose your progress |

## Test data

| Dato | Valor |
|---|---|
| Semilla | `corrida-01` |
| Cábalas | Mate amargo ($ 4), Fernet ($ 6) |
| Rivales y metas | Los de [`ENT-07`](../../foundations/domain/rival.md) |

## Variations

La vista previa se apaga desde `settings`. El modo con cábalas de `versus` usa el mismo puntaje.
