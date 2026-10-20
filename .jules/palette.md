## 2024-05-24 - Improve Switch Accessibility in Jetpack Compose
**Learning:** Wrapping `Switch` in a `toggleable` `Row` (using `Modifier.toggleable` with `Role.Switch`) and setting `onCheckedChange = null` on the Switch itself improves accessibility by ensuring the entire row is a clickable touch target and provides correct screen reader semantics without duplicate announcements.
**Action:** Apply this pattern whenever implementing a Switch with an associated label or row layout in Jetpack Compose to improve touch targets and screen reader compatibility.
