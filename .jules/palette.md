## 2024-05-24 - [Switch Semantics and Touch Targets]
**Learning:** In Jetpack Compose, wrapping a Switch and its text label in a toggleable Row improves touch targets and ensures proper screen reader semantics.
**Action:** Always apply Modifier.toggleable with Role.Switch to the parent Row and set onCheckedChange to null on the Switch itself to ensure the entire row acts as a single, accessible interactive element.
