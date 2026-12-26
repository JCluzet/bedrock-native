/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-upstream-providers',
      severity: 'error',
      from: { path: '^src/(features|shared)/', pathNot: '\\.test\\.tsx?$' },
      to: { path: '^src/providers/' },
    },
    {
      name: 'no-provider-to-feature',
      severity: 'error',
      from: { path: '^src/providers/' },
      to: { path: '^src/features/' },
    },

    {
      name: 'no-cross-feature-imports',
      comment: 'Features cannot import from other features',
      severity: 'error',
      from: { path: '^src/features/([^/]+)/' },
      to: { path: '^src/features/([^/]+)/', pathNot: '^src/features/$1/' },
    },
    {
      name: 'no-feature-to-app',
      comment: 'src/ cannot import from app/',
      severity: 'error',
      from: { path: '^src/' },
      to: { path: '^app/' },
    },
    {
      name: 'no-shared-to-features',
      comment: 'shared/ cannot import from features/',
      severity: 'error',
      from: { path: '^src/shared/' },
      to: { path: '^src/features/' },
    },
    {
      name: 'no-circular',
      comment: 'No circular dependencies allowed',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
    reporterOptions: {
      text: { highlightFocused: true },
    },
  },
};
