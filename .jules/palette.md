## 2024-05-24 - Accessible Switch Components in Jetpack Compose
**Learning:** In Jetpack Compose, applying `Modifier.toggleable` with `Role.Switch` to a `Row` containing a `Switch` and its descriptive text is essential for screen readers to announce the state correctly and for a larger touch target.
**Action:** Always ensure that interactive elements like `Switch` have their semantic action applied to a parent layout containing their label for better UX and accessibility.
