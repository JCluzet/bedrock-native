// tools/eslint-plugin-bedrock/rules/no-inline-styles.mjs
const RULE_DOC = '.agents/rules/ui-components.md';

export const noInlineStyles = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Ban inline style={{}} — use Uniwind className instead',
    },
    messages: {
      inlineStyle:
        'Do not use inline style={{}}. Use Uniwind className for all styling. Rule: ' + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.name !== 'style') return;
        if (
          node.value &&
          node.value.type === 'JSXExpressionContainer' &&
          node.value.expression.type === 'ObjectExpression'
        ) {
          context.report({ node, messageId: 'inlineStyle' });
        }
      },
    };
  },
};
