## 2024-05-24 - Compose Switch Accessibility Pattern
**Learning:** By default, clicking a Switch's label in Jetpack Compose won't toggle the switch unless they are grouped properly. Screen readers will also see them as separate, unrelated elements.
**Action:** When creating forms or settings screens with a Switch, apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` (which contains both the text label and the switch), and pass `onCheckedChange = null` to the `Switch` component itself to prevent duplicate events and properly combine their accessible area.
