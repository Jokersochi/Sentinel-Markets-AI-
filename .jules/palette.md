## 2024-05-18 - Compose Switch Accessible Touch Targets
**Learning:** In Jetpack Compose, wrapping a `Switch` in a parent container does not automatically expand its touch target or screen reader focus area, leading to small tap targets and fragmented announcements.
**Action:** Always apply `Modifier.toggleable` with `Role.Switch` to the parent layout (e.g., `Row`) of a `Switch`, and pass `onCheckedChange = null` to the `Switch` itself to unify the interactive area.
