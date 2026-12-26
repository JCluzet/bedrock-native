import { readFileSync, readdirSync } from 'node:fs';
const doc = readFileSync('.agents/rules/ui-components.md', 'utf8');
const inventory = new Set(
  Array.from(doc.matchAll(/^\|\s*[\x60]([A-Z]\w+)[\x60]\s*\|/gm), (match) => match[1])
);
const components = new Set(
  readdirSync('src/shared/components/ui')
    .filter((name) => /^[A-Z]\w+\.tsx$/.test(name))
    .map((name) => name.slice(0, -4))
);
const diff = components.symmetricDifference(inventory);
if (diff.size) {
  console.error('Update .agents/rules/ui-components.md for: ' + [...diff].join(', '));
  process.exitCode = 1;
}
