## 2024-05-24 - Compose List Recomposition Bottleneck
**Learning:** By default, Jetpack Compose uses item position as the key in `items()` blocks within `LazyColumn` or `LazyRow`. When lists like `watchlist`, `reportHistory`, or `signals` change (items added/removed/reordered), the entire list can unnecessarily recompose because the positional keys shift.
**Action:** Always provide stable, unique identifiers (like `.id` or `.symbol`) to the `key` parameter of Compose `items()` calls to prevent expensive, full-list recompositions when the underlying data structurally changes.
