import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let failed = 0;
for (const dir of ['server', 'shared', 'public/js', 'tests', 'scripts']) {
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!file.endsWith('.js')) continue;
    if (spawnSync(process.execPath, ['--check', `${dir}/${file}`], { stdio: 'inherit' }).status) failed += 1;
  }
}
if (failed) process.exit(1);
console.log('Syntax OK');
