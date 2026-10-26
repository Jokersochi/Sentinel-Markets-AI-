## 2024-10-26 - Expanded Switch Touch Targets

**Learning:** `Switch` components have small, inaccessible default touch targets when placed in standard container `Row`s. Modifying only the `Switch` isn't enough; the parent container itself should become the toggleable interactive element.

**Action:** When adding accessible touch targets around a `Switch` within a Jetpack Compose `Row`, apply `Modifier.toggleable` with `Role.Switch` to the parent `Row` and disable internal switching by setting `onCheckedChange = null` on the `Switch`. Ensure you correctly target the *actual* parent row connected to the relevant view model logic and avoid mismatches across different components. Ensure Gradle and unrelated project files are not touched.
