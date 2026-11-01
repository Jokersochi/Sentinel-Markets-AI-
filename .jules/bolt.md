## 2024-11-01 - [Jetpack Compose List Optimization]
**Learning:** In Jetpack Compose, missing `key` parameters in `items()` calls within `LazyColumn` or `LazyRow` leads to unnecessary full-list recompositions when the data changes, affecting performance negatively.
**Action:** Always provide a stable, unique `key` parameter (like an ID or unique symbol) to `items()` calls to ensure Compose only recomposes items that actually change.
