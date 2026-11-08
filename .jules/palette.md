## 2024-05-14 - Switch Accessibility in Jetpack Compose
**Learning:** By default, Switch components in Jetpack Compose have a small touch target and are isolated from their descriptive text labels in screen readers.
**Action:** Apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` of a `Switch` and its text label, passing `onCheckedChange = null` to the `Switch` itself. This creates a single, accessible interactive element with a larger touch target that announces both its state and label correctly.
