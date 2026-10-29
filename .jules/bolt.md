
## 2024-05-23 - Add stable keys to LazyColumn items() in Jetpack Compose
**Learning:** In Jetpack Compose, the `items()` calls inside `LazyColumn` and `LazyRow` can suffer from poor performance when recomposing lists if elements are reordered, inserted, or deleted. Without stable keys, Compose falls back to using the item's position, leading to full-list recompositions when the data changes. Providing a unique `key` prevents this behavior, significantly optimizing list updates.
**Action:** When implementing `LazyColumn` or `LazyRow`, always provide a stable, unique `key` parameter to `items()` calls (e.g., a database ID or unique string identifier like a symbol) to prevent unnecessary re-renders.
