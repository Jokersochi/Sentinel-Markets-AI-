
## 2024-11-12 - Jetpack Compose LazyList Rendering Bottleneck
**Learning:** Jetpack Compose `LazyColumn` without unique `key` parameters causes severe performance degradation, forcing full-list recompositions upon any data change.
**Action:** Always provide stable, unique `key` arguments (like IDs or symbols) in `items()` calls within Compose lazy lists to ensure efficient diffing and targeted updates.
