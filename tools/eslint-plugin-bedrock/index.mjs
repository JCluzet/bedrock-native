import { portableRules } from './portable.mjs';
import { accessibleControls } from './rules/accessible-controls.mjs';
// tools/eslint-plugin-bedrock/index.mjs
import { noCrossFeatureImports } from './rules/no-cross-feature-imports.mjs';
import { noFeatureImportsFromApp } from './rules/no-feature-imports-from-app.mjs';
import { noUnclassifiedComponentRole } from './rules/no-unclassified-component-role.mjs';
import { noSupportFilesInRoleFolders } from './rules/no-support-files-in-role-folders.mjs';
import { noBarrelImports } from './rules/no-barrel-imports.mjs';
import { screenImportsOrchestratorOnly } from './rules/screen-imports-orchestrator-only.mjs';
import { presenterNoSmartHooks } from './rules/presenter-no-smart-hooks.mjs';
import { presenterNoSmartImports } from './rules/presenter-no-smart-imports.mjs';
import { presenterNoSideEffects } from './rules/presenter-no-side-effects.mjs';
import { hookNoJsx } from './rules/hook-no-jsx.mjs';
import { orchestratorNoDirectFetch } from './rules/orchestrator-no-direct-fetch.mjs';
import { noRawRnPrimitives } from './rules/no-raw-rn-primitives.mjs';
import { noRawTailwindColors } from './rules/no-raw-tailwind-colors.mjs';
import { noStylesheetCreate } from './rules/no-stylesheet-create.mjs';
import { noInlineStyles } from './rules/no-inline-styles.mjs';

export const plugin = {
  meta: {
    name: 'eslint-plugin-bedrock',
    version: '1.0.0',
  },
  rules: {
    ...portableRules,
    'accessible-controls': accessibleControls,
    'no-cross-feature-imports': noCrossFeatureImports,
    'no-feature-imports-from-app': noFeatureImportsFromApp,
    'no-unclassified-component-role': noUnclassifiedComponentRole,
    'no-support-files-in-role-folders': noSupportFilesInRoleFolders,
    'no-barrel-imports': noBarrelImports,
    'screen-imports-orchestrator-only': screenImportsOrchestratorOnly,
    'presenter-no-smart-hooks': presenterNoSmartHooks,
    'presenter-no-smart-imports': presenterNoSmartImports,
    'presenter-no-side-effects': presenterNoSideEffects,
    'hook-no-jsx': hookNoJsx,
    'orchestrator-no-direct-fetch': orchestratorNoDirectFetch,
    'no-raw-rn-primitives': noRawRnPrimitives,
    'no-raw-tailwind-colors': noRawTailwindColors,
    'no-stylesheet-create': noStylesheetCreate,
    'no-inline-styles': noInlineStyles,
  },
};
