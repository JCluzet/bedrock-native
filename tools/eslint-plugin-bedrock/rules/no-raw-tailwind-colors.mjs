// tools/eslint-plugin-bedrock/rules/no-raw-tailwind-colors.mjs
const RULE_DOC = '.agents/rules/ui-components.md';

const RAW_COLOR_PATTERN =
  /(?:^|\s|:)(?:bg|text|border|ring|fill|stroke|shadow|outline|accent|caret|decoration)-(?:\[(?:#|rgb|hsl|oklch)[^\]]+\]|white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d{2,3})?(?:\/\d+)?(?:\s|$)/;

export const noRawTailwindColors = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Ban raw Tailwind color utilities — use semantic design tokens',
    },
    messages: {
      rawColor:
        'Raw Tailwind color detected in className. Use semantic tokens (bg-primary, text-foreground, etc.). Rule: ' +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    return {
      Literal(node) {
        if (typeof node.value === 'string' && RAW_COLOR_PATTERN.test(node.value))
          context.report({ node, messageId: 'rawColor' });
      },
      TemplateElement(node) {
        if (RAW_COLOR_PATTERN.test(node.value.raw)) context.report({ node, messageId: 'rawColor' });
      },
    };
  },
};
