## 2024-11-20 - Improve Switch Accessibility and Touch Targets
**Learning:** In Jetpack Compose, the `Switch` component alone has a small touch target that can be difficult for users to tap and isn't ideal for screen readers out of the box when paired with a label.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` of the `Switch` and its corresponding text label, and pass `onCheckedChange = null` to the `Switch` itself. This enlarges the touch target to encompass the label and provides better semantic meaning for accessibility services.
