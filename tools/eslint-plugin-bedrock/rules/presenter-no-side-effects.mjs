// tools/eslint-plugin-bedrock/rules/presenter-no-side-effects.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/components.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isPresenterFile(filename) {
  return /\/presenters\/.*\.tsx$/.test(normalizeFilename(filename));
}

export const presenterNoSideEffects = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Presenters cannot perform side effects',
    },
    messages: {
      sideEffect:
        "Presenter cannot use '{{call}}'. Move side effects to the orchestrator. Rule: " + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (!isPresenterFile(context.filename)) return {};

    return {
      CallExpression(node) {
        const { callee } = node;

        // Direct fetch()
        if (callee.type === 'Identifier' && callee.name === 'fetch') {
          context.report({ node, messageId: 'sideEffect', data: { call: 'fetch()' } });
          return;
        }

        // Member expression calls: AsyncStorage.*, Alert.alert, Linking.openURL
        if (callee.type === 'MemberExpression' && callee.object.type === 'Identifier') {
          const obj = callee.object.name;
          const prop = callee.property.type === 'Identifier' ? callee.property.name : null;

          if (obj === 'AsyncStorage') {
            context.report({
              node,
              messageId: 'sideEffect',
              data: { call: `AsyncStorage.${prop}()` },
            });
          }
          if (obj === 'Alert' && prop === 'alert') {
            context.report({ node, messageId: 'sideEffect', data: { call: 'Alert.alert()' } });
          }
          if (obj === 'Linking' && prop === 'openURL') {
            context.report({ node, messageId: 'sideEffect', data: { call: 'Linking.openURL()' } });
          }
        }
      },
    };
  },
};
