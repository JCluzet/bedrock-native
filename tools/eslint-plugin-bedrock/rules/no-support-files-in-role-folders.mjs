// tools/eslint-plugin-bedrock/rules/no-support-files-in-role-folders.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/structure.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

export const noSupportFilesInRoleFolders = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Role folders (orchestrators/, presenters/) must only contain .tsx React components',
    },
    messages: {
      supportFile:
        "'{{file}}' is a .ts helper file in a role folder. Move it to hooks/, lib/, or utils/. Rule: " +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    const filename = normalizeFilename(context.filename);
    if (!filename.endsWith('.ts') || filename.endsWith('.d.ts')) return {};

    if (/\/(?:orchestrators|presenters)\//.test(filename)) {
      context.report({
        loc: { line: 1, column: 0 },
        messageId: 'supportFile',
        data: { file: path.basename(filename) },
      });
    }

    return {};
  },
};
