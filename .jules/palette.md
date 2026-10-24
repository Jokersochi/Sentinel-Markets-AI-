## 2024-10-24 - Accessibility and Touch Target Improvements for Switch Elements in Compose
**Learning:** In Jetpack Compose, applying `Modifier.clickable` or just placing a `Switch` in a `Row` makes the switch hard to target and often results in poor screen reader semantics.
**Action:** When creating a row containing text/icons and a `Switch`, use `Modifier.toggleable` with `Role.Switch` on the parent `Row` and set `onCheckedChange = null` on the child `Switch`. This improves accessibility by aggregating semantics and expands the touch target to the whole row.
