// tools/eslint-plugin-bedrock/rules/presenter-no-smart-imports.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/components.md';

const FORBIDDEN_IMPORT_PATTERNS = [
  {
    pattern: /^@react-native-async-storage|^expo-secure-store|^react-native-reanimated/,
    message: 'native effects',
  },
  { pattern: /^expo-router\b/, message: 'expo-router (navigation)' },
  { pattern: /^@tanstack\/react-query/, message: '@tanstack/react-query' },
  { pattern: /^zustand/, message: 'zustand' },
  { pattern: /\/stores\//, message: 'stores' },
  { pattern: /\/services\//, message: 'services' },
  { pattern: /\/orchestrators\//, message: 'orchestrators' },
  { pattern: /\/hooks\//, message: 'hooks' },
  { pattern: /\/providers\//, message: 'providers' },
];

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isPresenterFile(filename) {
  return /\/presenters\/.*\.tsx$/.test(normalizeFilename(filename));
}

export const presenterNoSmartImports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Presenters cannot import from smart modules',
    },
    messages: {
      smartImport:
        'Presenter cannot import from {{source}}. Presenters receive everything via props. Rule: ' +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (!isPresenterFile(context.filename)) return {};

    return {
      ImportDeclaration(node) {
        if (node.importKind === 'type') return;
        if (node.specifiers.every((s) => s.type === 'ImportSpecifier' && s.importKind === 'type'))
          return;

        const importPath = node.source.value;
        for (const { pattern, message } of FORBIDDEN_IMPORT_PATTERNS) {
          if (pattern.test(importPath)) {
            context.report({
              node: node.source,
              messageId: 'smartImport',
              data: { source: message },
            });
            return;
          }
        }
      },
    };
  },
};
