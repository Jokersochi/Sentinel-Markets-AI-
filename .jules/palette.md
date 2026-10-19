
## $(date +%Y-%m-%d) - Jetpack Compose Switch Accessibility
**Learning:** By default, Jetpack Compose `Switch` components have small touch targets and separate semantics from their text labels, causing poor accessibility for screen readers and touch interaction.
**Action:** Apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` encompassing both the label and the `Switch`, and pass `onCheckedChange = null` to the `Switch` to ensure unified semantics and an expanded touch area.
