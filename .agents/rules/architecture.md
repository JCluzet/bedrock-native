# Architecture

## Dependency flow

One-way only. Violations are caught by ESLint + Dependency Cruiser.

app/ → src/features/ → src/shared/
app/ → src/providers/
src/features/ → src/shared/
src/shared/ → (external libs only)

### Forbidden

- src/shared/ → src/features/ (shared must not know about features)
- src/features/a/ → src/features/b/ (no cross-feature imports)
- src/features/ → app/ (features must not know about routing)
- app/ → presenters directly (screens import orchestrators only)

## Provider boundary

- **Definitions**: `src/providers/` — create QueryClientProvider, Zustand providers, etc.
- **Composition**: `app/_layout.tsx` — imports from src/providers/ and wraps the tree
- Never define a provider in app/. Never compose providers in src/.

## Feature boundaries

Each feature is self-contained. If two features need to share:

- UI components → extract to `src/shared/components/`
- Business logic → extract to `src/shared/hooks/` or `src/shared/services/`
- Types → extract to `src/shared/types/`

Never import directly between features. The lint rule `no-cross-feature-imports` enforces this.

## Data trust

External data (API responses, AsyncStorage, deep link params) is untrusted:

- Type it at the boundary with Zod or manual validation
- Never scatter `as` casts through the codebase
- Use the Result<T, E> pattern from services
