## 2024-06-25 - Jetpack Compose Switch Accessibility
**Learning:** In Jetpack Compose, the `Switch` composable has a small touch target and its surrounding text label is not semantically associated with it for screen readers by default.
**Action:** Always wrap the `Switch` and its label in a parent `Row` with `Modifier.toggleable(value = state, role = Role.Switch, onValueChange = { ... })` to enlarge the touch target and properly associate the label with the switch state for accessibility, passing `onCheckedChange = null` to the `Switch` itself.
