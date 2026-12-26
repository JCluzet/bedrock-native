# Theme and layout

Use Uniwind with Tailwind 4. Both palettes live in [global.css](../../global.css). Use complete class strings such as `bg-card` or `text-danger`. Give each new semantic token a light and dark value. Keep raw colors, inline style objects and StyleSheet.create out of components. For third-party controls, create a typed `withUniwind` wrapper in the UI kit.

Use flexible widths, safe areas and scrolling for resizable windows and tablets. Keep form actions reachable when the keyboard opens. Test high font scaling, contrast, screen-reader focus and reduced motion. For animations, use the SDK-pinned Reanimated and Worklets APIs and respect the system motion preference.
