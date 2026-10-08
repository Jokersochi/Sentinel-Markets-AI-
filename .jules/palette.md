## 2024-06-25 - [Accessibility] Improve Switch Touch Targets in Jetpack Compose
**Learning:** Expanding the interactive area of a Compose Switch to its parent Row using `Modifier.toggleable()` with `Role.Switch`, while nulling the inner Switch listener, correctly consolidates the touch target and semantics.
**Action:** Always wrap standard Switch and label pairs in this pattern rather than making just the Switch clickable, avoiding TalkBack issues and mis-taps.
