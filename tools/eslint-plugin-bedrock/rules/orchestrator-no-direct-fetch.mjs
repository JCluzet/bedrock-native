// tools/eslint-plugin-bedrock/rules/orchestrator-no-direct-fetch.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/components.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isOrchestratorFile(filename) {
  return /\/orchestrators\/.*\.tsx$/.test(normalizeFilename(filename));
}

export const orchestratorNoDirectFetch = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Orchestrators cannot call fetch() directly',
    },
    messages: {
      directFetch:
        'Orchestrator cannot call fetch() directly. Use a hook or service instead. Rule: ' +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    if (!isOrchestratorFile(context.filename)) return {};

    return {
      CallExpression(node) {
        if (node.callee.type === 'Identifier' && node.callee.name === 'fetch') {
          context.report({ node, messageId: 'directFetch' });
        }
      },
    };
  },
};
