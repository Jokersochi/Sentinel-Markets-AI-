## 2024-06-12 - Expand Switch Touch Targets and Semantics
**Learning:** In Jetpack Compose, having a standalone `Switch` next to a `Text` label creates a poor UX for mobile touch targets and incomplete semantics for screen readers (which read them as separate elements).
**Action:** Apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` encompassing both the label and the `Switch`, and pass `onCheckedChange = null` to the `Switch` itself. This merges their semantics and expands the touch target to the entire row.
