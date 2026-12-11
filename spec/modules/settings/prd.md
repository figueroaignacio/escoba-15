---
title: settings
description: Ajustes: ayudas en la mesa, velocidad, música y efectos sintetizados, accesibilidad e idioma
owner: Nacho
version: "1.4"
updated: "2026-12-11"
status: in_review
---

# settings · Ajustes

## Frame

Un jugador, invitado o con cuenta ([`ENT-03`](../../foundations/domain/player.md)), abre los ajustes
desde el inicio o desde la mesa. Cambia las ayudas, la velocidad, el sonido, la accesibilidad y el
idioma; cada cambio vale al instante y queda guardado. La música y los efectos se generan en el
navegador, sin archivos. **El trabajo: jugar como le queda cómodo, con o sin ayudas, con o sin
sonido.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Jugadores que cambian al menos un ajuste | Sin dato: producto nuevo | Solo se observa | 2027-03-01 | [`EVT-04`](../../foundations/tracking/README.md#evt-04) |

## Appetite and out of scope

**Apetito:** una semana. **Fuera de alcance:** temas de color, atajos de teclado configurables,
música con archivos y voces.

## Flows

### F1 · Cambiar un ajuste

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Abre "Ajustes" desde el inicio, o el botón de ajustes de la mesa |
| 2 | — | Muestra las secciones: Juego, Sonido, Accesibilidad, Idioma y Cuenta |
| 3 | guest · player | Cambia un ajuste |
| 4 | — | Lo aplica al instante y lo guarda: en el navegador, y en la nube si tiene cuenta |

### F2 · Apagar la música desde la mesa

| Step | Role | Does |
|---|---|---|
| 1 | guest · player | Toca el botón de música de la mesa |
| 2 | — | Apaga la música, o la vuelve a prender con el volumen que tenía; los efectos siguen con el suyo |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · cuenta | F1.2 | Toca Cuenta: `account` F3 | `account` F3 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-SET-01` | The system shall let the player turn off the capture dot, the 15 bar and the score preview, each on its own | Las ayudas de `FR-GAM-06`, `FR-GAM-02` y `FR-RUN-04` | guest · player | `AC1` | F1 | `in_review` |
| `FR-SET-02` | The system shall let the player choose slow, normal or fast, which sets the rival's pause to 1000, 700 or 350 ms and the animations' speed | La pausa de `FR-GAM-07` | guest · player | `AC1` | F1 | `in_review` |
| `FR-SET-03` | The system shall play an original chiptune loop, synthesized in the browser, with its own volume from 0 to 100 | La "música de bodegón" del canvas | guest · player | `AC1` · `AC2` | F1 | `in_review` |
| `FR-SET-04` | The system shall play a synthesized sound when dealing, picking, capturing, sweeping, dropping, when the rival plays, when buying, and when a round is won or lost, and when the pointer or the keyboard focus reaches something that can be pressed and when it is pressed, with its own volume and whether or not the music is on | Cada jugada se oye, y lo que se toca responde ([Brand Guidelines](../../foundations/brand/usage.md#carácter-del-movimiento)) | guest · player | `AC1` · `AC2` | F1 | `in_review` |
| `FR-SET-05` | The system shall let the player mute and unmute the music from the table in one action | Se juega en cualquier lado; los efectos se bajan con su volumen (`FR-SET-04`) | guest · player | `AC1` | F2 | `in_review` |
| `FR-SET-06` | The system shall offer "less motion", on by default when the device asks for reduced motion, and the old-TV effect, off by default | [`ADR-02`](../../decisions/ADR-02-dom-table.md) | guest · player | `AC1` · `AC2` | F1 | `in_review` |
| `FR-SET-07` | The system shall let the player choose Spanish or English, starting from the browser's language | [`DEC-21`](https://github.com/openpedd/openpedd/blob/main/spec/decisions/DEC-21-i18n-from-day-one.md) | guest · player | `AC1` | F1 | `in_review` |
| `FR-SET-08` | When a setting changes, the system shall apply it at once and keep it for the next visit, and in the cloud for a player | No se configura dos veces | guest · player | `AC1` | F1 | `in_review` |
| `NFR-SET-01` | The system shall play no sound before the player's first interaction with the page | La política de los navegadores, y no asustar | — | `AC1` | F1 | `in_review` |
| `NFR-SET-02` | The system shall synthesize all sound in code, with no audio files | Sin descargas ni licencias | — | `AC1` | F1 | `in_review` |

## Permissions

| Action | guest | player |
|---|---|---|
| `change_settings` | own | own |

## States

Ninguna entidad cambia de estado.

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `save_settings` | Los ajustes | Los ajustes guardados | `INVALID_SETTING` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-SET-01.AC1` | El puntito apagado | Abre la mesa de prueba | Ninguna carta de la mano tiene el puntito |
| `FR-SET-02.AC1` | Velocidad rápida | Juega el rival | Su jugada se ve 350 ms antes de aplicarse |
| `FR-SET-03.AC1` | Música en 60 | Toca cualquier botón | Empieza la música |
| `FR-SET-03.AC2` | Música en 0 | — | No suena música |
| `FR-SET-04.AC1` | Efectos en 85 | Hace escoba | Suena el efecto de escoba |
| `FR-SET-04.AC2` | Efectos en 85, la música prendida o apagada, con mouse, después del primer toque | Pasa el mouse por una píldora y la aprieta | Suena un tic al pasar y, al apretar, el sonido de su tono; con Efectos en 0, nada |
| `FR-SET-05.AC1` | Con música y efectos | Toca el botón de música de la mesa | La música se apaga y los efectos siguen sonando; al tocarlo otra vez la música vuelve como estaba |
| `FR-SET-06.AC1` | El sistema pide menos movimiento | Abre la app por primera vez | "Menos movimiento" está prendido y las cartas no flotan |
| `FR-SET-06.AC2` | Efecto de tele vieja apagado | — | No hay líneas de barrido |
| `FR-SET-07.AC1` | Un navegador en inglés | Abre la app por primera vez | Todo está en inglés |
| `FR-SET-08.AC1` | Cambió a velocidad lenta | Vuelve a abrir la app | Sigue en lenta |
| `NFR-SET-01.AC1` | La app recién abierta | No toca nada | No suena nada |
| `NFR-SET-02.AC1` | El build | Se listan sus archivos | No hay archivos de audio |

## Screens and copy

| State | es | en |
|---|---|---|
| Secciones | Ajustes · Juego · Sonido · Accesibilidad · Idioma · Cuenta | Settings · Game · Sound · Accessibility · Language · Account |
| Ayudas | Puntito dorado · Barra de 15 · Vista previa del puntaje | Gold dot · 15 bar · Score preview |
| Velocidad | Velocidad · Lenta · Normal · Rápida | Speed · Slow · Normal · Fast |
| Sonido | Música de bodegón · Efectos de cartas · Silenciar la música | Bodegón music · Card sounds · Mute the music |
| Accesibilidad | Menos movimiento · Efecto de tele vieja | Less motion · Old-TV effect |

## Test data

Los ajustes por defecto: ayudas prendidas, velocidad normal, música 60, efectos 85, tele vieja
prendida, menos movimiento según el sistema, idioma según el navegador.

## Variations

Ninguna.
