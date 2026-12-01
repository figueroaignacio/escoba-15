---
scope: modules
target: escoba15
status: confirmed
updated: 2026-12-01
---

# Definición: CHG-002, el resto del producto

**Pedido, como lo dijo el cliente:** "falta login, musica, efectos, etc. […] toooda la app como la
espeficicamos". Los ocho módulos que quedan, todos en este cambio: Nacho decidió el 2026-12-01
escribirlos juntos, en borrador, y contestar sus decisiones en una sola hoja, en vez de un PRD por vez
como pide [`RULE-30`](https://github.com/openpedd/openpedd/blob/main/spec/foundations/rules/definition.md#rule-30).

| Item | Estado | Respuesta | De |
|---|---|---|---|
| Módulos | answered | `tutorial`, `run`, `daily`, `settings`, `decks`, `account`, `ranking`, `versus`, en el orden de la [lista de módulos](../../modules/README.md) | Cliente |
| De dónde sale cada uno | answered | La [definición del producto](../CHG-001/definition.md), las entidades y roles ya escritos, el prototipo "Escoba 15" y el canvas de pantallas | Cliente |
| Música y efectos | answered | Sintetizados en código con Web Audio: chiptune original y efectos de las jugadas, sin archivos | Cliente, 2026-12-01 |
| Supabase | answered | Local en Docker, como dice la definición del producto; un stack propio con puertos que no choquen con otros proyectos | Propuesto |
| Las decisiones de cada PRD | answered | La [hoja](sheet.md), "todo ok" | Cliente, 2026-12-01 |
