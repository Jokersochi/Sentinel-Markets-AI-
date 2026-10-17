## 2024-05-18 - Improve Switch Accessibility Target
**Learning:** In Jetpack Compose, wrapping a `Switch` component with a `Row` and applying `Modifier.toggleable` with `Role.Switch` significantly improves the touch target area and semantic grouping for screen readers, compared to placing the `Switch` alone without semantic linkage to its text label.
**Action:** When implementing toggles in Compose, consistently apply `Modifier.toggleable(role = Role.Switch)` to the parent container (like `Row`) of the label and `Switch`, and pass `onCheckedChange = null` directly to the `Switch`.
