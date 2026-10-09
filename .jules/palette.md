## 2024-10-27 - Improve Jetpack Compose Switch Accessibility
**Learning:** By default, Jetpack Compose `Switch` components alone can be too small for accessible touch targets and lack semantic association with their labels.
**Action:** Apply `Modifier.toggleable` with `Role.Switch` to the parent layout (like a `Row`) that contains both the `Switch` and its descriptive text. Set the `onCheckedChange` of the `Switch` itself to `null` to avoid conflicting semantics and ensure the entire row is a single accessible toggleable element.
