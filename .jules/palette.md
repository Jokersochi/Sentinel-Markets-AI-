## 2024-05-24 - Jetpack Compose Switch Accessibility
**Learning:** In Jetpack Compose, wrapping a Switch and its text label in a Row provides better touch targets and screen reader semantics if the Row is made toggleable.
**Action:** Always apply `Modifier.toggleable(role = Role.Switch)` to the parent Row and pass `onCheckedChange = null` to the Switch itself to ensure accessible touch targets and proper screen reader semantics.
