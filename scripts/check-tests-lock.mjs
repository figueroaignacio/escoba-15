// Los tests son parte del contrato (plan): tests.lock guarda la ruta y el hash de cada uno, y este
// chequeo falla si alguno cambió, se borró o apareció sin estar en el lock.
//
//   node scripts/check-tests-lock.mjs          compara
//   node scripts/check-tests-lock.mjs --write  reescribe el lock (solo plan)
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { ROOT, green, red } from './lib.mjs';

const DIRS = ['packages/game/test', 'apps/app/e2e'];
const TEST = /\.(test|spec)\.ts$|(fixtures|helpers|server)\.ts$/;
const files = [];
const walk = (dir) => { for (const n of readdirSync(dir)) { const f = join(dir, n); statSync(f).isDirectory() ? walk(f) : TEST.test(n) && files.push(f); } };
for (const d of DIRS) if (existsSync(join(ROOT, d))) walk(join(ROOT, d));

const now = Object.fromEntries(files.map((f) => [relative(ROOT, f).split(sep).join('/'), createHash('sha256').update(readFileSync(f)).digest('hex')]).sort());
const lockFile = join(ROOT, 'tests.lock');

if (process.argv.includes('--write')) {
  writeFileSync(lockFile, Object.entries(now).map(([p, h]) => `${h}  ${p}`).join('\n') + '\n');
  console.log(green(`✓ tests.lock: ${Object.keys(now).length} tests`));
  process.exit(0);
}
const locked = existsSync(lockFile) ? Object.fromEntries(readFileSync(lockFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split(/\s+/).reverse())) : {};
const problems = [
  ...Object.keys(locked).filter((p) => !now[p]).map((p) => `${p}: está en tests.lock y no existe`),
  ...Object.keys(now).filter((p) => !locked[p]).map((p) => `${p}: no está en tests.lock`),
  ...Object.keys(now).filter((p) => locked[p] && locked[p] !== now[p]).map((p) => `${p}: cambió desde el plan`),
];
if (problems.length) {
  console.log(red(`✗ Los tests no coinciden con tests.lock:\n${problems.map((p) => `  ${p}`).join('\n')}`));
  process.exit(1);
}
console.log(green(`✓ Los ${Object.keys(now).length} tests coinciden con tests.lock.`));
