## 2026-10-29 - [Compose Switch Accessibility]
**Learning:** [Jetpack Compose switches need modifier.toggleable on parent Row for accessible touch targets and proper screen reader semantics]
**Action:** [Apply Modifier.toggleable with Role.Switch to the parent Row of a Switch and its text label, and pass onCheckedChange = null to the Switch itself]
