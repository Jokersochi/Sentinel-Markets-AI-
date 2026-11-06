## 2024-05-16 - Jetpack Compose LazyColumn items key property
**Learning:** In Jetpack Compose, failing to provide a stable, unique `key` parameter to `items()` calls within `LazyColumn` and `LazyRow` causes the framework to fall back to positional recomposition. This leads to unnecessary full-list recompositions when the underlying data changes, as Compose cannot track items across state updates.
**Action:** Always verify that `items()` calls in Compose lazy layouts specify a stable `key` (e.g., an ID or unique symbol) to prevent performance bottlenecks.
