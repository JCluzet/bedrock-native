// tools/eslint-plugin-bedrock/rules/no-feature-imports-from-app.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/architecture.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

export const noFeatureImportsFromApp = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow features/ and shared/ from importing from app/',
    },
    messages: {
      featureImportsApp:
        'src/ cannot import from app/. Dependency flow: app → features → shared. Rule: ' + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    const filename = normalizeFilename(context.filename);
    if (!filename.includes('/src/')) return {};

    return {
      ImportDeclaration(node) {
        const importPath = node.source.value;
        if (importPath.startsWith('@/app/') || /^\.\.?\/.*\/app\//.test(importPath)) {
          context.report({
            node: node.source,
            messageId: 'featureImportsApp',
          });
        }
      },
    };
  },
};
