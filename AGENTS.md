# Bedrock Native

A beginner should be able to describe an outcome and get a working, tested feature. Translate their request into one observable user journey. Pick defaults from this repository, state consequential assumptions, and only ask about choices that change the product, privacy or cost. Never publish, submit a build, connect paid services or add tracking on your own.

## Before editing

1. Read the relevant files below and inspect a nearby implementation. Trace `app/add.tsx` through its orchestrator, hook, service and tests for an example.
2. Check `package.json` and `pnpm list --depth 0`. Run `pnpm docs:sync` for the installed SDK, then search the printed directories. Check the versioned React Native docs and the upstream docs for other libraries. If the cache falls back to another SDK, open the exact version online.
3. Reuse an existing library or primitive first. For new native packages run `pnpm exec expo install <package>`, check Expo Go support, and identify any required native rebuild. Do not mix SDK tracks.

| Task                                 | Read in `.agents/rules/`                                                                                                                                    |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain boundaries and files          | [architecture](.agents/rules/architecture.md), [structure](.agents/rules/structure.md)                                                                      |
| Screens, UI and behavior             | [components](.agents/rules/components.md), [hooks](.agents/rules/hooks.md), [UI inventory](.agents/rules/ui-components.md), [theme](.agents/rules/theme.md) |
| Data, forms, persistence and secrets | [state](.agents/rules/state.md), [services](.agents/rules/services.md)                                                                                      |
| Tests and delivery                   | [testing](.agents/rules/testing.md), [device workflow](.agents/workflow/test-feature.md)                                                                    |

## Delivery contract

- Route → orchestrator → presenter. Hooks own interactions and data. A presenter takes prepared props and emits callbacks. No cross-feature imports. Keep code local until there is a second consumer.
- Start with the smallest usable slice. Include empty, pending, failure and retry paths. Avoid fake settings, invented endpoints and permission prompts on launch.
- Preserve the guardrails. Fix failures in code. Never bypass a gate, loosen a threshold, suppress a diagnostic or invent an exclusion to get green. Add a failing fixture, a documented rule and a positive case when extending enforcement.
- Run `pnpm check` before handing over. Run `pnpm build` for app changes and `pnpm run doctor` after dependency or config changes. The first is also a Git pre-commit hook. CI runs all three.
- Show the user how to try the change. Name the platforms actually tested, separate exports from device runs, and explain remaining limitations in plain language.
