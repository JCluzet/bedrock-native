// tools/eslint-plugin-bedrock/rules/hook-no-jsx.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/hooks.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isHookFile(filename) {
  const normalized = normalizeFilename(filename);
  return /\/hooks\/.*\.tsx?$/.test(normalized) || /\/use[A-Z][^/]*\.tsx?$/.test(normalized);
}

export const hookNoJsx = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Hook files must not return JSX',
    },
    messages: {
      jsxInHook: 'Hooks must return data and handlers only, never JSX. Rule: ' + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (!isHookFile(context.filename)) return {};

    return {
      JSXElement(node) {
        context.report({ node, messageId: 'jsxInHook' });
      },
      JSXFragment(node) {
        context.report({ node, messageId: 'jsxInHook' });
      },
    };
  },
};
