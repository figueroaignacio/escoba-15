---
title: Business
description: How business documents are written — what we decided about the product as a business
owner: Nacho
version: "1.1"
updated: "2026-12-01"
source: spec/foundations/business/README.md@1.0
---

**Business holds what we decided** about the product as a business: why it exists, who it is for,
what is free and what is paid, how success is measured. What we measured outside goes in
[Market](../market/README.md).

| Document | ID | Holds |
|---|---|---|
| [Problema y objetivo](problem.md) | `BIZ-01` | Qué es el juego, para qué existe, qué queda afuera |
| [Audiencia](audience.md) | `BIZ-02` | Las tres personas que lo juegan |
| [Precio](pricing.md) | `BIZ-03` | Gratis, entero |
| [Métrica norte](north-star.md) | `BIZ-04` | Corridas terminadas por semana |
| [Stages](stages.md) | — | Quién aprobó cada etapa |

No hay mapa del negocio: el juego no cambia cómo trabaja ninguna organización
([`DEC-24`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-24-business-map.md)).

## What a product's Business covers

| Document | Holds |
|---|---|
| Problem and goal | What the product solves, for whom, what it does not solve |
| Audience | Who it is sold to (ICP), the personas who use it |
| Pricing and plans | What is charged, how, and for what. Private if the spec is public |
| North-star metric | The one number every module metric hangs from |
| Positioning | Why it is chosen over the alternatives in Market |
| [Stages](stages.md) | Who approved each stage of the work with the client, and when |

## How a business document is written

| Rule | Why |
|---|---|
| It states the decision and its reason, in the present | [`RULE-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-02) |
| A figure from outside is cited from Market, not copied | One thing, one place |
| A number that governs (a price, a limit) is written once, here | Modules reference it |
| Budget: 2,000 tokens | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
