---
title: Imagen, movimiento y aplicaciones
description: Brand Guidelines · la imagen, el carácter del movimiento, la identidad digital, dónde aparece la marca y quién la cuida
owner: Nacho
version: "1.1"
updated: "2026-12-02"
---

# Imagen, movimiento y aplicaciones

Parte de las [Brand Guidelines](guidelines.md). Los ejemplos están en `packages/brand/examples/`:
dos ejemplos y un contraejemplo por parte.

## La dirección

Se dibujaron dos direcciones alrededor de la chapa, sobre el inicio y la mesa de la app real y sobre
un hero de landing:

1. **Paño y oro**: la chapa en paño con letras de oro, y el oro en la marca.
2. **Chapa negra**: tinta y crema sobre paño, con el oro solo en la UI.

Nacho pidió seguir sin frenar, así que la eligió el agente: **la 2 queda pendiente de que Nacho la
confirme antes del merge**. Las dos comparten Pixelify y Silkscreen: no se dibujó otro par porque la
tipografía es la del Brand System y cambiarla es [`Q-04`](../../open/questions.md). La 1 vuelve
a la paleta de Balatruco (verde, crema y oro); la 2 es la única que se despega y la que se lee como
un cartel de calle (**De barrio**). Bodegón, la tercera posible, se descartó antes de dibujarla:
su sepia es "nostálgico", una palabra que la marca no es. El celeste y el rojo, como cara de la marca,
son Balatro.

## Imagen

| Parte | Qué muestra y cómo | Ejemplos | Contraejemplo | Rasgo |
|---|---|---|---|---|
| **Fotografía** | n/a: el juego no usa fotos; todo se dibuja en pixel | — | — | Hecho a mano |
| **Ilustración** | Objetos y lugares de barrio en pixel, en la grilla de la app: contorno de una unidad en tinta, rellenos planos de crema y paño, a lo sumo un acento de la UI (el oro de un farol). Para el onboarding, los estados vacíos, la feria y la landing | `illustration-esquina-boedo.svg`, `illustration-cabala-mate.svg` | `illustration-counter-postal.svg`: la postal turística | De barrio |
| **Las barajas** | Los naipes derechos, en fila o sobre la mesa, a escala entera; las tres barajas de `card-art.ts` son de las barajas, no de la marca | `cards-row-login.png`, `cards-on-table.png` | `cards-counter-fan.png`: el abanico de "Elegí tu baraja", que queda para cambiar | De siempre |
| **Íconos** | Un solo set en la grilla de 16, trazo de una unidad, en tinta o crema | `icon-lock.svg`, `icon-sound.svg` | `icon-counter-emoji.png`: un emoji 🔒 en lugar de un ícono, que queda para cambiar | Hecho a mano |
| **Recurso gráfico** | La chapa nombra lugares: el barrio de cada rival y el nombre del juego, nada más | `device-chapa-boedo.svg`, `device-chapa-san-telmo.svg` | `device-counter-oferta.svg`: en oro, rotada, para algo que no es un lugar | De barrio |
| **Datos** | n/a: el juego no muestra gráficos; el marcador usa los colores de la UI | — | — | — |

## Carácter del movimiento

**Seco y escalonado, como una chapa que se cuelga** (**Hecho a mano**: pixel a pixel, sin
interpolación suave): los cambios en pasos, sin rebote, salvo el
festejo de la escoba, que es el grito de la mesa (`--animate-banner`): oro con un escalón de sombra
en tinta, nunca rojo. Dentro del producto manda
`RULE-35` y "menos movimiento" apaga todo. Afuera (el hero de la landing, un video) la chapa puede
entrar de a un escalón, nunca girando ni con brillos. **Lo que se toca responde**: al pasar el mouse
sube 2 px (un naipe, 8 px; una tarjeta, 4 px) y suena un tic de 8 bit; al apretar baja 2 px y suena
según su tono (`apps/app/src/lib/ui-sound.ts`, diseñado en el canvas «Escoba 15: hover y sonidos 8
bit»). Con "menos movimiento" se queda quieto y sigue sonando; en el celular, solo suena al apretar. **Sin CRT**: el filtro de tele vieja arranca
apagado y no es parte de la marca.

## Identidad digital

| Pieza | Regla | Dónde |
|---|---|---|
| Favicon | `icon.svg` (el corte de 16 px) y `favicon.ico` de 16, 32 y 48 | `packages/brand/icons/`, copiados a `apps/app/public/` |
| Ícono de app | El símbolo sobre paño: 180 opaco para iOS, 192 y 512 `any`, `maskable-512.png` aparte con la chapa dentro del círculo del 40 % (mirado a ojo) | Ídem, y `site.webmanifest` |
| `theme-color` | Paño, `#0f4a2e` | `apps/app/index.html` |
| Imagen para redes | 1200×630 desde `og/template.html`, en español y en inglés; `og:image` es la inglesa (el idioma base) y relativa hasta que haya dominio ([`Q-01`](../../open/questions.md)); `og-es.png` está servida al lado | `packages/brand/og/`, `apps/app/public/og.png` |
| Email | `email/logo.png` y `logo@2x.png`: la chapa con su propia placa, que se lee en claro y en oscuro. Los mails de acceso hoy son los de Supabase sin plantilla propia; BIMI, n/a (pide una marca registrada) | `packages/brand/email/` |

## Aplicaciones

| Dónde | Regla |
|---|---|
| La app | La chapa en el inicio y en la entrada, a escala entera; los títulos y el festejo con un escalón de sombra en tinta, sin rojo; la acción principal de la mesa en tinta, tirar en `quiet`; una sola acción en oro por pantalla. Copias de íconos e imagen en `apps/app/public`, vigiladas por `packages/brand/test` |
| La landing | Todavía no existe (`apps/landing` está vacío): paño, la chapa grande, la promesa en Pixelify y las cifras en Silkscreen, como la imagen para redes |
| Redes | La imagen para redes; un barrio o una cábala en pixel; nunca capturas con fichas y multi como protagonistas |
| Documentos, presentaciones, impresos | n/a hasta que existan: es un proyecto de portfolio sin impresos |

## Socios

n/a: no hay socios ni prensa. Quien muestre el juego, como el portfolio del autor, usa la chapa
completa, con su espacio libre, sobre paño o crema.

## Gobierno

La marca la cuida Nacho. Una excepción se pide con un `proposal` delta a estas Guidelines. Lo que
cambió va en `packages/brand/CHANGELOG.md` y en el historial de la spec.
