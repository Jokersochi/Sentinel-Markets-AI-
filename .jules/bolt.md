## 2024-05-24 - [Jetpack Compose List Optimization]
**Learning:** By default, Jetpack Compose `items()` in `LazyColumn`/`LazyRow` without a `key` parameter will recompose all items when the list changes, even if only one item was added/removed or changed. Using a unique key prevents unnecessary recompositions of unchanged items.
**Action:** Always provide a stable and unique `key` parameter to `items()` calls in Jetpack Compose to optimize list rendering performance.
