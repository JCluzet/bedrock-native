# Tests

Use Jest with jest-expo and React Native Testing Library. Colocate `Name.test.ts(x)` in `src/`. Keep tests outside the router. Await render and interactions with the installed version. Query by role, label or visible text and wait for async results. Mock native and network boundaries, never the behavior under test.

Cover new services, non-trivial hooks, state transitions and user flows. Include a rejected write, malformed payload or unavailable permission where relevant. Render presenters via their orchestrator where practical. Run `pnpm test:coverage` for the thresholds in `jest.config.js`. Running no tests is a failure.

When changing lint behavior add examples to `tools/eslint-plugin-bedrock/index.test.mjs` and run `pnpm test:rules`. Check the entire project with `pnpm check`.
