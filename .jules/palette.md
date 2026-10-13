## 2024-05-18 - [Switch Touch Targets and Accessibility]
**Learning:** [In Jetpack Compose, wrapping a Switch and its descriptive text in a toggleable Row significantly improves touch targets and screen reader semantics over a standalone Switch with unassociated text.]
**Action:** [Consistently apply `Modifier.toggleable` with `Role.Switch` to parent layout rows of Switches and set the inner Switch `onCheckedChange` to null to centralize interaction state at the parent level.]
