import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { readFileSync } from 'node:fs';

const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
const jobs = [
  'typecheck',
  'lint',
  'format:check',
  'test:coverage',
  'test:rules',
  ...Object.keys(scripts).filter((name) => name.startsWith('check:')),
];
const count = jobs.length;
const failed = [];
async function worker() {
  while (jobs.length) {
    const job = jobs.shift();
    const success = await new Promise((resolve) => {
      const child = spawn(process.execPath, [process.env.npm_execpath, 'run', job], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let output = '';
      for (const stream of [child.stdout, child.stderr])
        stream.on('data', (data) => {
          output += data;
        });
      child.on('error', (error) => {
        console.error(error);
        resolve(false);
      });
      child.on('close', (code) => {
        if (code !== 0) console.error(output);
        resolve(code === 0);
      });
    });
    console.log(job, success ? 'OK' : 'FAILED');
    if (!success) failed.push(job);
  }
}
await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker));
console.log(count - failed.length + '/' + count + ' checks passed');
if (failed.length) {
  console.error('Fix and rerun: ' + failed.join(', '));
  process.exitCode = 1;
}
