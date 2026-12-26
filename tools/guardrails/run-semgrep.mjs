import { spawnSync } from 'node:child_process';
const args = [
  'scan',
  '--config',
  'tools/semgrep',
  '--error',
  '--metrics=off',
  '--disable-version-check',
  'app',
  'src',
];
let result = spawnSync('semgrep', args, { stdio: 'inherit' });
if (result.error?.code === 'ENOENT') {
  result = spawnSync('uvx', ['--from', 'semgrep==1.190.0', 'semgrep', ...args], {
    stdio: 'inherit',
  });
}
if (result.error)
  console.error('Install Semgrep or uv, then rerun pnpm check:semgrep.', result.error.message);
process.exitCode = result.status ?? 1;
