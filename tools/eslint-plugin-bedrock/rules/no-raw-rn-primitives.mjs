// tools/eslint-plugin-bedrock/rules/no-raw-rn-primitives.mjs
const RULE_DOC = '.agents/rules/ui-components.md';

const BANNED_RN_IMPORTS = new Map([
  ['SafeAreaView', 'Use Screen from the UI kit with react-native-safe-area-context'],
  ['Text', 'Use the shared Text component'],
  ['Button', 'Use the shared Button component'],
  ['TouchableHighlight', 'Use the shared Button component'],
  ['TouchableWithoutFeedback', 'Use the shared Button component'],
  ['TouchableOpacity', 'Use Button from @/src/shared/components/ui/Button'],
  ['Pressable', 'Use Button from @/src/shared/components/ui/Button'],
  ['TextInput', 'Use Input from @/src/shared/components/ui/Input'],
  ['Switch', 'Create a shared, accessible Switch primitive first'],
  ['Modal', 'Use an Expo Router modal screen'],
]);

const BANNED_IMAGE_IMPORT = 'Image';

export const noRawRnPrimitives = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Ban raw interactive RN primitives — use design system components',
    },
    messages: {
      bannedPrimitive:
        "Do not import '{{name}}' from react-native. {{replacement}}. Rule: " + RULE_DOC,
      bannedImage:
        "Do not import 'Image' from react-native. Use Image from 'expo-image' instead. Rule: " +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (context.filename.replaceAll('\\', '/').includes('/src/shared/components/ui/')) return {};
    return {
      ImportDeclaration(node) {
        const source = node.source.value;

        if (source === 'react-native') {
          for (const specifier of node.specifiers) {
            if (specifier.type !== 'ImportSpecifier') continue;
            const name = specifier.imported.name;

            if (BANNED_RN_IMPORTS.has(name)) {
              context.report({
                node: specifier,
                messageId: 'bannedPrimitive',
                data: { name, replacement: BANNED_RN_IMPORTS.get(name) },
              });
            }

            if (name === BANNED_IMAGE_IMPORT) {
              context.report({
                node: specifier,
                messageId: 'bannedImage',
              });
            }
          }
        }
      },
    };
  },
};
