## 2026-10-29 - [Accessible Switch Toggles]
**Learning:** Found multiple switches without proper toggleable Row parents, reducing touch target size and breaking screen reader semantics.
**Action:** Use Modifier.toggleable with Role.Switch on the parent Row, passing onCheckedChange = null to the Switch itself.
