## 2024-05-24 - Jetpack Compose LazyColumn Key Optimization
**Learning:** In Jetpack Compose, missing stable `key`s in `LazyColumn`/`LazyRow` list item iterations can lead to unnecessary UI recompositions when items are updated, added, or removed.
**Action:** Always provide a stable `key` (e.g. `key = { it.id }` or `key = { it.symbol }`) for `items()` lists inside `LazyColumn` or `LazyRow` based on the data model's unique identifier to improve rendering performance.
