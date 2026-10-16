## 2024-05-24 - Stable Keys for Jetpack Compose List Recomposition
**Learning:** In Jetpack Compose, the `LazyColumn` and `LazyRow` components rely on their item indexes to track changes by default. This causes severe performance bottlenecks when list items are added, removed, or re-ordered, since the entire list has to be re-composed.
**Action:** Always provide a stable, unique `key` parameter to `items()` calls within `LazyColumn` and `LazyRow` to prevent these unnecessary full-list recompositions.
