---
title: Quality Standards
description: Las cualidades que todo el sistema cumple, con cómo se miden
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

| NFR | Quality | The system shall | Measured by |
|---|---|---|---|
| `NFR-SYS-01` | Performance efficiency | Mostrar la mesa jugable en menos de 2,5 s (LCP) en un celular de gama media con 4G | Lighthouse móvil en CI, sobre el build |
| `NFR-SYS-02` | Performance efficiency | Cargar menos de 200 KB de JavaScript comprimido antes de la primera jugada | El tamaño del build en CI |
| `NFR-SYS-03` | Interaction capability | Cumplir WCAG 2.2 AA: contraste, foco visible, todo con teclado, textos para lectores de pantalla | axe en los tests de Playwright, y una pasada a mano en `verify` |
| `NFR-SYS-04` | Interaction capability | Mostrar cada texto en el idioma elegido, sin claves faltantes en `en` ni en `es` | Un test que compara las claves de los dos archivos |
| `NFR-SYS-05` | Reliability | Retomar un juego guardado con la misma versión de reglas, y avisar si es de otra | Test del guardado con versiones distintas |
| `NFR-SYS-06` | Maintainability | Mantener `packages/game` con 90 % de cobertura de líneas y mutación por encima de 70 % | Vitest y la herramienta de mutación que elija `plan` |
