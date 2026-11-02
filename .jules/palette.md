## 2025-02-18 - [Jetpack Compose Switch Accessibility]
**Learning:** [In Jetpack Compose, the `Switch` component's default touch target can be small, and screen readers may not read the associated label text correctly if they are separate components. The pattern is to make the parent container (like `Row`) toggleable.]
**Action:** [Apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` of a `Switch` and its text label, and pass `onCheckedChange = null` to the `Switch` itself.]
