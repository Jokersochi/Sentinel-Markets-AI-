## 2024-05-24 - Missing Stable Keys in Compose Lists
**Learning:** In Jetpack Compose, omitting the `key` parameter in `LazyColumn` and `LazyRow` `items()` calls causes unnecessary full-list recompositions. Compose defaults to using item positions for identity, meaning any insertion or deletion forces all subsequent items to recompose since their positions change.
**Action:** Always provide a stable, unique `key` parameter (like `id` or `symbol`) to `items()` calls within `LazyColumn` and `LazyRow` to optimize performance and prevent unnecessary O(N) re-renders when lists change.
