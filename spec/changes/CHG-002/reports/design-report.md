---
title: Diseño · CHG-002, tres alternativas de UX
description: Las alternativas A, B y C del inicio y la mesa, y la que eligió Nacho
owner: Nacho
version: "1.0"
updated: "2026-12-01"
---

# Diseño · CHG-002, tres alternativas de UX

Tres alternativas del inicio y de la mesa de la corrida, en escritorio y celular, en el canvas
[Escoba 15: tres alternativas de UX](https://claude.ai/artifact/5qXT5iFf7T29NvS2M7QMsb).

| | Idea | Decisión |
|---|---|---|
| A · La mesa primero | Una acción principal por pantalla, el marcador como barra arriba, las acciones al alcance del pulgar | **Elegida**, Nacho, 2026-12-01 |
| B · Te guía | Cada pantalla dice qué hacer y por qué: el próximo paso, el desglose del puntaje y el riesgo de tirar | — |
| C · Arcade de bar | Los números grandes y el teclado al frente: menú con teclas y columna de puntaje | — |

## Lo que cambió en la app con A

| Pantalla | Cambio |
|---|---|
| Inicio | Una sola acción principal (seguir la corrida, o empezar una); tres modos para jugar ya; lo demás en una fila; los números en una línea. En el celular, la acción principal queda fija abajo |
| Mesa, en todos los modos | El marcador pasa a una barra arriba, con abandonar adentro; "Levantar" dice cuánto suma ("Levantar +80"); en el celular, levantar y tirar quedan fijos abajo |

Las acciones, los textos de los criterios y los nombres accesibles no cambiaron: pasan los 109 tests
del navegador sin tocarlos.

**Para mirar:** en el canvas, las pantallas de A muestran Colectivo 60 con "+80"; con esa cábala la
levantada sumaría 130. En la app el número sale del motor.
