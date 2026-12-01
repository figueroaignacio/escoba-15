---
title: Delta Report · CHG-001, arquitectura
description: Lo que la arquitectura de la mesa necesita que decidas para pasar architecture-merge
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Delta Report · CHG-001, arquitectura

## Para decidir

| # | Qué se propone | Por qué | Si decís que no | Decisión |
|---|---|---|---|---|
| 1 | Una **partida libre** contra el primer rival, sin puntaje ni meta, que se abre desde la app; y la vista previa del puntaje solo cuando el modo puntúa (`DLT-0001`) | En este cambio ningún modo empieza un juego: la mesa quedaría sin pantalla para abrirla | El cambio termina con el motor probado pero sin nada para jugar | Sí, se queda |
| 2 | Medir que el rival decide rápido **con la CPU de Chrome limitada seis veces, y en menos de 10 ms en Node** (`DLT-0002`) | "Un celular de gama media" no se mide en CI. La relación diez a uno es una estimación | Se prueba a mano en `verify` | Sí, se queda |

## Ya decidido

| Qué | Dónde |
|---|---|
| La app es una SPA de Vite y React | `ADR-01` |
| La mesa se dibuja con HTML y CSS, cada naipe es un botón | `ADR-02` |
| El motor es `packages/game`, puro y determinista, con Alea copiado; de boardgame.io se toma el patrón, no la librería | `ADR-03`, leído en su código (`MKT-02`) |
| El monorepo usa el tooling de la PR #44, con Vite, pnpm 11 y Node 22 | `ADR-04` |
| El servidor, cuando llegue, nunca cree un puntaje del cliente: lo rehace con el motor | `SEC-01` |

## Visto de paso

La pantalla de partida del canvas marca el 4 de bastos como jugable con el rey de bastos elegido; no
lo es. Es de `design`: se corrige al pasar la mesa a `packages/ui`.
