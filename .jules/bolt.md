## 2026-10-18 - Jetpack Compose LazyColumn item keys
**Learning:** By default, Jetpack Compose LazyColumn/LazyRow uses the item position as its key. This can cause unnecessary recompositions of the entire list when items are added, removed, or reordered, leading to poor scrolling performance and jank.
**Action:** Always provide a stable, unique `key` parameter to `items()` calls within `LazyColumn` and `LazyRow` based on the data entity (e.g. `key = { it.id }` or `key = { it.symbol }`).
