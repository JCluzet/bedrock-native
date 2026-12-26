// tools/eslint-plugin-bedrock/rules/no-unclassified-component-role.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/structure.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

export const noUnclassifiedComponentRole = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'All .tsx in feature component containers must live in orchestrators/ or presenters/',
    },
    messages: {
      unclassified:
        "Component '{{file}}' must be placed in orchestrators/ or presenters/. Rule: " + RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    const filename = normalizeFilename(context.filename);
    if (!filename.endsWith('.tsx')) return {};

    if (!filename.includes('/src/features/')) return {};
    if (
      !/\/src\/features\/[^/]+\/[^/]+\/components\/(orchestrators|presenters)\/[^/]+\.tsx$/.test(
        filename
      )
    ) {
      context.report({
        loc: { line: 1, column: 0 },
        messageId: 'unclassified',
        data: { file: path.basename(filename) },
      });
    }

    return {};
  },
};
