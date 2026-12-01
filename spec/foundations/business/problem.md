---
title: Problema y objetivo
description: BIZ-01 · Qué es Escoba 15, para qué existe y qué deja afuera
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# BIZ-01 · Problema y objetivo

Escoba 15 es un juego web de **Escoba de 15**, el juego de cartas argentino con baraja española,
con estructura roguelike: una corrida por cuatro barrios, cada uno con un rival y una meta de puntos,
y cábalas que se compran entre rival y rival para potenciar las jugadas. También se juega contra
otra persona.

**El objetivo es doble.** Para quien juega: una Escoba fácil de aprender y con decisiones que
importan. Para su autor: un proyecto personal de diseño de UI y UX, con un sistema visual propio
(NachUI en pixel, tres barajas), que se muestra en su portfolio.

| Se juega | Cómo |
|---|---|
| Contra la máquina | La corrida de cuatro barrios ([`ENT-05`](../domain/run.md)), el tutorial y el desafío del día |
| Contra otra persona | Online en tiempo real o en el mismo dispositivo; por link, código o emparejamiento; clásica o con cábalas ([`ENT-11`](../domain/match.md)) |

## Fuera de alcance

| Qué | Por qué |
|---|---|
| Chat entre jugadores | No suma al objetivo y obliga a moderar |
| Apuestas o dinero real | El juego es gratis ([`BIZ-03`](pricing.md)) |
| Torneos | Quedan para después del online |
| App nativa | El juego es web y funciona en el celular |
