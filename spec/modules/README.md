---
title: Modules
description: How a module and its PRDs are written
owner: Nacho
version: "1.5"
updated: "2026-12-01"
source: spec/modules/README.md@1.7
---

Each folder here is a [`Module`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/module.md): a part of the product that
stands on its own. Its PRDs live inside it: `prd.md` first, and more PRDs by topic when it goes over
budget (`modules/<module>/<topic>.md`).

Los módulos van en el orden en que se definen y se construyen; cada PRD se escribe cuando su módulo
es el próximo ([`RULE-30`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/definition.md#rule-30)).

| # | Module | Code | What it does | Entities | PRDs |
|---|---|---|---|---|---|
| 1 | [game](game/prd.md) | `GAM` | Las reglas de la Escoba en la mesa: repartir, levantar, tirar, escoba y el rival de la máquina. Lo usan todos los modos | `ENT-01` · `ENT-10` | [prd](game/prd.md) |
| 2 | [tutorial](tutorial/prd.md) | `TUT` | Aprender a jugar jugando, paso a paso | `ENT-10` | [prd](tutorial/prd.md) |
| 3 | [run](run/prd.md) | `RUN` | La corrida: barrios, rivales, puntaje con cábalas y la feria | `ENT-05` · `ENT-06` · `ENT-07` · `ENT-08` · `ENT-09` | [prd](run/prd.md) |
| 4 | [daily](daily/prd.md) | `DLY` | El desafío del día, igual para todos | `ENT-13` | [prd](daily/prd.md) |
| 5 | [settings](settings/prd.md) | `SET` | Sonido, velocidad, ayudas en la mesa y accesibilidad | `ENT-03` | [prd](settings/prd.md) |
| 6 | [decks](decks/prd.md) | `DCK` | Las tres barajas, qué se desbloquea y la colección de cábalas | `ENT-02` · `ENT-04` | [prd](decks/prd.md) |
| 7 | [account](account/prd.md) | `ACC` | Registro y login con link por mail, perfil, guardado en la nube y borrado | `ENT-03` | [prd](account/prd.md) |
| 8 | [ranking](ranking/prd.md) | `RNK` | El ranking del desafío del día y de las corridas de la semana | `ENT-14` | [prd](ranking/prd.md) |
| 9 | [versus](versus/prd.md) | `VRS` | La partida entre dos personas: online o en el mismo dispositivo, por link, código o emparejamiento, clásica o con cábalas | `ENT-11` · `ENT-12` | [prd](versus/prd.md) |

## The sections of a PRD, in order

| Section | Holds | Rule |
|---|---|---|
| Frontmatter | `title`, `description`, `owner`, `version`, `updated`, `status` | `status` is moved by a stage ([`RULE-18`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/cycle.md#rule-18)) |
| Frame | Who, what triggers it, in what state it ends; the job the user hires it for | One paragraph |
| Metric | `Success metric`: `baseline`, `target`, `review date`, the event that measures it | One row |
| Appetite and `Out of scope` | How much it is worth spending; what is not built | The only section in the negative |
| Flows | One `### F<n> · <name>` per flow, with a table `Step` · `Role` · `Does`; then the alternate and exception flows in one table `Flow` · `From` · `What changes` · `Ends in`, `From` the step they leave (`F1.3`). A step whose `Does` names another flow (`F2`, or `organizations F1`) **includes** it: always runs it there. A flow is a use case; an alternate **extends** the flow it leaves | Each flow ends in a known state; the views draw them as flowcharts and as use cases (`«include»`, `«extend»`, UML)
| Requirements | A table of `FR` and `NFR`: ID, EARS statement, reason, roles, criteria, flows, status | [`ENT-03`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/requirement.md); a requirement no flow carries is loose ([`RULE-27`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-27)) |
| Permissions | A matrix: `Action`, then one column per role; each cell `yes`, `own` or `no` | Roles and actions from `Roles & Permissions` ([`ENT-02`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/foundation.md#tables-the-views-read)) |
| States | The transitions the flows touch: `Entity` · `From` · `To` · `Flow` | Each is a row of the entity's `Transitions`; never redefined here |
| Contracts | Input, output, errors of each action | [`ENT-05`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/contract.md) |
| Screens and copy | Each state of each screen, with its text from the glossary | Empty, error, loading, no permission, no quota |
| Acceptance criteria | `Given / When / Then`, at least one per flow | [`ENT-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/domain/acceptance-criterion.md) |
| Test data | The data shared by mockups, tests and the final check | — |
| Variations | Flags, plans, A/B tests where it behaves differently | — |

## Rules for a PRD

| Rule | Why |
|---|---|
| An entity or a cross-module rule found while writing goes to the foundations | [`RULE-01`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-01) |
| Every `FR` has at least one criterion | A requirement without a case is not testable |
| A number that governs is written once: here, or in Business if the whole product uses it | One thing, one place |
| Budget 4,000 tokens; split by topic beyond it | [`RULE-04`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-04) |
