## 2024-05-14 - Jetpack Compose Accessible Switches
**Learning:** In Jetpack Compose, the standard `Switch` component often results in a touch target that is too small (violating accessibility guidelines) and its associated text label is not read together with the switch state by screen readers.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent container (e.g., `Row`) of the `Switch` and its label, and set `onCheckedChange = null` on the `Switch` itself to ensure a single, accessible touch target and proper semantics.
