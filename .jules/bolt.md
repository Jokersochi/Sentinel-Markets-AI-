## 2024-05-24 - Compose LazyColumn Optimization
**Learning:** Supplying stable keys to Jetpack Compose `LazyColumn`/`LazyRow` items is a standard and effective performance optimization to avoid full-list recompositions. We must verify the actual property name (e.g., `id` or `symbol`) of the class instance when setting the key.
**Action:** Always provide stable and unique `key` parameters like `key = { it.id }` or `key = { it.symbol }` in `items()` configurations for optimal list rendering speed.
