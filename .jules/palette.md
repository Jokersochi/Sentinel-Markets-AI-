## 2024-10-23 - Switch Component Accessibility in Jetpack Compose
**Learning:** Using `Modifier.toggleable` with `Role.Switch` on the parent layout of a Switch component makes the entire row an accessible touch target and readable area for screen readers, drastically improving the usability over a small Switch element on its own.
**Action:** Always apply `Modifier.toggleable` to the parent container of a Switch when adding text labels or context, and pass `onCheckedChange = null` to the Switch to prevent duplicate toggle interactions and ensure one semantic focus area.
