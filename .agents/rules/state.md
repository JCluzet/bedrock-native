# State and forms

Use local React state for drafts or control state. Use a focused Zustand store for shared client state. Read it with selectors, e.g. `useFilterStore(s => s.pendingOnly)`. Keep server or device records in TanStack Query, without a second copy in a store.

## Query keys

Use a typed key factory including all identity and filter inputs. Scope private records to the signed-in user and clear them on logout. Update or invalidate the exact key after a successful write. Serialize conflicting writes and preserve the draft on failure.

## Cache policy

Use named `STALE.*` profiles for explicit query cache windows. The example uses Query defaults and `networkMode: 'always'` for local storage. Remote calls should use the default network mode. AppProviders connects AppState to focusManager on native. When adding a network feature, connect onlineManager to NetInfo as described in the [native guide](https://tanstack.com/query/latest/docs/framework/react/react-native) and test reconnect.

## Forms

Validate short drafts directly with Zod before mutation. For complex forms install React Hook Form and @hookform/resolvers, use `zodResolver(schema)` with `useForm`, and show field-level feedback. Disable repeated submission during writes.
