# Native UI inventory

Import directly from `@/src/shared/components/ui/<Name>`. The inventory check compares these rows with the actual files.

| Component  | Purpose                                                                                          |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `Button`   | Primary or quiet action with a minimum 48 unit target. Busy and disabled states both block taps. |
| `Checkbox` | A single accessible, labelled row with checked and disabled state.                               |
| `Input`    | Visible label, accessible name, validation message and keyboard options.                         |
| `Screen`   | Safe-area-aware layout using `react-native-safe-area-context` with Uniwind support.              |
| `Text`     | Typography and semantic color variants. Preserve text scaling.                                   |

Only the UI kit imports raw interactive controls and native Text. Use Expo Router for modal screens. Prefer `expo-image` for images and install it through Expo when needed. Use layout primitives like View and FlatList directly. For a new control, define its accessible name, role and state, add a behavior test and document it here. Check both themes and large text. Never encode state with color alone.
