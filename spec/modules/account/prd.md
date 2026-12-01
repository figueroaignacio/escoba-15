---
title: account
description: La cuenta: entrar con un link por mail, perfil y apodo, guardado en la nube y borrado
owner: Nacho
version: "1.1"
updated: "2026-12-01"
status: specified
---

# account · La cuenta

## Frame

Un invitado ([`ENT-03`](../../foundations/domain/player.md)) que quiere guardar su progreso en la
nube, entrar al ranking o jugar online crea una cuenta con su mail: recibe un link y, al abrirlo,
entra; sin contraseña. La primera vez elige nombre y apodo, y su progreso del navegador pasa a la
nube. Con cuenta puede salir, editar su perfil y borrarla ([`Privacy`](../../foundations/privacy/README.md)).
**El trabajo: no perder lo jugado y aparecer con su apodo.**

## Success metric

| Metric | Baseline | Target | Review date | Measured by |
|---|---|---|---|---|
| Jugadores que crean cuenta, sobre los que terminan una corrida | Sin dato: producto nuevo | 20 % | 2027-03-01 | [`EVT-05`](../../foundations/tracking/README.md#evt-05) |

## Appetite and out of scope

**Apetito:** una semana. **Fuera de alcance:** contraseñas, entrar con Google u otras redes, cambiar
el mail, fotos de perfil y verificar la edad.

## Flows

### F1 · Entrar con el link

| Step | Role | Does |
|---|---|---|
| 1 | guest | Toca "Entrar" en el inicio, o "Creá tu cuenta" en el ranking o el online |
| 2 | guest | Escribe su mail y toca "Mandame el link" |
| 3 | — | Manda un link que vale una vez y por una hora, y dice "Revisá tu mail" |
| 4 | guest | Abre el link |
| 5 | — | Si el mail es nuevo, crea la cuenta `active`: F2; si no, entra: F2.3 |

### F2 · Primera vez

| Step | Role | Does |
|---|---|---|
| 1 | player | Elige nombre y apodo |
| 2 | — | Guarda el perfil |
| 3 | — | Pasa el progreso del navegador a la nube, juntándolo con el que ya tuviera, y vuelve a donde estaba |

### F3 · Perfil

| Step | Role | Does |
|---|---|---|
| 1 | player | Abre Cuenta en los ajustes |
| 2 | — | Muestra mail, nombre, apodo, nivel, corridas guardadas, "Salir" y "Borrar cuenta" |
| 3 | player | Cambia nombre o apodo y guarda |

### F4 · Borrar la cuenta

| Step | Role | Does |
|---|---|---|
| 1 | player | Toca "Borrar cuenta" y confirma escribiendo su apodo |
| 2 | — | La pasa a `deleted`, la saca del ranking y del online, y cierra la sesión |
| 3 | — | A los 30 días la pasa a `erased`: borra mail, nombre, apodo y progreso; sus puntajes quedan como "jugador anónimo" |

| Flow | From | What changes | Ends in |
|---|---|---|---|
| Alternate · salir | F3.2 | Toca "Salir": cierra la sesión y vuelve a jugar como invitado, con el progreso vacío | El inicio |
| Alternate · volver | F4.3 | Entra con el link antes de los 30 días: vuelve a `active` con todo | F2.3 |
| Exception · link vencido | F1.4 | El link venció o ya se usó: lo dice y ofrece mandar otro | F1.2 |
| Exception · apodo tomado | F2.1 | El apodo ya existe o no cumple: lo dice | F2.1 |
| Exception · apodo tomado al editar | F3.3 | El apodo ya existe o no cumple: lo dice | F3.3 |

## Requirements

| ID | Requirement | Reason | Roles | Criteria | Flows | Status |
|---|---|---|---|---|---|---|
| `FR-ACC-01` | When a guest enters a mail, the system shall send a sign-in link valid once for one hour, and opening it shall sign them in, creating the account if the mail is new | Login sin contraseña, como dice la definición | guest | `AC1` · `AC2` | F1 | `specified` |
| `FR-ACC-02` | When an account is new, the system shall ask for a name and a unique nickname of 3 to 16 letters, numbers or underscores | El apodo es lo único público ([`Privacy`](../../foundations/privacy/README.md)) | player | `AC1` · `AC2` | F2 · F3 | `specified` |
| `FR-ACC-03` | When a player signs in on a device, the system shall merge that device's progress into the cloud: runs, decks, charms seen, stats, settings and the tutorial | No se pierde lo jugado como invitado | player | `AC1` | F2 | `specified` |
| `FR-ACC-04` | The system shall let a player edit their name and nickname | [`ENT-03`](../../foundations/domain/player.md) | player | `AC1` | F3 | `specified` |
| `FR-ACC-05` | When a player signs out, the system shall close the session and start a guest with empty progress on that device | El dispositivo puede ser de otro | player | `AC1` | F3 | `specified` |
| `FR-ACC-06` | When a player confirms deletion, the system shall mark the account deleted, hide it from the ranking and the online, and restore it if they sign in within 30 days | [`Privacy`](../../foundations/privacy/README.md) | player | `AC1` · `AC2` | F4 | `specified` |
| `FR-ACC-07` | The system shall erase a deleted account 30 days after its deletion, keeping its ranking scores as "anonymous player" | [`Privacy`](../../foundations/privacy/README.md) | — | `AC1` | F4 | `specified` |
| `NFR-ACC-01` | The system shall let each player read and write only their own data, and expose to others only the nickname and the scores | [Security Policy](../../foundations/security/README.md) | — | `AC1` | F1 · F3 | `specified` |

## Permissions

| Action | guest | player |
|---|---|---|
| `sign_up` | yes | no |
| `sign_in` · `sign_out` | no | own |
| `sync_progress` | no | own |
| `delete_account` | no | own |

## States

| Entity | From | To | Flow |
|---|---|---|---|
| `ENT-03` | `guest` | `active` | F1 |
| `ENT-03` | `active` | `deleted` | F4 |
| `ENT-03` | `deleted` | `active` | Alternate · volver |
| `ENT-03` | `deleted` | `erased` | F4 |

## Contracts

| Action | Input | Output | Errors |
|---|---|---|---|
| `send_link` | `email` | Que el link salió | `INVALID_EMAIL` · `TOO_MANY_REQUESTS` |
| `save_profile` | `name`, `nickname` | El perfil | `NICKNAME_TAKEN` · `INVALID_NICKNAME` |
| `sync_progress` | El progreso del dispositivo | El progreso juntado | `NOT_SIGNED_IN` |
| `delete_account` | `nickname` de confirmación | La cuenta `deleted` | `CONFIRMATION_MISMATCH` |

## Acceptance criteria

| ID | Given | When | Then |
|---|---|---|---|
| `FR-ACC-01.AC1` | Un invitado | Pide el link con `vos@barrio.com.ar` y lo abre | Entra, y la cuenta queda `active` |
| `FR-ACC-01.AC2` | Un link ya usado | Lo abre otra vez | Dice que venció y ofrece mandar otro |
| `FR-ACC-02.AC1` | Una cuenta nueva | Elige el apodo `tano` que ya existe | Dice que está tomado |
| `FR-ACC-02.AC2` | Una cuenta nueva | Elige `el_nacho` | Queda guardado |
| `FR-ACC-03.AC1` | Un invitado con Fileteado y 3 corridas ganadas | Crea su cuenta | La cuenta tiene Fileteado y 3 corridas ganadas |
| `FR-ACC-04.AC1` | Con cuenta | Cambia el apodo a `nacho15` | El ranking lo muestra como `nacho15` |
| `FR-ACC-05.AC1` | Con cuenta | Sale | Juega como invitado, sin las corridas de la cuenta |
| `FR-ACC-06.AC1` | Con cuenta | Confirma borrar | Queda `deleted` y su apodo no está en el ranking |
| `FR-ACC-06.AC2` | Borrada hace 10 días | Entra con el link | Vuelve a `active` con todo |
| `FR-ACC-07.AC1` | Borrada hace 31 días | Corre el borrado diario | Queda `erased`, sin mail ni apodo; sus puntajes dicen "jugador anónimo" |
| `NFR-ACC-01.AC1` | Dos jugadores | Uno pide las corridas del otro | No recibe nada |

## Screens and copy

| State | es | en |
|---|---|---|
| Entrar | Entrá a la mesa · Mail · Mandame el link · Jugar como invitado | Join the table · Email · Send me the link · Play as guest |
| Link enviado | Revisá tu mail: te mandamos un link para entrar | Check your email: we sent you a sign-in link |
| Link vencido | Ese link ya no sirve. ¿Te mandamos otro? | That link expired. Send a new one? |
| Primera vez | ¿Cómo te llamamos? · Nombre · Apodo, lo que ven los demás | What should we call you? · Name · Nickname, what others see |
| Perfil | Cuenta · Salir · Borrar cuenta · Se van tus corridas y barajas | Account · Sign out · Delete account · Your runs and decks go too |
| Confirmar borrado | Escribí tu apodo para borrar la cuenta. Tenés 30 días para volver | Type your nickname to delete the account. You have 30 days to come back |

## Test data

| Dato | Valor |
|---|---|
| Mail | `vos@barrio.com.ar` |
| Apodos | `tano` (tomado), `el_nacho` |

## Variations

Ninguna.
