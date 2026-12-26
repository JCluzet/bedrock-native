// Adapted from JCluzet/bedrock (MIT).
import path from 'node:path';
const COMPONENTS_RULE_PATH = '.agents/rules/components.md';
const STRUCTURE_RULE_PATH = '.agents/rules/structure.md';
const THEME_RULE_PATH = '.agents/rules/theme.md';
const STATE_RULE_PATH = '.agents/rules/state.md';
function normalizeFilename(filename) {
  return filename.split(path.sep).join('/');
}

function isPresenterFile(filename) {
  return (
    /\/features\/[^/]+\/(?:.+\/)?components\/presenters\/.*\.tsx$/.test(filename) ||
    /\/shared\/components\/.+\/presenters\/.*\.tsx$/.test(filename)
  );
}

function isOrchestratorFile(filename) {
  return (
    /\/features\/[^/]+\/(?:.+\/)?components\/orchestrators\/.*\.tsx$/.test(filename) ||
    /\/shared\/components\/.+\/orchestrators\/.*\.tsx$/.test(filename)
  );
}

function isFeatureRootSupportFile(filename) {
  if (!/\/features\/[^/]+\/[^/]+\.[cm]?[jt]sx?$/.test(filename)) {
    return false;
  }

  if (/\.(test|spec)\.[cm]?[jt]sx?$/.test(filename)) {
    return false;
  }

  const basename = path.posix.basename(filename);
  return !['schemas.ts', 'types.ts'].includes(basename);
}

const noFeatureRootSupportFiles = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Keep feature helpers in explicit folders instead of feature roots.',
    },
    schema: [],
    messages: {
      support: `Feature-root support files should be explicit public contracts (\`schemas.ts\`, \`types.ts\`) or live in \`lib/\`, \`hooks/\`, \`providers/\`, \`gates/\`, or a subject folder. Rule: ${STRUCTURE_RULE_PATH}`,
    },
  },
  create(context) {
    const normalizedFilename = normalizeFilename(context.filename);
    if (!isFeatureRootSupportFile(normalizedFilename)) {
      return {};
    }

    return {
      Program(node) {
        context.report({
          node,
          messageId: 'support',
        });
      },
    };
  },
};

const FORBIDDEN_PRESENTER_METHOD_CALLS = new Set([
  'toLocaleDateString',
  'toLocaleTimeString',
  'toLocaleString',
  'toFixed',
  'toPrecision',
  'toExponential',
  'format', // Intl.DateTimeFormat#format, etc.
  'formatRange',
  'formatToParts',
]);

// Array methods that represent transformation logic. We allow .map() because
// it's the canonical iteration primitive in JSX, but flag the others — those
// reshape upstream data and should run in a hook/orchestrator.
const FORBIDDEN_PRESENTER_JSX_ARRAY_METHODS = new Set([
  'filter',
  'reduce',
  'reduceRight',
  'sort',
  'flatMap',
]);

// Globally-available constructors / coercion helpers banned in presenters.
// Receiving a `string` and rendering it is the contract — coercion is upstream.
const FORBIDDEN_PRESENTER_FREE_FUNCTIONS = new Set(['Number', 'parseInt', 'parseFloat']);

// Built-in classes that are formatting machinery. Constructing them inside a
// presenter file is a strong signal that view-model logic is colocated where
// it should not be.
const FORBIDDEN_PRESENTER_NEW_EXPRESSIONS = new Set([
  'Date',
  // Intl namespace ctors are flagged via MemberExpression below.
]);

const FORBIDDEN_PRESENTER_INTL_CTORS = new Set([
  'DateTimeFormat',
  'NumberFormat',
  'RelativeTimeFormat',
  'ListFormat',
  'PluralRules',
  'Collator',
  'Segmenter',
]);

function findEnclosingJsx(node) {
  let cursor = node.parent;
  while (cursor) {
    if (cursor.type === 'JSXExpressionContainer') return cursor;
    if (
      cursor.type === 'FunctionDeclaration' ||
      cursor.type === 'FunctionExpression' ||
      cursor.type === 'ArrowFunctionExpression'
    ) {
      return null;
    }
    cursor = cursor.parent;
  }
  return null;
}

const presenterNoFormatting = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Presenters must contain no view-model logic — neither in the JSX nor in helpers above the component. Move date/number formatting and array reshaping to the orchestrator, a useFooViewModel hook, or the route's `lib/`.",
    },
    schema: [],
    messages: {
      methodCall: `Presenter file must not call \`{{name}}\`. Move date/number formatting upstream (orchestrator, useFooViewModel hook, or lib/). Rule: ${COMPONENTS_RULE_PATH}`,
      newExpression: `Presenter file must not construct \`new {{name}}(...)\`. Build the formatted value upstream and pass it as a prop. Rule: ${COMPONENTS_RULE_PATH}`,
      intlCtor: `Presenter file must not construct \`new Intl.{{name}}(...)\`. Format upstream and pass the string as a prop. Rule: ${COMPONENTS_RULE_PATH}`,
      arrayTransformInJsx: `Presenter JSX must not transform arrays with \`.{{name}}\`. Pass an already-shaped array via props. Rule: ${COMPONENTS_RULE_PATH}`,
      freeCall: `Presenter file must not call \`{{name}}(...)\` for value coercion. Coerce upstream and pass a fully-typed prop. Rule: ${COMPONENTS_RULE_PATH}`,
      nestedTernary: `Presenter JSX must not derive labels via nested ternaries. Compute the resolved string upstream and pass it as a prop. Rule: ${COMPONENTS_RULE_PATH}`,
    },
  },
  create(context) {
    const normalizedFilename = normalizeFilename(context.filename);
    if (!isPresenterFile(normalizedFilename)) {
      return {};
    }

    return {
      // ── Calls anywhere in the file ────────────────────────────────────────
      CallExpression(node) {
        // Member-call: x.method(...)
        if (
          node.callee.type === 'MemberExpression' &&
          !node.callee.computed &&
          node.callee.property.type === 'Identifier'
        ) {
          const methodName = node.callee.property.name;
          if (FORBIDDEN_PRESENTER_METHOD_CALLS.has(methodName)) {
            context.report({
              node,
              messageId: 'methodCall',
              data: { name: methodName },
            });
            return;
          }
          // Array reshaping is only flagged inside JSX — outside the JSX it's
          // typically just .map() iteration which we tolerate.
          if (FORBIDDEN_PRESENTER_JSX_ARRAY_METHODS.has(methodName) && findEnclosingJsx(node)) {
            context.report({
              node,
              messageId: 'arrayTransformInJsx',
              data: { name: methodName },
            });
          }
          return;
        }

        // Free-standing coercion: Number(x), parseInt(x), parseFloat(x).
        if (node.callee.type === 'Identifier') {
          if (FORBIDDEN_PRESENTER_FREE_FUNCTIONS.has(node.callee.name)) {
            context.report({
              node,
              messageId: 'freeCall',
              data: { name: node.callee.name },
            });
          }
        }
      },

      // ── new Date(...) anywhere in the file ────────────────────────────────
      NewExpression(node) {
        // new Date(...)
        if (
          node.callee.type === 'Identifier' &&
          FORBIDDEN_PRESENTER_NEW_EXPRESSIONS.has(node.callee.name)
        ) {
          context.report({
            node,
            messageId: 'newExpression',
            data: { name: node.callee.name },
          });
          return;
        }
        // new Intl.DateTimeFormat(...), new Intl.NumberFormat(...), ...
        if (
          node.callee.type === 'MemberExpression' &&
          !node.callee.computed &&
          node.callee.object.type === 'Identifier' &&
          node.callee.object.name === 'Intl' &&
          node.callee.property.type === 'Identifier' &&
          FORBIDDEN_PRESENTER_INTL_CTORS.has(node.callee.property.name)
        ) {
          context.report({
            node,
            messageId: 'intlCtor',
            data: { name: node.callee.property.name },
          });
        }
      },

      // ── Nested ternaries inside JSX: { a ? "x" : b ? "y" : "z" } ──────────
      ConditionalExpression(node) {
        if (!findEnclosingJsx(node)) return;
        if (node.parent?.type === 'ConditionalExpression') {
          // The outer ternary will report; skip to avoid duplicates.
          return;
        }
        const hasNested =
          node.consequent.type === 'ConditionalExpression' ||
          node.alternate.type === 'ConditionalExpression';
        if (!hasNested) return;
        context.report({
          node,
          messageId: 'nestedTernary',
        });
      },
    };
  },
};

const COLOR_LITERAL_JSX_ATTRIBUTES = new Set([
  'placeholderTextColor',
  'tintColor',
  'fill',
  'stroke',
  'color',
  'stopColor',
  'floodColor',
  'lightingColor',
]);

// Named CSS colors that are forbidden as literals (subset — covers the common drift cases).
const NAMED_CSS_COLORS = new Set([
  'white',
  'black',
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'purple',
  'pink',
  'gray',
  'grey',
  'cyan',
  'magenta',
  'lime',
  'indigo',
  'violet',
  'teal',
  'maroon',
  'navy',
  'olive',
  'silver',
  'gold',
  'beige',
  'tan',
]);

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FUNCTIONAL_COLOR_PATTERN = /^(?:rgba?|hsla?|oklch|oklab|color)\s*\(/;

function isLiteralColorValue(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (HEX_COLOR_PATTERN.test(trimmed)) return true;
  if (FUNCTIONAL_COLOR_PATTERN.test(trimmed)) return true;
  if (NAMED_CSS_COLORS.has(trimmed.toLowerCase())) return true;
  return false;
}

// Properties on a `style={{ ... }}` object that hold (or embed) colors.
// Including the shorthand background and gradient-bearing properties — e.g.
// `style={{ backgroundImage: "linear-gradient(..., #abc, ...)" }}` would
// otherwise sneak hex colors past the design-token system.
const STYLE_COLOR_PROPERTIES = new Set([
  'color',
  'background',
  'backgroundColor',
  'backgroundImage',
  'border',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
  'borderColor',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderImage',
  'borderImageSource',
  'outline',
  'outlineColor',
  'placeholderTextColor',
  'tintColor',
  'fill',
  'stroke',
  'caretColor',
  'textDecoration',
  'textDecorationColor',
  'boxShadow',
  'textShadow',
  'filter',
  'WebkitTextFillColor',
  'WebkitTextStrokeColor',
  'columnRuleColor',
  'scrollbarColor',
]);

function styleStringContainsLiteralColor(value) {
  if (typeof value !== 'string') return false;
  if (HEX_COLOR_PATTERN.test(value.trim())) return true;
  if (FUNCTIONAL_COLOR_PATTERN.test(value.trim())) return true;
  // Embedded inside a longer string (gradients, shorthand backgrounds…)
  if (/#[0-9a-fA-F]{3,8}\b/.test(value)) return true;
  if (/\b(?:rgba?|hsla?|oklch|oklab|color)\s*\(/.test(value)) return true;
  for (const named of NAMED_CSS_COLORS) {
    const re = new RegExp(`(?:^|[^\\w-])${named}(?:[^\\w-]|$)`, 'i');
    if (re.test(value)) return true;
  }
  return false;
}

const noRawColorLiterals = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow raw color literals in JSX attributes (fill, stroke, color) and inline style objects.',
    },
    schema: [],
    messages: {
      attribute: `Color literal in JSX attribute \`{{attr}}\`. Use a Tailwind token via className (e.g. \`fill-current\` + \`text-foreground\`) or pass a CSS variable like \`var(--color-foreground)\`. Rule: ${THEME_RULE_PATH}`,
      style: `Color literal in inline \`style.{{prop}}\`. Use a Tailwind token via className, or reference a CSS variable like \`var(--color-card)\`. Rule: ${THEME_RULE_PATH}`,
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.type !== 'JSXIdentifier') return;
        const attrName = node.name.name;
        if (!COLOR_LITERAL_JSX_ATTRIBUTES.has(attrName)) return;
        if (!node.value) return;

        let literal = null;
        if (node.value.type === 'Literal' && typeof node.value.value === 'string') {
          literal = node.value.value;
        } else if (
          node.value.type === 'JSXExpressionContainer' &&
          node.value.expression.type === 'Literal' &&
          typeof node.value.expression.value === 'string'
        ) {
          literal = node.value.expression.value;
        }
        if (literal === null) return;
        if (!isLiteralColorValue(literal)) return;
        // Allow theme-aware values: `currentColor`, `inherit`, `transparent`, `none`,
        // and `var(--…)`.
        const lowered = literal.trim().toLowerCase();
        if (
          lowered === 'currentcolor' ||
          lowered === 'inherit' ||
          lowered === 'transparent' ||
          lowered === 'none' ||
          lowered.startsWith('var(')
        ) {
          return;
        }

        context.report({
          node,
          messageId: 'attribute',
          data: { attr: attrName },
        });
      },
      Property(node) {
        // Walk style={{ ... }} object literals.
        if (node.parent?.type !== 'ObjectExpression') return;
        // Scope to JSXAttribute named "style".
        let cursor = node.parent.parent;
        // node.parent.parent is JSXExpressionContainer → its parent is JSXAttribute
        if (cursor?.type !== 'JSXExpressionContainer') return;
        cursor = cursor.parent;
        if (cursor?.type !== 'JSXAttribute') return;
        if (cursor.name?.name !== 'style') return;

        let key = null;
        if (node.key.type === 'Identifier') key = node.key.name;
        else if (node.key.type === 'Literal' && typeof node.key.value === 'string')
          key = node.key.value;
        if (!key || !STYLE_COLOR_PROPERTIES.has(key)) return;

        // Only check static string values; dynamic expressions are allowed.
        let value = null;
        if (node.value.type === 'Literal' && typeof node.value.value === 'string') {
          value = node.value.value;
        } else if (node.value.type === 'TemplateLiteral' && node.value.expressions.length === 0) {
          value = node.value.quasis.map((q) => q.value.cooked ?? '').join('');
        }
        if (value === null) return;
        if (!styleStringContainsLiteralColor(value)) return;
        const lowered = value.trim().toLowerCase();
        if (
          lowered === 'currentcolor' ||
          lowered === 'inherit' ||
          lowered === 'transparent' ||
          lowered === 'none' ||
          lowered.startsWith('var(')
        ) {
          return;
        }

        context.report({
          node,
          messageId: 'style',
          data: { prop: key },
        });
      },
    };
  },
};
const FORBIDDEN_BARE_INDEX_NAMES = new Set(['i', 'idx', 'index', 'n', 'k', '_i', '_idx', '_index']);

// Calls that yield a fresh value on every render — using one as a key makes
// React see a brand-new component every time and remount the entire subtree.
function isNonDeterministicCall(node) {
  if (node.type !== 'CallExpression') return false;
  const c = node.callee;
  // Math.random(), Date.now(), performance.now()
  if (
    c.type === 'MemberExpression' &&
    !c.computed &&
    c.object.type === 'Identifier' &&
    c.property.type === 'Identifier'
  ) {
    if (c.object.name === 'Math' && c.property.name === 'random') return true;
    if (c.object.name === 'Date' && c.property.name === 'now') return true;
    if (c.object.name === 'performance' && c.property.name === 'now') return true;
    if (c.object.name === 'crypto' && c.property.name === 'randomUUID') return true;
  }
  // Bare random()/randomUUID() (e.g. shadowed import) — best-effort.
  if (
    c.type === 'Identifier' &&
    (c.name === 'uuid' || c.name === 'uuidv4' || c.name === 'nanoid')
  ) {
    return true;
  }
  return false;
}

// Returns true if the expression is essentially the array index (or a wrapper
// around it: `String(i)`, `` `row-${i}` ``, `i + 1`, `i.toString()`).
function isIndexOnlyExpression(node) {
  if (!node) return false;

  // Bare identifier that matches a typical index name.
  if (node.type === 'Identifier' && FORBIDDEN_BARE_INDEX_NAMES.has(node.name)) {
    return true;
  }

  // Template literal whose ONLY interpolations are index identifiers.
  if (node.type === 'TemplateLiteral') {
    if (node.expressions.length === 0) return false;
    return node.expressions.every((expr) => isIndexOnlyExpression(expr));
  }

  // String wrappers: String(i), `${i}`.
  if (
    node.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 'String' &&
    node.arguments.length === 1
  ) {
    return isIndexOnlyExpression(node.arguments[0]);
  }

  // .toString() on an index.
  if (
    node.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    !node.callee.computed &&
    node.callee.property.type === 'Identifier' &&
    node.callee.property.name === 'toString'
  ) {
    return isIndexOnlyExpression(node.callee.object);
  }

  // Arithmetic where every operand is index-only: i + 1, i * 2.
  if (node.type === 'BinaryExpression') {
    return (
      isIndexOnlyExpression(node.left) &&
      (node.right.type === 'Literal' || isIndexOnlyExpression(node.right))
    );
  }

  return false;
}

const noUnstableKeys = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Disallow array-index-only or non-deterministic React keys. Use a stable identifier from the data (id, slug, etc.).',
    },
    schema: [],
    messages: {
      bareIndex:
        'Do not use the array index as a React `key`. When the list reorders, React mismatches state, focus, and animation. Use a stable identifier from the data (e.g. `key={item.id}`). See .agents/rules/components.md.',
      indexInTemplate:
        "Template literal `key` only embeds the array index. Prefixing the index doesn't fix reconciliation — use the underlying item's stable identifier (`key={item.id}` or similar).",
      nonDeterministic:
        '`key` must be deterministic. `Math.random()`, `Date.now()`, `crypto.randomUUID()`, etc. produce a fresh value every render and force React to remount the entire subtree. Use a stable identifier from the data.',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name?.type !== 'JSXIdentifier' || node.name.name !== 'key') return;
        if (!node.value) return;
        if (node.value.type !== 'JSXExpressionContainer') return;
        const expr = node.value.expression;

        // 1) Non-deterministic call.
        if (isNonDeterministicCall(expr)) {
          context.report({ node, messageId: 'nonDeterministic' });
          return;
        }

        // 2) Bare index identifier.
        if (expr.type === 'Identifier' && FORBIDDEN_BARE_INDEX_NAMES.has(expr.name)) {
          context.report({ node, messageId: 'bareIndex' });
          return;
        }

        // 3) Template literal that only embeds the index.
        if (expr.type === 'TemplateLiteral' && expr.expressions.length > 0) {
          const allIndex = expr.expressions.every((e) => isIndexOnlyExpression(e));
          if (allIndex) {
            context.report({ node, messageId: 'indexInTemplate' });
          }
          return;
        }

        // 4) Wrapper around the index: String(i), i.toString().
        if (isIndexOnlyExpression(expr) && expr.type !== 'Identifier') {
          context.report({ node, messageId: 'bareIndex' });
        }
      },
    };
  },
};
const formsMustUseZod = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "`useForm()` from react-hook-form must be configured with `resolver: zodResolver(...)` so the form's input schema is validated, and inferred types match the runtime guarantees.",
    },
    schema: [],
    messages: {
      missingZod: `\`useForm()\` must include \`resolver: zodResolver(...)\`. Define the schema with Zod and use \`z.infer<typeof schema>\` for the form values type. Rule: ${STATE_RULE_PATH}`,
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== 'useForm') return;
        // Without arguments, RHF defaults are used — no zod schema attached.
        if (node.arguments.length === 0) {
          context.report({ node, messageId: 'missingZod' });
          return;
        }
        const arg = node.arguments[0];
        if (!arg || arg.type !== 'ObjectExpression') {
          context.report({ node, messageId: 'missingZod' });
          return;
        }
        const resolverProp = arg.properties.find(
          (p) =>
            p.type === 'Property' &&
            !p.computed &&
            p.key.type === 'Identifier' &&
            p.key.name === 'resolver'
        );
        if (!resolverProp || resolverProp.type !== 'Property') {
          context.report({ node, messageId: 'missingZod' });
          return;
        }
        const resolverValue = resolverProp.value;
        // Accept zodResolver(schema), inferred zodResolver(...), or imported aliases.
        const isZodResolverCall =
          resolverValue.type === 'CallExpression' &&
          ((resolverValue.callee.type === 'Identifier' &&
            resolverValue.callee.name === 'zodResolver') ||
            (resolverValue.callee.type === 'MemberExpression' &&
              resolverValue.callee.property.type === 'Identifier' &&
              resolverValue.callee.property.name === 'zodResolver'));
        if (!isZodResolverCall) {
          context.report({ node, messageId: 'missingZod' });
        }
      },
    };
  },
};

// ─── Component-level discipline: 1 component per file, no large-file dumping ─

function jsxAppearsInBodyOf(node) {
  // Walks a function body looking for JSX. Returns true if found.
  let found = false;
  function walk(n) {
    if (found || !n || typeof n !== 'object') return;
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') {
      found = true;
      return;
    }
    for (const key of Object.keys(n)) {
      if (key === 'parent') continue;
      const value = n[key];
      if (Array.isArray(value)) {
        for (const child of value) walk(child);
      } else if (value && typeof value === 'object' && typeof value.type === 'string') {
        walk(value);
      }
    }
  }
  walk(node);
  return found;
}

const oneComponentPerFile = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Each presenter or orchestrator file must export exactly one React component (private tiny sub-components are tolerated when they do not match an exported PascalCase function returning JSX).',
    },
    schema: [],
    messages: {
      tooMany: `This file declares {{count}} React components ({{names}}). Each component should live in its own file. Split it. Rule: ${COMPONENTS_RULE_PATH}`,
    },
  },
  create(context) {
    const normalizedFilename = normalizeFilename(context.filename);
    if (!isPresenterFile(normalizedFilename) && !isOrchestratorFile(normalizedFilename)) {
      return {};
    }
    const components = [];

    function consider(name, node) {
      if (!name) return;
      if (!/^[A-Z]/.test(name)) return;
      if (jsxAppearsInBodyOf(node)) {
        components.push(name);
      }
    }

    return {
      'Program > ExportNamedDeclaration > FunctionDeclaration'(node) {
        consider(node.id?.name, node);
      },
      'Program > FunctionDeclaration'(node) {
        consider(node.id?.name, node);
      },
      'Program > ExportNamedDeclaration > VariableDeclaration > VariableDeclarator'(node) {
        if (
          node.init &&
          (node.init.type === 'ArrowFunctionExpression' || node.init.type === 'FunctionExpression')
        ) {
          consider(node.id.name, node.init);
        }
      },
      'Program > VariableDeclaration > VariableDeclarator'(node) {
        if (
          node.init &&
          (node.init.type === 'ArrowFunctionExpression' || node.init.type === 'FunctionExpression')
        ) {
          consider(node.id.name, node.init);
        }
      },
      'Program:exit'(node) {
        if (components.length > 1) {
          context.report({
            node,
            messageId: 'tooMany',
            data: {
              count: String(components.length),
              names: components.join(', '),
            },
          });
        }
      },
    };
  },
};

// ─── Orchestrator: must orchestrate (carry at least one smart signal) ───────

const ORCHESTRATOR_HOOK_NAME_PATTERN = /^use[A-Z]/;
const ORCHESTRATOR_TEST_FILE_PATTERN = /\.(test|spec|stories)\.tsx?$/;

// Import sources that on their own justify the orchestrator role. These cover
// the "smart" sub-tree (orchestrators wiring other orchestrators, providers,
// hooks, stores) plus libraries whose API surface is
// inherently hook-based (TanStack Query, expo-router).
const ORCHESTRATOR_SMART_IMPORT_PATTERNS = [
  /\/(orchestrators|providers|gates|hooks)\//,
  /\/_(hooks|actions)\//,
  /\/shared\/stores\//,
  /^@tanstack\/react-query(?:\/|$)/,
  /^expo-router$/,
];

function isOrchestratorSiblingImport(source) {
  // A `./Sibling` import (no further slashes) from inside an orchestrators/
  // file resolves to another orchestrator in the same folder — that wires
  // orchestration intent the same way a smart sub-tree import would.
  return typeof source === 'string' && source.startsWith('./') && !source.slice(2).includes('/');
}

function isOrchestratorSmartImport(source) {
  if (typeof source !== 'string') return false;
  if (isOrchestratorSiblingImport(source)) return true;
  return ORCHESTRATOR_SMART_IMPORT_PATTERNS.some((pattern) => pattern.test(source));
}

const orchestratorMustOrchestrate = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Orchestrator files must carry at least one smart signal (hook call, async data fetch, dynamic import, JSX provider, or import from a smart sub-tree). Pure JSX wrappers belong in presenters/.',
    },
    schema: [],
    messages: {
      pureJsx: `\`{{filename}}\` lives in an orchestrators/ folder but has no smart signal (no hook call, no async/await, no dynamic import, no JSX provider, no import from orchestrators/providers/gates/hooks/stores). A pure JSX wrapper is a presenter — move it to \`presenters/\` or wire orchestration logic. Rule: ${COMPONENTS_RULE_PATH}`,
    },
  },
  create(context) {
    const normalizedFilename = normalizeFilename(context.filename);
    if (!isOrchestratorFile(normalizedFilename)) {
      return {};
    }
    if (ORCHESTRATOR_TEST_FILE_PATTERN.test(normalizedFilename)) {
      return {};
    }

    let hasSmartSignal = false;

    function markSmart() {
      hasSmartSignal = true;
    }

    function inspectCallee(callee) {
      if (!callee) return;
      if (callee.type === 'Identifier') {
        if (ORCHESTRATOR_HOOK_NAME_PATTERN.test(callee.name) || callee.name === 'dynamic') {
          markSmart();
        }
        return;
      }
      if (
        callee.type === 'MemberExpression' &&
        !callee.computed &&
        callee.property.type === 'Identifier' &&
        ORCHESTRATOR_HOOK_NAME_PATTERN.test(callee.property.name)
      ) {
        markSmart();
      }
    }

    function inspectJsxName(node) {
      if (!node) return;
      if (node.type === 'JSXIdentifier' && /Provider$/.test(node.name)) {
        markSmart();
        return;
      }
      if (
        node.type === 'JSXMemberExpression' &&
        node.property.type === 'JSXIdentifier' &&
        /Provider$/.test(node.property.name)
      ) {
        markSmart();
      }
    }

    return {
      ImportDeclaration(node) {
        if (hasSmartSignal) return;
        if (isOrchestratorSmartImport(node.source.value)) {
          markSmart();
        }
      },
      CallExpression(node) {
        if (hasSmartSignal) return;
        inspectCallee(node.callee);
      },
      AwaitExpression() {
        markSmart();
      },
      'FunctionDeclaration[async=true]'() {
        markSmart();
      },
      'FunctionExpression[async=true]'() {
        markSmart();
      },
      'ArrowFunctionExpression[async=true]'() {
        markSmart();
      },
      JSXOpeningElement(node) {
        if (hasSmartSignal) return;
        inspectJsxName(node.name);
      },
      'Program:exit'(node) {
        if (hasSmartSignal) return;
        context.report({
          node,
          messageId: 'pureJsx',
          data: { filename: path.posix.basename(normalizedFilename) },
        });
      },
    };
  },
};

// ─── Zustand: require selector ───────────────────────────────────────────────

const zustandRequireSelector = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Zustand stores must be read with a selector (`useFooStore((s) => s.x)`); calling `useFooStore()` without arguments subscribes to the whole store and re-renders on every mutation.',
    },
    schema: [],
    messages: {
      missingSelector: `\`{{name}}\` must be called with a selector (\`{{name}}((s) => s.x)\`) to avoid full-store subscriptions. Rule: ${STATE_RULE_PATH}`,
    },
  },
  create(context) {
    const normalizedFilename = normalizeFilename(context.filename);
    // The store creation files in src/shared/stores/** legitimately read whole state.
    if (/\/shared\/stores\//.test(normalizedFilename)) return {};

    return {
      CallExpression(node) {
        if (node.callee.type !== 'Identifier') return;
        const name = node.callee.name;
        // Heuristic: useFooStore (PascalCase ending in "Store").
        if (!/^use[A-Z][A-Za-z0-9]*Store$/.test(name)) return;
        if (node.arguments.length > 0) return;
        context.report({
          node,
          messageId: 'missingSelector',
          data: { name },
        });
      },
    };
  },
};

// ─── max-component-props ────────────────────────────────────────────────────
// A component that declares many separate props is usually doing too much or
// prop-drilling. Cap the count: group cohesive props into one typed object, or
// compose with children/slots. Counts the properties destructured from a
// component's first param (PascalCase function components).
const MAX_COMPONENT_PROPS_DEFAULT = 6;

function countObjectPatternProps(param) {
  if (!param || param.type !== 'ObjectPattern') {
    return null;
  }
  return param.properties.filter((property) => property.type === 'Property').length;
}

const maxComponentProps = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Limit the number of props a component declares. Group cohesive props into a typed object or compose with slots.',
    },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'number' } },
        additionalProperties: false,
      },
    ],
    messages: {
      tooMany: `Component \`{{name}}\` declares {{count}} props (max {{max}}). Group cohesive props into one typed object, or split the component and pass children/slots. Rule: ${COMPONENTS_RULE_PATH}`,
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? MAX_COMPONENT_PROPS_DEFAULT;

    function check(node, name) {
      if (typeof name !== 'string' || !/^[A-Z]/.test(name)) {
        return;
      }
      const count = countObjectPatternProps(node.params[0]);
      if (count !== null && count > max) {
        context.report({
          node: node.params[0],
          messageId: 'tooMany',
          data: { name, count, max },
        });
      }
    }

    return {
      FunctionDeclaration(node) {
        if (node.id) {
          check(node, node.id.name);
        }
      },
      'VariableDeclarator > ArrowFunctionExpression'(node) {
        if (node.parent.type === 'VariableDeclarator' && node.parent.id.type === 'Identifier') {
          check(node, node.parent.id.name);
        }
      },
      'VariableDeclarator > FunctionExpression'(node) {
        if (node.parent.type === 'VariableDeclarator' && node.parent.id.type === 'Identifier') {
          check(node, node.parent.id.name);
        }
      },
    };
  },
};

export const portableRules = {
  'max-component-props': maxComponentProps,
  'forms-must-use-zod': formsMustUseZod,
  'no-feature-root-support-files': noFeatureRootSupportFiles,
  'no-raw-color-literals': noRawColorLiterals,
  'no-unstable-keys': noUnstableKeys,
  'one-component-per-file': oneComponentPerFile,
  'orchestrator-must-orchestrate': orchestratorMustOrchestrate,
  'presenter-no-formatting': presenterNoFormatting,
  'zustand-require-selector': zustandRequireSelector,
};
