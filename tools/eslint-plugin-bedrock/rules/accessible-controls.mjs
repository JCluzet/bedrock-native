const controls = new Set([
  'Pressable',
  'TextInput',
  'Switch',
  'TouchableHighlight',
  'TouchableOpacity',
  'TouchableWithoutFeedback',
]);

export const accessibleControls = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missing: 'Give {{control}} an explicit {{prop}}. See .agents/rules/ui-components.md',
    },
  },
  create(context) {
    const native = new Map();
    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'react-native') return;
        for (const spec of node.specifiers) {
          if (spec.type === 'ImportSpecifier' && controls.has(spec.imported.name))
            native.set(spec.local.name, spec.imported.name);
        }
      },
      JSXOpeningElement(node) {
        const control = native.get(node.name.name);
        if (!control) return;
        const attrs = new Set(
          node.attributes
            .filter(
              (attr) =>
                attr.type === 'JSXAttribute' &&
                attr.value &&
                !(attr.value.type === 'Literal' && !String(attr.value.value).trim())
            )
            .map((attr) => attr.name.name)
        );
        const missing = (prop) =>
          context.report({ node, messageId: 'missing', data: { control, prop } });
        if (
          !attrs.has('accessibilityLabel') &&
          !attrs.has('aria-label') &&
          !attrs.has('aria-labelledby') &&
          !attrs.has('accessibilityLabelledBy')
        )
          missing('accessible name');
        if (
          control !== 'TextInput' &&
          control !== 'Switch' &&
          !attrs.has('accessibilityRole') &&
          !attrs.has('role')
        )
          missing('role');
      },
    };
  },
};
