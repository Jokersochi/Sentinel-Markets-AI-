## 2026-10-19 - Optimize Compose List Performance with Unique Keys
**Learning:** In Jetpack Compose, missing stable keys in `LazyColumn` / `LazyRow` lists forces unnecessary full-list recompositions when the backing data changes. Providing a unique, stable `key` to `items()` drastically improves scroll performance and reduces rendering overhead, as Compose can correctly track individual items across state mutations.
**Action:** Always provide a stable `key` parameter to `items()` calls within Compose lazy lists.
