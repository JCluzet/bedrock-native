// tools/eslint-plugin-bedrock/rules/no-stylesheet-create.mjs
const RULE_DOC = '.agents/rules/ui-components.md';

export const noStylesheetCreate = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Ban StyleSheet.create() — use Uniwind className instead',
    },
    messages: {
      stylesheet:
        'Do not use StyleSheet.create(). Use Uniwind className for all styling. Rule: ' + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        if (
          node.callee.type === 'MemberExpression' &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'StyleSheet' &&
          node.callee.property.type === 'Identifier' &&
          node.callee.property.name === 'create'
        ) {
          context.report({ node, messageId: 'stylesheet' });
        }
      },
    };
  },
};
