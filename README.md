# Bedrock Native

**A React Native starter for building with AI.** Describe one screen, let your coding agent implement it, then run `pnpm check`. The same rules run locally, before commits and in GitHub Actions.

This is the mobile companion to [Bedrock](https://github.com/JCluzet/bedrock). It ships with a small offline checklist that you can replace one screen at a time. No account, API key or backend required.

<p align="center">
  <img src="docs/launch.png" width="220" alt="Light theme checklist with progress, a filter and three tasks" />
  &nbsp;&nbsp;&nbsp;
  <img src="docs/add.png" width="220" alt="Dark theme task editor presented as an iOS modal" />
</p>

## Get the app running

1. Click **Use this template → Create a new repository** on GitHub. Clone your new repository and open its folder in a terminal.
2. Install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/). The full check also needs [Semgrep](https://semgrep.dev/docs/getting-started/) or [uv](https://docs.astral.sh/uv/getting-started/installation/) on your PATH. With uv, the first check downloads Semgrep automatically.
3. Run these commands from the project root.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

If your Node distribution omits Corepack, install the pinned tool with `npm install --global pnpm@10.34.10` instead of the first command.

Scan the QR code with a matching [Expo Go](https://expo.dev/go) on the same Wi-Fi, or press `w` for the browser. Press `i` with Xcode and an iOS Simulator installed or `a` with an Android emulator. Add a task, check it, then reload. The list survives on that device. The filter resets on restart.

Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/) once you need native code outside Expo Go or want to test your own app identity and permissions. If Expo Go has moved to another SDK, use a matching simulator build or a development build.

## Give your agent a first task

Open the project in your coding assistant and paste this prompt.

> Read AGENTS.md. Turn the launch list into a packing list for a weekend trip. Let me add an item, mark it packed and hide packed items. Keep it usable offline. Preserve my list when I restart. Test a failed save and show me how to try it on my phone. Run pnpm check and report what you actually tested.

[AGENTS.md](AGENTS.md) routes agents to short, task-specific instructions. [CLAUDE.md](CLAUDE.md) imports them. Run `pnpm docs:sync` to cache the official Expo documentation for the installed SDK. This optional command prints the local paths to search.

## Follow one tap

| Step                    | Where to look                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Open the add screen     | [Route](app/add.tsx) → [orchestrator](src/features/checklist/editor/components/orchestrators/EditorOrchestrator.tsx)                                                     |
| Enter a title and save  | [Presenter](src/features/checklist/editor/components/presenters/Editor.tsx) → [editor hook](src/features/checklist/editor/hooks/useEditor.ts)                            |
| Validate and persist    | [Schema](src/features/checklist/schemas.ts) → [mutation](src/features/checklist/hooks/useChecklist.ts) → [storage service](src/features/checklist/services/checklist.ts) |
| See the result          | [Board hook](src/features/checklist/board/hooks/useBoard.ts) combines persisted records with a [Zustand selector](src/shared/stores/useFilterStore.ts).                  |
| Verify the failure path | [Editor tests](src/features/checklist/editor/components/orchestrators/EditorOrchestrator.test.tsx) prove a failed write preserves the draft.                             |

Routes stay thin. Features own their behavior. Shared code cannot import a feature. The five [UI primitives](.agents/rules/ui-components.md) use light and dark tokens from [global.css](global.css).

## What stops a commit?

`pnpm check` runs 14 checks with bounded concurrency. Each can also be run separately.

| Commands                                                        | What they catch                                                                                                                                          |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typecheck`, `lint`, `format:check`                             | Invalid typed routes, unsafe TypeScript, broken hook rules, formatting and violations of [25 custom ESLint rules](tools/eslint-plugin-bedrock/index.mjs) |
| `test:coverage`, `test:rules`                                   | App regressions, missing coverage and rules that stop detecting their own counterexamples                                                                |
| `check:deps`, `check:dead-code`, `check:dup`                    | Cycles, cross-feature imports, unreachable code and duplicated blocks                                                                                    |
| `check:ast`, `check:semgrep`                                    | Fetching in UI, misplaced storage, unsafe casts, effect misuse and inconsistent query keys                                                               |
| `check:inventory`, `check:source`, `check:secrets`, `check:sdk` | Undocumented UI primitives, misplaced files, common hardcoded secrets and SDK version mismatches                                                         |

Run a single command as `pnpm run check:deps`, for example. `pnpm fix` applies safe lint fixes and formatting. The secret check is a heuristic. Never put private credentials in client code. AsyncStorage is unencrypted and used here for non-sensitive tasks only.

[CI](.github/workflows/check.yml) also runs `pnpm run doctor`, `pnpm build` and an advisory audit. The build exports iOS and Android bundles and static web pages. Device testing and signed store builds are separate steps. See the [verification workflow](.agents/workflow/test-feature.md).

## Make it yours

- Change the name, slug and URL scheme in `app.json`. Set your own iOS bundle identifier and Android package name before a native build. Replace `assets/images/` and update `package.json`.
- Change semantic colors in `global.css`. Keep both themes legible. Test larger text and the on-screen keyboard.
- Replace the board and editor with your first feature and its tests. Update `app/index.tsx` and remove or replace `app/add.tsx` and its stack entry. Then remove `src/features/checklist/`, the demo filter store and any unused primitives. Update the inventory and make a deliberate migration plan for saved data.
- Keep the checks intact. Add a failing example and a matching rule when a mistake recurs.

## Stack and upgrades

Expo SDK 58 · React Native 0.88 · React 19.3 · Expo Router · React Compiler · TypeScript strict · Uniwind with Tailwind CSS 4 · TanStack Query · Zustand · Zod · Jest and React Native Testing Library.

Use `pnpm exec expo install <package>` for native libraries. Read the [compatibility notes](docs/stack.md) before upgrading. Keep the lockfile in Git.

[MIT](LICENSE)
