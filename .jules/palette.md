## 2026-11-04 - Accessible Switch touch targets
**Learning:** By default, Jetpack Compose `Switch` components have small touch targets and screen readers announce the Switch itself rather than the entire row context. Making the parent `Row` toggleable provides a larger touch target and better semantics.
**Action:** Always apply `Modifier.toggleable(value, onValueChange, role = Role.Switch)` to the parent `Row` and set `onCheckedChange = null` on the `Switch`.
