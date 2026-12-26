import { readdirSync } from 'node:fs';
for (const root of ['src', 'app']) {
  for (const file of readdirSync(root, { recursive: true })) {
    if (
      /\.[cm]?jsx?$/.test(file) ||
      (root === 'src' && /(^|[\\/])index\.[cm]?tsx?$/.test(file)) ||
      (root === 'app' && /\.(test|spec)\./.test(file))
    ) {
      console.error(
        root +
          '/' +
          file +
          ' — author TypeScript, avoid barrels, keep tests outside routes. See .agents/rules/structure.md'
      );
      process.exitCode = 1;
    }
  }
}
