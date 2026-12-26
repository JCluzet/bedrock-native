import type { KnipConfig } from 'knip';

export default {
  ignoreBinaries: ['semgrep', 'uvx'],
  entry: [
    'app/**/*.tsx',
    'src/**/*.test.{ts,tsx}',
    'tools/**/*.test.mjs',
    'tools/guardrails/*.mjs',
  ],
  project: ['global.css', 'app/**/*.{ts,tsx}', 'src/**/*.{ts,tsx}', 'tools/**/*.{js,mjs}'],
} satisfies KnipConfig;
