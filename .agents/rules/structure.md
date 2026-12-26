# Structure — Where does this file go?

## Single decision rule

### Components (.tsx)

| Scope                   | Path                                                  |
| ----------------------- | ----------------------------------------------------- |
| 1 feature, 1 subject    | `src/features/[feature]/[subject]/components/[role]/` |
| Shared across features  | `src/shared/components/[subject]/[role]/`             |
| Design system primitive | `src/shared/components/ui/`                           |

`[role]` = `orchestrators/` or `presenters/`. No .tsx outside these folders (in features).

### Hooks (.ts)

| Scope        | Path                                      |
| ------------ | ----------------------------------------- |
| 1 subject    | `src/features/[feature]/[subject]/hooks/` |
| Feature-wide | `src/features/[feature]/hooks/`           |
| Shared       | `src/shared/hooks/`                       |

### Services (.ts)

| Scope            | Path                               |
| ---------------- | ---------------------------------- |
| Feature-specific | `src/features/[feature]/services/` |
| Shared           | `src/shared/services/`             |

### Stores (Zustand)

Always in `src/shared/stores/`. One file per store. Named `use[Name]Store.ts`.

### Types

| Scope     | Path                              |
| --------- | --------------------------------- |
| 1 feature | `src/features/[feature]/types.ts` |
| Global    | `src/shared/types/`               |

### Feature root files

A feature root (`src/features/[feature]/`) allows only: `types.ts`, `schemas.ts`.
Everything else goes in a subject folder, hooks/, services/, or lib/.

## Single-subject features

Every feature MUST have at least one subject directory.
A feature with a single subject uses the same name:
`features/settings/settings/components/orchestrators/`

## Barrel exports

**Forbidden.** Never create `index.ts` files. Always import from the specific file path.

## Naming

| Type       | Convention              | Example                  |
| ---------- | ----------------------- | ------------------------ |
| Folders    | kebab-case              | `user-profile/`          |
| Components | PascalCase.tsx          | `Board.tsx`              |
| Hooks      | camelCase use\*.ts      | `useBoard.ts`            |
| Services   | camelCase.ts            | `authService.ts`         |
| Stores     | camelCase use\*Store.ts | `useAuthStore.ts`        |
| Utils      | camelCase.ts            | `formatDate.ts`          |
| Types      | PascalCase              | `type UserProfile = ...` |

## Imports

- Use @/ for non-sibling imports. Same-directory imports may use ./
- Never use relative parent imports (../../)
- Order: external → @/ aliases → sibling imports → types.
- Named exports only (except app/ files for Expo Router)

## Tests

Co-located next to the file they test:
`Board.tsx` → `Board.test.tsx` (same folder)
