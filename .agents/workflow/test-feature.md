# Verify one mobile journey

1. Write down the starting state, user action and visible outcome. Run the focused regression test, then `pnpm check`.
2. Start Metro with `pnpm dev`. Open the route from inside the app and from a cold deep link. Check back gestures and Android back. Use a development build for custom native code.
3. Test an empty state and a failed operation. Retry, background and reopen the app, then restart it. For writes, verify the saved result and guard against duplicate taps. Check offline behavior.
4. Check keyboard overlap, safe areas, a narrow viewport, large text, light and dark appearance, and accessible names. Use VoiceOver or TalkBack when available.
5. Export with `pnpm build`. Record simulator model, OS, steps actually run and outstanding device checks. Validate permissions, icons, splash and native modules on a release build before delivery.
