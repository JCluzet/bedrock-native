// tools/eslint-plugin-bedrock/rules/no-cross-feature-imports.mjs
import path from 'node:path';

const RULE_DOC = '.agents/rules/architecture.md';

function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function getFeatureName(filename) {
  const match = normalizeFilename(filename).match(/\/features\/([^/]+)\//);
  return match?.[1] ?? null;
}

export const noCrossFeatureImports = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow imports between different features',
    },
    messages: {
      crossFeature:
        "Feature '{{from}}' cannot import from feature '{{to}}'. Extract shared code to src/shared/. Rule: " +
        RULE_DOC,
    },
    schema: [],
  },
  create(context) {
    const filename = normalizeFilename(context.filename);
    const currentFeature = getFeatureName(filename);
    if (!currentFeature) return {};

    return {
      ImportDeclaration(node) {
        const importPath = node.source.value;
        const resolvedMatch = importPath.match(/(?:@\/src\/|\.\.?\/).*features\/([^/]+)\//);
        if (!resolvedMatch) return;

        const targetFeature = resolvedMatch[1];
        if (targetFeature !== currentFeature) {
          context.report({
            node: node.source,
            messageId: 'crossFeature',
            data: { from: currentFeature, to: targetFeature },
          });
        }
      },
    };
  },
};
