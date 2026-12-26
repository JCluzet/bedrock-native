// tools/eslint-plugin-bedrock/rules/no-barrel-imports.mjs
const RULE_DOC = '.agents/rules/structure.md';

export const noBarrelImports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow barrel imports (importing from index.ts files)',
    },
    messages: {
      barrel:
        "Barrel import detected. Import from the specific file instead of '{{path}}'. Rule: " +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    return {
      ImportDeclaration(node) {
        const importPath = node.source.value;
        // Skip external packages
        if (!importPath.startsWith('@/') && !importPath.startsWith('.')) return;

        if (
          importPath.endsWith('/index') ||
          importPath.endsWith('/index.ts') ||
          importPath.endsWith('/index.tsx')
        ) {
          context.report({
            node: node.source,
            messageId: 'barrel',
            data: { path: importPath },
          });
        }
      },
    };
  },
};
