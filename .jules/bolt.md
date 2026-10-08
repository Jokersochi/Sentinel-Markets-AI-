## 2023-10-24 - Jetpack Compose Lazy List Optimization
**Learning:** In Jetpack Compose, missing unique `key` parameters in `LazyColumn` or `LazyRow` items leads to performance degradation because Compose falls back to using index position. This causes unnecessary full-list recompositions when the list changes (e.g., insertions, deletions, or reordering).
**Action:** Always provide a stable, unique `key` parameter to `items()` calls (like an entity ID or unique string) to ensure Compose can track items effectively and only recompose modified rows.
