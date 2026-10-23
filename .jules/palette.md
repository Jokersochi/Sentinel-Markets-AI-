## 2023-10-23 - Improve Compose Switch Accessibility
**Learning:** Found an accessibility issue pattern specific to Compose `Switch` components embedded in rows with labels. Screen readers don't associate the row text with the switch action natively unless explicitly configured.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent layout (like `Row`) containing the `Switch` and its text label, and explicitly pass `onCheckedChange = null` to the inner `Switch` itself to prevent duplicate semantics and ensure the entire row acts as a single accessible touch target.
