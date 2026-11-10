## 2024-05-30 - LazyColumn Key Optimization in Jetpack Compose
**Learning:** By default, Jetpack Compose identifies items in `LazyColumn` or `LazyRow` by their position. If the list changes (e.g., items are inserted or removed), Compose may unnecessarily recompose items that simply shifted position.
**Action:** Always provide a stable, unique `key` parameter to `items()` calls within `LazyColumn` and `LazyRow` (using unique IDs or symbols) to optimize performance by preventing unnecessary full-list recompositions.
