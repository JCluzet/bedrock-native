# Services and device data

Use feature-local `services/` for I/O. Return a discriminated result for expected failures. See [checklist.ts](../../src/features/checklist/services/checklist.ts). The Query adapter translates failures into error state. Parse incoming JSON as unknown and validate it with a Zod schema, including storage, server responses and route parameters. Never cast a response into the type you wanted.

- For remote requests use HTTPS, abort signals and bounded timeouts. Check HTTP status and explicitly handle empty bodies. Retry only safe operations. Never show raw exceptions, credentials or response payloads in the UI or production logs.
- Read public configuration with dot notation, e.g. `process.env.EXPO_PUBLIC_API_URL`. Validate it before use. Values in a client bundle are public. Keep private keys and authorization decisions on a server.
- AsyncStorage is for non-sensitive values only. Namespace and version keys, handle invalid data without overwriting it, and remove only keys owned by your feature. Never silently clear a user's storage.
- For native session material use [Expo SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) after assessing platform limits and recovery. Use an appropriate server-backed session on web. Never persist authentication tokens in AsyncStorage, a public environment variable or an unencrypted Zustand store.
- Request only necessary permissions in context and offer a usable denial path. Document the reason, platform configuration and rebuild requirements.
