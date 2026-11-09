## $(date +%Y-%m-%d) - Optimize Jetpack Compose LazyColumn items
**Learning:** In Jetpack Compose, using `items` without a stable `key` parameter can lead to unnecessary full-list recompositions when the data changes, especially in `LazyColumn` and `LazyRow`.
**Action:** Always provide a stable, unique `key` parameter (like an ID or a unique symbol string) to `items()` calls within lazy lists to optimize performance and prevent unnecessary re-renders.
