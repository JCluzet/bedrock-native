import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';

// A local, deliberately conservative tripwire. Never print a matched value.
const patterns = [
  /(?:sk[-_](?:live_|test_|proj-)?|github_pat_|gh[pousr]_|AKIA)[a-zA-Z0-9_-]{16,}/,
  /(?:password|api[-_]?key|secret|token)["']?\s*[:=]\s*["'][^"'$\s]{8,}["']/i,
  /-----BEGIN (?:\w+ )?PRIVATE KEY-----/,
  /\bEXPO_PUBLIC_\w*(?:SECRET|PASSWORD|PRIVATE_KEY|ACCESS_TOKEN|SERVICE_ROLE)\w*\b/i,
];
const files = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  { encoding: 'utf8' }
).split('\0');
for (const file of new Set(files)) {
  if (!file || !lstatSync(file, { throwIfNoEntry: false })?.isFile()) continue;
  if (/(^|\/)(\.env($|\.(?!example$))|.*\.(pem|jks|p8|p12|key|keystore)$)/i.test(file)) {
    console.error('Remove private file: ' + file);
    process.exitCode = 1;
    continue;
  }
  if (!/\.(?:[cm]?[jt]sx?|ya?ml|json|md|css|example)$/.test(file) || file === 'pnpm-lock.yaml')
    continue;
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (patterns.some((pattern) => pattern.test(line))) {
        console.error(file + ':' + (i + 1) + ' possible secret. See .agents/rules/services.md');
        process.exitCode = 1;
      }
    });
}
