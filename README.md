# Escoba 15

Roguelike porteño de cartas: Escoba de 15 contra rivales de cuatro barrios, con cábalas que potencian
las jugadas. Proyecto personal de diseño UI/UX.

El spec vive en [`spec/`](spec/README.md), en el formato de [OpenPEDD](https://github.com/openpedd/openpedd).
Este repo se copió a mano del `template/` de la copia local de OpenPEDD (rama `feat/chg-054-pedd-init`,
con pnpm y la CLI en TypeScript sin mergear todavía), porque `pedd init` aún no existe.

## Correrlo

```bash
pnpm install
pnpm supabase:start                 # Supabase local en Docker, puertos 554xx (ADR-06)
pnpm supabase:functions             # en otra terminal: las Edge Functions con el motor (ADR-07)
pnpm --filter @escoba15/app dev     # la app en http://localhost:5173
```

Sin Supabase, se juega todo menos la cuenta, el ranking y el online. Los mails del link para entrar
no salen de la máquina: llegan a Mailpit, en http://127.0.0.1:55424. En Fedora, el script que copia el
motor reetiqueta `supabase/functions` para SELinux; se deshace con `restorecon -R supabase/functions`.

## Checks

```bash
pnpm check                          # links, tamaños, workspace y tests.lock
pnpm lint && pnpm check-types
pnpm --filter @escoba15/game test   # el motor, con cobertura
pnpm --filter @escoba15/game mutation
pnpm --filter @escoba15/app test    # Playwright; con un Vite andando: E2E_URL=http://localhost:5173
```
