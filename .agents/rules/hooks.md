# Hooks

Use `hooks/useName.ts`, no JSX. Keep state near its consumer. Expose a typed view model with named handlers. Use React Compiler for routine memoization. Add manual memoization for measured bottlenecks or stable identity required by an API.

Keep rendering pure. Derive values during render, handle user actions in event callbacks, and reserve effects for external synchronization. Unsubscribe from AppState, timers, listeners and native resources. Never pass an async function to useEffect. Put I/O behind a validated service and a Query hook.
