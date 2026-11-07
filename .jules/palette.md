## 2026-11-07 - [Compose Toggleable Row]
**Learning:** Applying Modifier.toggleable with Role.Switch to the parent Row of a Switch ensures proper screen reader semantics and creates an accessible touch target that encompasses the text label.
**Action:** Always apply Modifier.toggleable to the parent layout of a Switch when text is associated, and set onCheckedChange=null on the Switch.
