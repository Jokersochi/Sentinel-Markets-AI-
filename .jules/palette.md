## 2024-10-26 - Jetpack Compose Switch Accessibility
**Learning:** In Jetpack Compose, a Switch component alone often has a small touch target and lacks proper semantic grouping with its descriptive text. Screen readers may read the text and the switch separately, causing confusion.
**Action:** To ensure accessible touch targets and proper screen reader semantics, apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` of a `Switch` and its text label, and pass `onCheckedChange = null` to the `Switch` itself.
