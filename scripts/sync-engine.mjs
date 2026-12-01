// Copia packages/game/src a supabase/functions/_shared/game para que las Edge Functions corran el
// mismo motor (ADR-07). La copia no se commitea; con --check, falla si está vieja.
//
//   node scripts/sync-engine.mjs           copia
//   node scripts/sync-engine.mjs --check   compara
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, green, red } from './lib.mjs';

const from = join(ROOT, 'packages/game/src');
const to = join(ROOT, 'supabase/functions/_shared/game');
if (process.argv.includes('--check')) {
  const stale = readdirSync(from).filter((f) => !existsSync(join(to, f)) || readFileSync(join(from, f), 'utf8') !== readFileSync(join(to, f), 'utf8'));
  if (stale.length) {
    console.log(red(`✗ La copia del motor en supabase/functions está vieja: ${stale.join(', ')}. Corré node scripts/sync-engine.mjs`));
    process.exit(1);
  }
  console.log(green('✓ Las funciones usan el motor de packages/game.'));
} else {
  // Copia encima y después saca lo que sobra: el runtime que sirve las funciones nunca ve la carpeta vacía.
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  for (const f of readdirSync(to)) if (!existsSync(join(from, f))) rmSync(join(to, f), { force: true });
  // Con SELinux activo (Fedora), los contenedores solo leen archivos con la etiqueta container_file_t.
  try {
    if (execFileSync('getenforce', { encoding: 'utf8' }).trim() === 'Enforcing') execFileSync('chcon', ['-Rt', 'container_file_t', join(ROOT, 'supabase/functions')]);
  } catch {
    /* sin SELinux */
  }
  console.log(green(`✓ Motor copiado a supabase/functions/_shared/game (${readdirSync(to).length} archivos).`));
}
