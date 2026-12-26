// tools/eslint-plugin-bedrock/rules/presenter-no-smart-hooks.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/components.md';

const FORBIDDEN_HOOKS = new Set([
  'useState',
  'useReducer',
  'useEffect',
  'useLayoutEffect',
  'useInsertionEffect',
  'useTransition',
  'useDeferredValue',
]);

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isPresenterFile(filename) {
  return /\/presenters\/.*\.tsx$/.test(normalizeFilename(filename));
}

export const presenterNoSmartHooks = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Presenters cannot use stateful or side-effect React hooks',
    },
    messages: {
      smartHook:
        "Presenter cannot use '{{hook}}'. Presenters are pure: props → JSX only. Rule: " + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (!isPresenterFile(context.filename)) return {};

    return {
      CallExpression(node) {
        const name =
          node.callee.type === 'MemberExpression' ? node.callee.property.name : node.callee.name;
        if (
          FORBIDDEN_HOOKS.has(name) ||
          (/^use[A-Z]/.test(name) && !['useMemo', 'useCallback', 'useId'].includes(name))
        ) {
          context.report({
            node,
            messageId: 'smartHook',
            data: { hook: name },
          });
        }
      },
    };
  },
};
