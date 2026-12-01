---
scope: product
target: escoba15
status: in progress
updated: 2026-12-01
---

# Definición: Escoba 15, el juego

**Apertura, como la dijo el cliente:** "hacer un juego web de algún juego argentino […] juntando buen diseño, es decir, básicamente quiero hacer arte y mostrarlo más adelante como proyecto personal"; "me interesa lo de escoba de 15"; "diseñá al estilo de balatruco".

**Condiciones:** tiene pantallas · guarda datos personales (hay cuentas) · no cobra.

| Item | Estado | Respuesta | De |
|---|---|---|---|
| Cómo trabaja hoy la organización que el producto cambia | answered | No aplica: es un juego personal, no cambia cómo trabaja ninguna organización | Cliente (proyecto personal) |
| Objetivo, para quién, para qué lo usan, qué queda afuera | answered | Un proyecto personal para mostrar ("ui ux"), jugable por cualquier persona, sepa o no jugar a la Escoba, y pensado también para quien mira el portfolio. Sin fecha de entrega. Afuera por ahora: chat entre jugadores, apuestas, torneos, app nativa | Cliente |
| Cómo se paga | answered | Gratis | Cliente |
| El número que dice que funciona | assumed | Corridas terminadas por semana, ganadas o perdidas | Propuesto, aceptado |
| Sus partes (módulos) | answered | En este orden: partida (reglas de la Escoba) → tutorial → corrida contra la máquina (barrios, rivales, feria, cábalas) → desafío del día → ajustes → barajas y colección → cuenta (registro, login, perfil) → ranking → dos personas (link o código, emparejamiento, mismo dispositivo, clásica o con cábalas). "podríamos agregar ranking, tutorial, etc"; el orden, "hacelo como lo recomendás" | Cliente; dónde van tutorial, desafío del día y ranking: propuesto |
| Las cosas que maneja y sus estados | answered | Corrida: en curso → ganada, perdida o abandonada. Ronda: en juego → meta superada o mazo terminado sin llegar. Partida entre dos personas: esperando rival → en juego → terminada o abandonada; quien se desconecta tiene 60 segundos para volver, si no, pierde. Invitación: pendiente → aceptada o vencida. Cábala: en la feria → comprada → vendida. Baraja: bloqueada → desbloqueada; Clásica desde el principio, Fileteado al ganar la primera corrida, Bodegón al ganar tres. Cuenta: activa → borrada (30 días para volver) → eliminada. "está bien así" | Cliente, en palabras; los nombres, propuestos |
| Los roles y qué puede hacer cada uno | answered | Invitado: juega sin cuenta (partida, tutorial, corrida, desafío del día, dos personas en el mismo dispositivo, ajustes) y su progreso queda en el navegador. Jugador con cuenta: además guarda en la nube, entra al ranking y juega online. Sin admin: todo es automático. El desafío del día se genera solo, con una semilla por día igual para todos | Cliente |
| Datos personales: cuáles, para qué, cuánto tiempo | answered | Mail, nombre y apodo, para la cuenta, el guardado en la nube, el ranking y el online. En el ranking y en el online se ve solo el apodo y el puntaje. Al borrar la cuenta se guardan 30 días y después se borra todo; sus partidas del ranking quedan como "jugador anónimo" | Cliente; los 30 días, propuesto y aceptado |
| Servicios externos (login, tiempo real) | answered | Juega contra la máquina y "contra otra persona". Contra otra persona: online en tiempo real y en el mismo dispositivo, las dos; se encuentran por link o código y por emparejamiento automático, los dos; la partida se elige al armarla: clásica a 15 puntos o con cábalas y barrios. Login con un link por mail, sin contraseña. Supabase para la base, el login y el tiempo real; "por el momento usamos docker con un supabase local" | Cliente; Supabase, propuesto y aceptado |
| La marca | answered | El canvas "Escoba 15: pantallas y barajas pixel": NachUI en pixel, tres barajas | Cliente |
| Idiomas además del inglés | answered | Español; la interfaz en inglés y español | Cliente |
| Dónde se publica | deferred | "por el momento el deploy lo hago yo" · Quién decide: Nacho | — |
| Reglas de arquitectura, seguridad, calidad, pipeline | team | | |

**Cuenta:** 11 de 11

**Insumos ya hechos:** el prototipo jugable (artifact "Escoba 15") y el canvas de pantallas y barajas.

## Resumen

**Lo que me contaste**

1. Un juego web de Escoba de 15, para cualquier persona que sepa o no jugar, y pensado también para quien mira tu portfolio de UI/UX. Gratis.
2. Se juega contra la máquina, en una corrida de cuatro barrios con rivales, feria y cábalas, y contra otra persona: online o en el mismo dispositivo, con link o código o con emparejamiento, en partida clásica o con cábalas.
3. Las partes, en orden: partida, tutorial, corrida, desafío del día, ajustes, barajas y colección, cuenta, ranking, dos personas. Afuera por ahora: chat, apuestas, torneos y app nativa.
4. Se juega sin cuenta. La cuenta (mail, nombre y apodo, login con link por mail) suma el guardado en la nube, el ranking y el online. En público se ve solo el apodo y el puntaje.
5. Sin admin: el desafío del día se genera solo, igual para todos.
6. Supabase para la base, el login y el tiempo real, por ahora local en Docker.
7. La marca: el canvas NachUI pixel con las tres barajas; la interfaz en español e inglés.

**Lo que supuse**

- El número que dice que funciona: corridas terminadas por semana, ganadas o perdidas.
- Tu "etc." es el desafío del día, que ya estaba en el diseño.
- El tutorial va después de la partida y el ranking después de la cuenta.
- Al borrar una cuenta, sus datos se guardan 30 días; sus partidas en el ranking quedan como "jugador anónimo".
- Los nombres de los estados de la tabla de cosas.

**Para más adelante**

- Dónde se publica: lo decidís vos.

**Lo que tiene que existir antes:** nada fuera del proyecto. Dentro, la partida va primero porque la usan todos los modos.
