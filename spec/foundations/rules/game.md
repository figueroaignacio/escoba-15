---
title: Reglas del juego
description: Las reglas de la Escoba de 15 que valen en todos los modos, y cómo se puntúa
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

Las reglas de la Escoba de 15 son las de siempre, con baraja española de 40 cartas
([`ENT-01`](../domain/card.md)). Valen en todos los modos: tutorial, corrida, desafío del día y
partida entre dos personas. Lo único que cambia de un modo a otro es cómo se puntúa: clásica
([`RULE-07`](#rule-07)) o con cábalas ([`RULE-08`](#rule-08)).

## RULE-01 · Cada carta vale su número, y las figuras valen 8, 9 y 10 [#rule-01]

Del 1 al 7, lo que dice la carta. La sota vale 8, el caballo 9 y el rey 10. **Es el valor con que se
suma, en la mesa y en la pantalla.**

## RULE-02 · Se levanta con una carta de la mano y cartas de la mesa que sumen exactamente 15 [#rule-02]

En su turno, cada lado juega una carta de la mano. Si con cartas de la mesa suma 15, se lleva todas;
si no, o si no quiere, la deja en la mesa. Nunca se levanta con más ni con menos de 15.

## RULE-03 · Dejar la mesa vacía al levantar es escoba [#rule-03]

La escoba se cuenta para quien levantó. **No es escoba lo que se lleva al final** ([`RULE-04`](#rule-04)).

## RULE-04 · Al final, lo que queda en la mesa se lo lleva quien levantó último [#rule-04]

Cuando no quedan cartas en el mazo ni en las manos, las de la mesa van a quien levantó último, sin
escoba. Si nadie levantó, quedan sin dueño.

## RULE-05 · Si la mesa inicial suma 15 o 30, el que reparte se la lleva con escoba [#rule-05]

Si las cuatro cartas que abren la mesa suman 15, el que reparte se las lleva y cuenta una escoba; si
suman 30, dos.

## RULE-06 · Se reparten cuatro a la mesa y tres a cada lado, y tres más cuando las dos manos se vacían [#rule-06]

El que no reparte juega primero. Contra la máquina reparte siempre el rival, así que el jugador
abre; entre dos personas, el primer juego lo reparte uno al azar y después se alternan. Un juego
termina cuando el mazo y las manos están vacíos ([`ENT-10`](../domain/game.md)).

## RULE-07 · En la clásica, cada juego reparte puntos y gana quien llega a 15 [#rule-07]

Al terminar cada juego: 1 punto por escoba; 1 a quien tiene más cartas; 1 a quien tiene más oros; 1
al 7 de oros; 1 a quien tiene más sietes. Un empate no da el punto. **Gana quien llega a 15 puntos al
cerrar un juego; si los dos llegan, el que tiene más.**

## RULE-08 · Con cábalas, cada levantada da fichas × multi [#rule-08]

**Fichas:** 10 por carta levantada, la de la mano incluida. **Multi:** 1, más 1 por cada oro, más 3
si está el 7 de oros. Después se aplican, en orden, la regla del rival ([`ENT-07`](../domain/rival.md)),
las cábalas que suman ([`ENT-08`](../domain/charm.md)), la escoba (multi ×2) y las cábalas que
multiplican. El puntaje es fichas × multi, redondeado. **Se muestra antes de confirmar la levantada.**
