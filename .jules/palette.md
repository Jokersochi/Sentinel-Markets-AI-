## 2024-10-31 - [Jetpack Compose Switch Accessibility]
**Learning:** [In Jetpack Compose, the `Switch` component has a small touch target. Putting it in a `Row` and adding `Modifier.toggleable` with `Role.Switch` to the `Row` expands the touch target and improves screen reader experience, provided we remove `onCheckedChange` from the inner `Switch`.]
**Action:** [When implementing `Switch` components, always wrap them in a `Row` with `Modifier.toggleable(role = Role.Switch)` and set `onCheckedChange = null` on the inner `Switch` to ensure proper accessibility.]
