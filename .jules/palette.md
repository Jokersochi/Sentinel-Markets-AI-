## 2024-05-24 - Accessible Switch Targets in Jetpack Compose
**Learning:** By default, Jetpack Compose `Switch` components only trigger on their precise bounds, making them hard to hit on mobile screens. Users often expect tapping the entire row containing a switch and its label to toggle the state.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent container (like `Row`) and set `onCheckedChange = null` on the `Switch` itself. This expands the touch target and provides correct semantics to screen readers.
