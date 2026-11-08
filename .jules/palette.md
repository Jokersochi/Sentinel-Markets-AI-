## 2024-05-24 - Accessible Switch Touch Targets in Compose
**Learning:** Switches in Compose often have poor touch targets if the user must tap exactly on the Switch element instead of the row containing its label. Using `Modifier.toggleable` on the parent `Row` with `Role.Switch` greatly improves keyboard semantics and maximizes the touch area.
**Action:** Apply `toggleable` on the parent container *before* padding, and pass `onCheckedChange = null` to the `Switch` itself.
