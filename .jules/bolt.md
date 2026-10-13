## 2024-05-17 - [Jetpack Compose List Optimization]
**Learning:** In Jetpack Compose, when dynamically rendering lists using `items()` inside `LazyColumn` or `LazyRow`, passing a stable, unique `key` parameter (e.g., an ID or unique symbol) is critical for performance. Without it, Compose cannot easily track item movements or changes, leading to unnecessary full-list recompositions which degrades rendering performance.
**Action:** Always provide a stable `key` to `items()` calls in Compose to prevent unnecessary re-renders.
