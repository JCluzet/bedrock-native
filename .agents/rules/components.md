# Components

- A screen under `app/` imports a feature orchestrator and renders it. Layouts and `+not-found.tsx` handle routing infrastructure. Use Expo Router public exports. Anchor a modal to its underlying route and handle direct links with no back stack.
- An orchestrator uses hooks to connect behavior to presenters. A wrapper containing only markup is a presenter. Move growing logic into a hook. Never call fetch in a component.
- A presenter accepts display data and callbacks. No stateful hooks, storage, navigation, service calls, formatting, sorting or filtering. Mapping prepared rows to JSX is fine. Use stable IDs as keys.
- Keep one component per file. Aim for 150 lines or less and at most six destructured props. Give related data a cohesive type. Use named exports outside the router.
- Prefer the primitives in [the inventory](ui-components.md). Follow [theme](theme.md) for all styling.
