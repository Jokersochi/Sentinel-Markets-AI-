## 2024-10-25 - [Accessible Switch Toggles]
**Learning:** Using `Switch` component without applying `Modifier.toggleable(role = Role.Switch)` to the parent limits the accessible touch target and fails to properly inform screen readers about the interactive element's state and purpose.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent container of a `Switch` along with its label text, and pass `onCheckedChange = null` to the `Switch` component itself to ensure broad touch target sizes and clear screen reader semantics.
