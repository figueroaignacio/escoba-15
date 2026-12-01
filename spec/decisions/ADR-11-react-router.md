---
title: "ADR-11 · Las pantallas son rutas de React Router"
description: React Router en modo declarativo, con paths reales; reemplaza las rutas en el hash de ADR-10
owner: Nacho
version: "1.1"
updated: "2026-12-01"
---

# ADR-11 · Las pantallas son rutas de React Router

**Status:** accepted · **Supersedes:** `ADR-10`, en lo que toca a las rutas · **Date:** 2026-12-01 · **Answers:** `FR-VRS-03` · `NFR-SYS-02`

| Option | Cost | Risk | Meets |
|---|---|---|---|
| **React Router 8 en modo declarativo: `BrowserRouter`, `Routes`, `Link` y `useNavigate`; paths reales en inglés, como todo nombre ([`RULE-05`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/writing.md#rule-05)): `/run`, `/join/ABC123`** | Bajo: una dependencia y un `Route` por pantalla | El hosting tiene que devolver `index.html` en cualquier path | `NFR-SYS-02`: 177 KB de JavaScript comprimido, debajo de 200 |
| Rutas en el hash con un `switch` ([`ADR-10`](ADR-10-hash-routes-progress.md)) | Bajo | URLs con `#`, y navegación escrita a mano | Lo mismo, con 13 KB menos |

**Decision:** React Router, pedido por Nacho. **Consequences:** `packages/ui` no depende del router
([`ARCH-03`](../foundations/architecture/rules.md)): exporta `pillClass`, y el `PillLink` con `Link` vive
en la app. El link del mail vuelve a `/` con `?code=`. Vite, en desarrollo y en `preview`, ya sirve
`index.html` en cualquier path; el hosting de producción también tendrá que hacerlo ([`Q-01`](../open/questions.md)).
