// tools/eslint-plugin-bedrock/rules/screen-imports-orchestrator-only.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/components.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

export const screenImportsOrchestratorOnly = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Screen files in app/ can only import orchestrators and types',
    },
    messages: {
      directImport:
        'Screens should only import orchestrators. Move logic to an orchestrator. Rule: ' +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    const filename = normalizeFilename(context.filename);
    // Only apply to app/ screen files (not _layout.tsx)
    if (
      !path.relative(context.cwd, context.filename).replaceAll('\\', '/').startsWith('app/') ||
      !filename.endsWith('.tsx')
    )
      return {};
    if (filename.endsWith('_layout.tsx') || filename.endsWith('+not-found.tsx')) return {};

    return {
      ImportDeclaration(node) {
        const importPath = node.source.value;
        if (node.importKind === 'type') return;
        const isAllowed =
          importPath.startsWith('@/src/features/') &&
          importPath.includes('/components/orchestrators/');
        if (!isAllowed) {
          context.report({
            node: node.source,
            messageId: 'directImport',
          });
        }
      },
    };
  },
};
