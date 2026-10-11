## 2024-10-11 - Jetpack Compose Switch Accessibility
**Learning:** In Jetpack Compose, wrapping a `Switch` and its text label in a `Row` and making the entire `Row` `toggleable` with `Role.Switch` significantly improves the touch target size and provides proper semantics for screen readers compared to placing a standalone `Switch` next to a label.
**Action:** Always use `Modifier.toggleable` with `Role.Switch` on the parent container (like `Row`) and set `onCheckedChange = null` on the inner `Switch` when creating custom toggle components with labels in Jetpack Compose.
